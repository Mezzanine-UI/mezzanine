import { Component, Input, OnInit, computed, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Meta, StoryObj, moduleMetadata } from '@storybook/angular';
import moment from 'moment';
import {
  CalendarLocale,
  CalendarMode,
  DateType,
  getDefaultModeFormat,
} from '@mezzanine-ui/core/calendar';
import CalendarMethodsDayjs from '@mezzanine-ui/core/calendarMethodsDayjs';
import CalendarMethodsLuxon from '@mezzanine-ui/core/calendarMethodsLuxon';
import CalendarMethodsMoment from '@mezzanine-ui/core/calendarMethodsMoment';
import { Temporal } from '@js-temporal/polyfill';
// Register the polyfill so CalendarMethodsTemporal can use globalThis.Temporal.
(globalThis as { Temporal?: unknown }).Temporal = Temporal;
import CalendarMethodsTemporal from '@mezzanine-ui/core/calendarMethodsTemporal';
import { MznToggle } from '@mezzanine-ui/ng/toggle';
import { MznTypography } from '@mezzanine-ui/ng/typography';
import {
  MznCalendar,
  CalendarDayAnnotation,
  CalendarQuickSelectOption,
  type MznCalendarFooterControlProps,
} from './calendar.component';
import { MznCalendarConfigProvider } from './calendar-config-provider.component';
import { MZN_CALENDAR_CONFIG, createCalendarConfig } from './calendar-config';
import { MznRangeCalendar } from './range-calendar.component';

const LOCALE = CalendarLocale.EN_US;

/**
 * 對齊 React `formatValue`：以 moment 處理所有 mode 的格式化，半年模式
 * 做 `[H]n` 的 token 展開（moment 不原生支援半年 token）。
 */
function formatValueByMode(value: DateType, mode: CalendarMode): string {
  const format = getDefaultModeFormat(mode, LOCALE);
  const m = moment(value as string);

  if (format === 'YYYY-[H]n') {
    const quarter = m.quarter();
    const halfYear = Math.ceil(quarter / 2);
    return `${m.format('YYYY')}-H${halfYear}`;
  }

  return m.format(format);
}

const meta: Meta<MznCalendar> = {
  title: 'Internal/Calendar',
  component: MznCalendar,
  decorators: [
    moduleMetadata({
      providers: [
        {
          provide: MZN_CALENDAR_CONFIG,
          useValue: createCalendarConfig(CalendarMethodsDayjs),
        },
      ],
    }),
  ],
};

export default meta;

type Story = StoryObj<MznCalendar>;

/**
 * 對齊 React `InnerCalendarPlayground`：mode=day 時提供 QuickSelect /
 * Annotations 兩個 Toggle；上方 Typography 顯示原始值 + 模式化後的值；
 * 下方 MznCalendar 受控 by `val` / `referenceDate` signals。三個函式庫
 * (Moment / Dayjs / Luxon) 的 column 共用此元件，差異由外層父元件透過
 * `[mznCalendarConfigProvider]` 提供對應的 methods。
 */
@Component({
  selector: 'story-inner-calendar-playground',
  standalone: true,
  imports: [FormsModule, MznCalendar, MznToggle, MznTypography],
  template: `
    @if (mode === 'day') {
      <div
        mznToggle
        label="Enabled QuickSelect"
        [(ngModel)]="showQuickSelect"
      ></div>
      <div
        mznToggle
        label="Enabled Annotations"
        [(ngModel)]="showAnnotations"
      ></div>
    }
    <p mznTypography style="margin: 0 0 12px 0;">{{ summaryText() }}</p>
    <div
      mznCalendar
      [mode]="mode"
      [referenceDate]="referenceDate()"
      [value]="val()"
      [renderAnnotations]="showAnnotations ? annotationFn : undefined"
      [quickSelect]="showQuickSelect ? quickSelectCfg() : undefined"
      (dateChanged)="onDateChanged($event)"
    ></div>
  `,
})
class InnerCalendarPlaygroundComponent {
  @Input() mode: CalendarMode = 'day';

  showQuickSelect = false;
  showAnnotations = false;

  readonly val = signal<DateType | undefined>(undefined);
  readonly referenceDate = signal<DateType>(moment().toISOString());

  /**
   * Mirrors React's template literal: it prints `undefined` when unset and
   * keeps the line break, which the `pre-line` Typography renders.
   */
  readonly summaryText = computed(
    (): string =>
      `original value: ${this.val()},\n        formatted value: ${this.formattedVal()}`,
  );

  readonly formattedVal = computed((): string => {
    const v = this.val();

    if (!v) return '';

    return formatValueByMode(v, this.mode);
  });

  readonly annotationFn = (
    date: DateType,
  ): CalendarDayAnnotation | undefined => {
    const dateKey = moment(date as string).format('YYYY-MM-DD');
    const availableAnnotations: Record<string, CalendarDayAnnotation> = {
      [moment().format('YYYY-MM-DD')]: {
        color: 'text-success',
        value: '12.4%',
      },
      [moment().subtract(1, 'days').format('YYYY-MM-DD')]: {
        color: 'text-error',
        value: '-8%',
      },
    };

    return availableAnnotations[dateKey];
  };

  private readonly quickSelectOptions: ReadonlyArray<CalendarQuickSelectOption> =
    [
      {
        id: 'yesterday',
        name: 'Yesterday',
        onClick: (): void =>
          this.onDateChanged(moment().subtract(1, 'day').toISOString()),
      },
      {
        id: 'today',
        name: 'Today',
        onClick: (): void => this.onDateChanged(moment().toISOString()),
      },
      {
        id: 'tomorrow',
        name: 'Tomorrow',
        onClick: (): void =>
          this.onDateChanged(moment().add(1, 'day').toISOString()),
      },
    ];

  readonly quickSelectCfg = computed(() => ({
    activeId: this.computeActiveQuickSelectId(),
    options: this.quickSelectOptions,
  }));

  private computeActiveQuickSelectId(): string | undefined {
    const v = this.val();

    if (!v) return undefined;

    const vm = moment(v as string);
    const todayMoment = moment();

    if (vm.isSame(todayMoment, 'day')) return 'today';

    if (vm.isSame(todayMoment.clone().subtract(1, 'day'), 'day')) {
      return 'yesterday';
    }

    if (vm.isSame(todayMoment.clone().add(1, 'day'), 'day')) {
      return 'tomorrow';
    }

    return undefined;
  }

  onDateChanged(date: DateType): void {
    this.val.set(date);
    this.referenceDate.set(date);
  }
}

/**
 * 對齊 React `CalendarPlayground`：三個函式庫的 calendar 並排展示。
 * 以 `[mznCalendarConfigProvider]` 指令包裹每個 column，提供不同的
 * methods (Moment / Dayjs / Luxon)，透過 DI 灌入到內層 MznCalendar。
 */
@Component({
  selector: 'story-calendar-playground',
  standalone: true,
  imports: [InnerCalendarPlaygroundComponent, MznCalendarConfigProvider],
  template: `
    <div style="display: flex; flex-flow: row wrap; gap: 12px;">
      <div mznCalendarConfigProvider [methods]="momentMethods" locale="en-US">
        Moment
        <story-inner-calendar-playground [mode]="mode" />
      </div>
      <div mznCalendarConfigProvider [methods]="dayjsMethods" locale="en-US">
        Dayjs
        <story-inner-calendar-playground [mode]="mode" />
      </div>
      <div mznCalendarConfigProvider [methods]="luxonMethods" locale="en-US">
        Luxon
        <story-inner-calendar-playground [mode]="mode" />
      </div>
      <div mznCalendarConfigProvider [methods]="temporalMethods" locale="en-US">
        Temporal
        <story-inner-calendar-playground [mode]="mode" />
      </div>
    </div>
  `,
})
class CalendarPlaygroundComponent {
  @Input() mode: CalendarMode = 'day';

  readonly momentMethods = CalendarMethodsMoment;
  readonly dayjsMethods = CalendarMethodsDayjs;
  readonly luxonMethods = CalendarMethodsLuxon;
  readonly temporalMethods = CalendarMethodsTemporal;
}

export const CalendarPlayground: Story = {
  argTypes: {
    mode: {
      options: ['day', 'week', 'month', 'year', 'quarter', 'half-year'],
      control: { type: 'select' },
      description: 'The calendar selection mode.',
      table: {
        type: {
          summary:
            "'day' | 'week' | 'month' | 'year' | 'quarter' | 'half-year'",
        },
        defaultValue: { summary: "'day'" },
      },
    },
  },
  args: {
    mode: 'day',
  },
  decorators: [moduleMetadata({ imports: [CalendarPlaygroundComponent] })],
  render: (args) => ({
    props: args,
    template: `
      <story-calendar-playground [mode]="mode" />
    `,
  }),
};

/**
 * 對齊 React `InnerRangeCalendarPlayground`：day mode 提供 QuickSelect
 * Toggle；上方 Typography 顯示 Confirmed Range 與 Current Selection；
 * 下方 MznRangeCalendar 有 footer actions (Ok / Cancel)。
 */
const footerCustomLabelProps: MznCalendarFooterControlProps = {
  children: { year: '今年' },
};

const isCurrentYear = (date: DateType): boolean =>
  moment(date).isSame(moment(), 'year');

export const FooterControl: Story = {
  decorators: [moduleMetadata({ imports: [MznCalendar] })],
  render: () => ({
    props: {
      customLabelProps: footerCustomLabelProps,
      isCurrentYear,
      referenceDate: '2026-09-01',
    },
    template: `
      <p>Custom label</p>
      <div
        mznCalendar
        [calendarFooterControlProps]="customLabelProps"
        mode="year"
        [referenceDate]="referenceDate"
      ></div>
      <p>Hidden</p>
      <div
        mznCalendar
        [disabledFooterControl]="true"
        mode="year"
        [referenceDate]="referenceDate"
      ></div>
      <p>Current period disabled</p>
      <div
        mznCalendar
        [isYearDisabled]="isCurrentYear"
        mode="year"
        [referenceDate]="referenceDate"
      ></div>
    `,
  }),
};

@Component({
  selector: 'story-range-calendar-playground',
  standalone: true,
  imports: [FormsModule, MznRangeCalendar, MznToggle, MznTypography],
  template: `
    @if (mode === 'day') {
      <div
        mznToggle
        label="Enabled QuickSelect"
        [(ngModel)]="showQuickSelect"
      ></div>
    }
    <p mznTypography style="margin: 0 0 12px 0;">
      Confirmed Range: {{ confirmedStart() }} ~ {{ confirmedEnd() }}
    </p>
    <p mznTypography style="margin: 0 0 12px 0; color: #999;">
      Current Selection: {{ tempStart() }} ~ {{ tempEnd() }}
    </p>
    <div
      mznRangeCalendar
      [mode]="mode"
      [referenceDate]="referenceDate()"
      [value]="selectedValues()"
      [isDateInRange]="isDateInRange"
      [isMonthInRange]="isDateInRange"
      [isWeekInRange]="isDateInRange"
      [isYearInRange]="isDateInRange"
      [isQuarterInRange]="isDateInRange"
      [isHalfYearInRange]="isDateInRange"
      [showFooterActions]="true"
      [quickSelect]="showQuickSelect ? quickSelectCfg() : undefined"
      (rangeChanged)="onRangeChanged($event)"
      (confirmed)="onOk()"
      (cancelled)="onCancel()"
    ></div>
  `,
})
class RangeCalendarPlaygroundComponent {
  @Input() mode: CalendarMode = 'day';

  showQuickSelect = false;

  readonly confirmedStart = signal<DateType | undefined>(undefined);
  readonly confirmedEnd = signal<DateType | undefined>(undefined);
  readonly tempStart = signal<DateType | undefined>(undefined);
  readonly tempEnd = signal<DateType | undefined>(undefined);
  readonly referenceDate = signal<DateType>(moment().toISOString());

  readonly selectedValues = signal<ReadonlyArray<DateType> | undefined>(
    undefined,
  );

  readonly isDateInRange = (date: DateType): boolean => {
    const start = this.tempStart();
    const end = this.tempEnd();

    if (!start || !end) return false;

    return moment(date as string).isBetween(
      start as string,
      end as string,
      null,
      '[]',
    );
  };

  private readonly quickSelectOptions: ReadonlyArray<CalendarQuickSelectOption> =
    [
      {
        id: 'lastWeek',
        name: 'Last 7 Days',
        onClick: (): void => {
          const end = moment();
          const start = moment().subtract(7, 'days');

          this.tempStart.set(start.toISOString());
          this.tempEnd.set(end.toISOString());
          this.selectedValues.set([start.toISOString(), end.toISOString()]);
        },
      },
      {
        id: 'lastMonth',
        name: 'Last 30 Days',
        onClick: (): void => {
          const end = moment();
          const start = moment().subtract(30, 'days');

          this.tempStart.set(start.toISOString());
          this.tempEnd.set(end.toISOString());
          this.selectedValues.set([start.toISOString(), end.toISOString()]);
        },
      },
    ];

  readonly quickSelectCfg = computed(() => ({
    activeId: this.computeActiveQuickSelectId(),
    options: this.quickSelectOptions,
  }));

  private computeActiveQuickSelectId(): string | undefined {
    const start = this.tempStart();
    const end = this.tempEnd();

    if (!start || !end) return undefined;

    const endMoment = moment(end as string);
    const startMoment = moment(start as string);
    const todayMoment = moment();

    if (
      startMoment.isSame(todayMoment.clone().subtract(7, 'days'), 'day') &&
      endMoment.isSame(todayMoment, 'day')
    ) {
      return 'lastWeek';
    }

    if (
      startMoment.isSame(todayMoment.clone().subtract(30, 'days'), 'day') &&
      endMoment.isSame(todayMoment, 'day')
    ) {
      return 'lastMonth';
    }

    return undefined;
  }

  onRangeChanged(range: [DateType, DateType | undefined]): void {
    this.tempStart.set(range[0]);
    this.tempEnd.set(range[1]);

    if (range[0] && range[1]) {
      this.selectedValues.set([range[0], range[1]]);
    } else if (range[0]) {
      this.selectedValues.set([range[0]]);
    } else {
      this.selectedValues.set(undefined);
    }
  }

  onOk(): void {
    this.confirmedStart.set(this.tempStart());
    this.confirmedEnd.set(this.tempEnd());
  }

  onCancel(): void {
    this.tempStart.set(this.confirmedStart());
    this.tempEnd.set(this.confirmedEnd());
  }
}

export const RangeCalendarPlayground: StoryObj = {
  argTypes: {
    mode: {
      options: ['day', 'week', 'month', 'year', 'quarter', 'half-year'],
      control: { type: 'select' },
      description: 'The calendar selection mode.',
      table: {
        type: {
          summary:
            "'day' | 'week' | 'month' | 'year' | 'quarter' | 'half-year'",
        },
        defaultValue: { summary: "'day'" },
      },
    },
  },
  args: {
    mode: 'day',
  },
  decorators: [moduleMetadata({ imports: [RangeCalendarPlaygroundComponent] })],
  render: (args) => ({
    props: args,
    template: `
      <story-range-calendar-playground [mode]="mode" />
    `,
  }),
};

/** Luxon methods with the en-US locale, as the React stories below provide. */
const luxonEnUsConfig = moduleMetadata({
  providers: [
    {
      provide: MZN_CALENDAR_CONFIG,
      useValue: createCalendarConfig(CalendarMethodsLuxon, {
        locale: 'en-US',
      }),
    },
  ],
});

/**
 * Mirrors React `RangeCalendarValidationExample`: a reset button, the
 * current selection and a controlled MznRangeCalendar.
 */
@Component({
  selector: 'story-range-calendar-validation-example',
  standalone: true,
  imports: [MznRangeCalendar, MznTypography],
  template: `
    <button type="button" (click)="value.set(initialValue)">
      Reset selection
    </button>
    <p mznTypography variant="body">{{ selectedText() }}</p>
    <div
      mznRangeCalendar
      [displayWeekDayLocale]="displayWeekDayLocale"
      [isDateDisabled]="isDateDisabled"
      [isWeekDisabled]="isWeekDisabled"
      [mode]="mode"
      [referenceDate]="referenceDate"
      [value]="value()"
      (rangeChanged)="onRangeChanged($event)"
    ></div>
  `,
})
class RangeCalendarValidationExampleComponent implements OnInit {
  @Input() displayWeekDayLocale: string | undefined = undefined;
  @Input() initialValue: ReadonlyArray<DateType> = [];
  @Input() isDateDisabled: ((date: DateType) => boolean) | undefined =
    undefined;
  @Input() isWeekDisabled: ((date: DateType) => boolean) | undefined =
    undefined;
  @Input() mode: CalendarMode = 'day';
  @Input() referenceDate: DateType = '';

  readonly value = signal<ReadonlyArray<DateType>>([]);

  readonly selectedText = computed((): string => {
    const v = this.value();

    return `Selected: ${v
      .map((date) => moment(date).format('YYYY-MM-DD'))
      .join(' / ')}${v.length === 1 ? ' / awaiting end' : ''}`;
  });

  ngOnInit(): void {
    this.value.set(this.initialValue);
  }

  onRangeChanged([start, end]: [DateType, DateType | undefined]): void {
    this.value.set(end ? [start, end] : [start]);
  }
}

const isWeekOfSeptember14 = (date: DateType): boolean =>
  moment(date).format('YYYY-MM-DD') === '2026-09-14';

const isJanuary1st2015 = (date: DateType): boolean =>
  moment(date).format('YYYY-MM-DD') === '2015-01-01';

export const RangeCalendarWeekLocale: StoryObj = {
  decorators: [
    luxonEnUsConfig,
    moduleMetadata({
      imports: [RangeCalendarValidationExampleComponent, MznTypography],
    }),
  ],
  render: () => ({
    props: {
      initialValue: ['2026-09-07'],
      isWeekOfSeptember14,
    },
    template: `
      <h3 mznTypography variant="h3">Monday-first calendar with a Sunday-first provider</h3>
      <p mznTypography variant="body">September 7 is selected; the week starting September 14 is disabled. Click September 21. Before review fixes: September 7–27 is submitted. After: selection restarts at September 21, awaiting an end.</p>
      <story-range-calendar-validation-example
        displayWeekDayLocale="en-GB"
        [initialValue]="initialValue"
        [isWeekDisabled]="isWeekOfSeptember14"
        mode="week"
        referenceDate="2026-09-01"
      />
    `,
  }),
};

export const RangeCalendarScanLimit: StoryObj = {
  decorators: [
    luxonEnUsConfig,
    moduleMetadata({
      imports: [RangeCalendarValidationExampleComponent, MznTypography],
    }),
  ],
  render: () => ({
    props: {
      initialValue: ['2000-01-01'],
      isJanuary1st2015,
    },
    template: `
      <h3 mznTypography variant="h3">Restricted long-range selection</h3>
      <p mznTypography variant="body">January 1, 2000 is selected; January 1, 2015 is disabled. Click September 11, 2020. Before review fixes: the entire range is submitted. After: selection restarts at September 11 because the long range could not be fully checked. Then click September 12 to complete a shorter range.</p>
      <story-range-calendar-validation-example
        [initialValue]="initialValue"
        [isDateDisabled]="isJanuary1st2015"
        referenceDate="2020-09-01"
      />
    `,
  }),
};
