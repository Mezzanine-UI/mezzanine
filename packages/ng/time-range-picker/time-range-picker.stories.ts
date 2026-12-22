import { Component, computed, input, signal } from '@angular/core';
import { Meta, StoryObj, moduleMetadata } from '@storybook/angular';
import { FormsModule } from '@angular/forms';
import dayjs from 'dayjs';
import CalendarMethodsDayjs from '@mezzanine-ui/core/calendarMethodsDayjs';
import { RangePickerValue } from '@mezzanine-ui/core/picker';
import {
  MZN_CALENDAR_CONFIG,
  createCalendarConfig,
} from '@mezzanine-ui/ng/calendar';
import { MznTypography } from '@mezzanine-ui/ng/typography';
import { MznTimeRangePicker } from './time-range-picker.component';

const meta: Meta<MznTimeRangePicker> = {
  title: 'Data Entry/TimeRangePicker',
  component: MznTimeRangePicker,
  decorators: [
    moduleMetadata({
      imports: [FormsModule, MznTimeRangePicker, MznTypography],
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
type Story = StoryObj<MznTimeRangePicker>;

@Component({
  selector: 'story-time-range-picker-playground',
  standalone: true,
  imports: [MznTimeRangePicker, MznTypography],
  template: `
    <h3 mznTypography variant="h3" style="margin: 0 0 12px 0;">
      current value: {{ currentValue() }}
    </h3>
    <div
      mznTimeRangePicker
      [clearable]="clearable()"
      [disabled]="disabled()"
      [error]="error()"
      [format]="format()"
      [fullWidth]="fullWidth()"
      [hideHour]="hideHour()"
      [hideMinute]="hideMinute()"
      [hideSecond]="hideSecond()"
      [hourStep]="hourStep()"
      [inputFromPlaceholder]="inputFromPlaceholder()"
      [inputToPlaceholder]="inputToPlaceholder()"
      [minuteStep]="minuteStep()"
      [readOnly]="readOnly()"
      [secondStep]="secondStep()"
      [value]="value()"
      (rangeChanged)="value.set($event)"
    ></div>
  `,
})
class TimeRangePickerPlaygroundComponent {
  readonly clearable = input(true);
  readonly disabled = input(false);
  readonly error = input(false);
  readonly format = input<string | undefined>('HH:mm:ss');
  readonly fullWidth = input(false);
  readonly hideHour = input(false);
  readonly hideMinute = input(false);
  readonly hideSecond = input(false);
  readonly hourStep = input(1);
  readonly inputFromPlaceholder = input<string | undefined>('Start time');
  readonly inputToPlaceholder = input<string | undefined>('End time');
  readonly minuteStep = input(1);
  readonly readOnly = input(false);
  readonly secondStep = input(1);
  readonly value = signal<RangePickerValue | undefined>(undefined);
  // Same text as React's `formatValue`.
  readonly currentValue = computed((): string => {
    const value = this.value();

    if (!value) return '';

    const [from, to] = value;
    const format = this.format() ?? 'HH:mm:ss';
    const fromText = from ? dayjs(from).format(format) : '-';
    const toText = to ? dayjs(to).format(format) : '-';

    return `${fromText} ~ ${toText}`;
  });
}

export const Playground: Story = {
  argTypes: {
    clearable: {
      control: { type: 'boolean' },
      description: 'Whether the picker value can be cleared.',
      table: {
        type: { summary: 'boolean' },
        defaultValue: { summary: 'true' },
      },
    },
    disabled: {
      control: { type: 'boolean' },
      description: 'Whether the picker is disabled.',
      table: {
        type: { summary: 'boolean' },
        defaultValue: { summary: 'false' },
      },
    },
    error: {
      control: { type: 'boolean' },
      description: 'Whether the picker is in error state.',
      table: {
        type: { summary: 'boolean' },
        defaultValue: { summary: 'false' },
      },
    },
    format: {
      control: { type: 'text' },
      description: 'Display format string for the time value.',
      table: {
        type: { summary: 'string' },
        defaultValue: { summary: "'HH:mm:ss'" },
      },
    },
    fullWidth: {
      control: { type: 'boolean' },
      description: 'Whether the picker takes full width.',
      table: {
        type: { summary: 'boolean' },
        defaultValue: { summary: 'false' },
      },
    },
    hideHour: {
      control: { type: 'boolean' },
      description: 'Whether to hide the hour column.',
      table: {
        type: { summary: 'boolean' },
        defaultValue: { summary: 'false' },
      },
    },
    hideMinute: {
      control: { type: 'boolean' },
      description: 'Whether to hide the minute column.',
      table: {
        type: { summary: 'boolean' },
        defaultValue: { summary: 'false' },
      },
    },
    hideSecond: {
      control: { type: 'boolean' },
      description: 'Whether to hide the second column.',
      table: {
        type: { summary: 'boolean' },
        defaultValue: { summary: 'false' },
      },
    },
    hourStep: {
      control: { type: 'number' },
      description: 'Step interval for hours.',
      table: {
        type: { summary: 'number' },
        defaultValue: { summary: '1' },
      },
    },
    inputFromPlaceholder: {
      control: { type: 'text' },
      description:
        'Placeholder of the "from" input. Without one, the empty input shows the format mask.',
      table: {
        type: { summary: 'string' },
      },
    },
    inputToPlaceholder: {
      control: { type: 'text' },
      description:
        'Placeholder of the "to" input. Without one, the empty input shows the format mask.',
      table: {
        type: { summary: 'string' },
      },
    },
    minuteStep: {
      control: { type: 'number' },
      description: 'Step interval for minutes.',
      table: {
        type: { summary: 'number' },
        defaultValue: { summary: '1' },
      },
    },
    readOnly: {
      control: { type: 'boolean' },
      description: 'Whether the picker is read-only.',
      table: {
        type: { summary: 'boolean' },
        defaultValue: { summary: 'false' },
      },
    },
    secondStep: {
      control: { type: 'number' },
      description: 'Step interval for seconds.',
      table: {
        type: { summary: 'number' },
        defaultValue: { summary: '1' },
      },
    },
  },
  args: {
    clearable: true,
    disabled: false,
    error: false,
    format: 'HH:mm:ss',
    fullWidth: false,
    hideHour: false,
    hideMinute: false,
    hideSecond: false,
    hourStep: 1,
    inputFromPlaceholder: 'Start time',
    inputToPlaceholder: 'End time',
    minuteStep: 1,
    readOnly: false,
    secondStep: 1,
  },
  decorators: [
    moduleMetadata({ imports: [TimeRangePickerPlaygroundComponent] }),
  ],
  render: (args) => ({
    props: args,
    template: `
      <story-time-range-picker-playground
        [clearable]="clearable"
        [disabled]="disabled"
        [error]="error"
        [format]="format"
        [fullWidth]="fullWidth"
        [hideHour]="hideHour"
        [hideMinute]="hideMinute"
        [hideSecond]="hideSecond"
        [hourStep]="hourStep"
        [inputFromPlaceholder]="inputFromPlaceholder"
        [inputToPlaceholder]="inputToPlaceholder"
        [minuteStep]="minuteStep"
        [readOnly]="readOnly"
        [secondStep]="secondStep"
      />
    `,
  }),
};

export const Basic: Story = {
  render: () => ({
    props: { range: undefined },
    template: `
      <div style="margin: 0 0 24px 0">
        <h3 mznTypography variant="h3" style="margin: 0 0 12px 0;">Value: {{ range ? '[' + range + ']' : 'undefined' }}</h3>
        <div mznTimeRangePicker [(ngModel)]="range" ></div>
      </div>
    `,
  }),
};

export const HideSecond: Story = {
  render: () => ({
    props: { range: undefined },
    template: `
      <h3 mznTypography variant="h3" style="margin: 0 0 12px 0;">Hide Second (HH:mm format)</h3>
      <div mznTimeRangePicker [(ngModel)]="range" format="HH:mm" [hideSecond]="true" ></div>
    `,
  }),
};

export const WithSteps: Story = {
  render: () => ({
    props: { range: undefined },
    template: `
      <h3 mznTypography variant="h3" style="margin: 0 0 12px 0;">With Steps (Hour: 2, Minute: 15, Second: 30)</h3>
      <div mznTimeRangePicker [(ngModel)]="range" [hourStep]="2" [minuteStep]="15" [secondStep]="30" ></div>
    `,
  }),
};

export const States: Story = {
  render: () => ({
    props: {
      // Same values as React's story: 09:00:00 – 17:30:00 today.
      defaultValue: [
        dayjs().hour(9).minute(0).second(0).toISOString(),
        dayjs().hour(17).minute(30).second(0).toISOString(),
      ],
      errorValue: undefined,
    },
    template: `
      <div style="margin: 0 0 24px 0">
        <h3 mznTypography variant="h3" style="margin: 0 0 12px 0;">Disabled</h3>
        <div mznTimeRangePicker [value]="defaultValue" [disabled]="true" ></div>
      </div>
      <div style="margin: 0 0 24px 0">
        <h3 mznTypography variant="h3" style="margin: 0 0 12px 0;">Read Only</h3>
        <div mznTimeRangePicker [value]="defaultValue" [readOnly]="true" ></div>
      </div>
      <div style="margin: 0 0 24px 0">
        <h3 mznTypography variant="h3" style="margin: 0 0 12px 0;">With Error State</h3>
        <div mznTimeRangePicker [(ngModel)]="errorValue" [error]="true" ></div>
      </div>
    `,
  }),
};

export const Sizes: Story = {
  render: () => ({
    props: {
      range1: undefined,
      range2: undefined,
    },
    template: `
      <h3 mznTypography variant="h3" style="margin: 12px 0;">Size: Main</h3>
      <div mznTimeRangePicker [(ngModel)]="range1" ></div>
      <h3 mznTypography variant="h3" style="margin: 12px 0;">Size: Sub</h3>
      <div mznTimeRangePicker [(ngModel)]="range2" size="sub" ></div>
    `,
  }),
};
