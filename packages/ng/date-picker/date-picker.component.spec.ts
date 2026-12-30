import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DateType } from '@mezzanine-ui/core/calendar';
import { By } from '@angular/platform-browser';
import { MznFormattedInput } from '@mezzanine-ui/ng/picker';
import {
  MznDatePicker,
  type MznDatePickerInputProps,
  type MznDatePickerPopperProps,
} from './date-picker.component';
import { MznDatePickerCalendar } from './date-picker-calendar.component';
import {
  MZN_CALENDAR_CONFIG,
  CalendarConfigs,
} from '../calendar/calendar-config';

const mockConfig = {
  getNow: () => '2024-06-15T00:00:00.000Z',
  getHour: () => 0,
  getMinute: () => 0,
  getSecond: () => 0,
  getDate: (v: string) => new Date(v).getDate(),
  getMonth: (v: string) => new Date(v).getMonth(),
  getYear: (v: string) => new Date(v).getFullYear(),
  getQuarter: () => 2,
  getHalfYear: () => 1,
  getWeek: () => 24,
  getWeekYear: () => 2024,
  getWeekDay: () => 6,
  getWeekDayNames: () => ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
  getMonthShortName: (m: number) =>
    [
      'Jan',
      'Feb',
      'Mar',
      'Apr',
      'May',
      'Jun',
      'Jul',
      'Aug',
      'Sep',
      'Oct',
      'Nov',
      'Dec',
    ][m],
  getMonthShortNames: () => [
    'Jan',
    'Feb',
    'Mar',
    'Apr',
    'May',
    'Jun',
    'Jul',
    'Aug',
    'Sep',
    'Oct',
    'Nov',
    'Dec',
  ],
  getFirstDayOfWeek: () => 0,
  isISOWeekLocale: () => false,
  getWeekends: () => [true, false, false, false, false, false, true],
  addHour: (v: string, d: number) => {
    const dt = new Date(v);
    dt.setHours(dt.getHours() + d);
    return dt.toISOString();
  },
  addMinute: (v: string, d: number) => {
    const dt = new Date(v);
    dt.setMinutes(dt.getMinutes() + d);
    return dt.toISOString();
  },
  addSecond: (v: string, d: number) => {
    const dt = new Date(v);
    dt.setSeconds(dt.getSeconds() + d);
    return dt.toISOString();
  },
  addDay: (v: string, d: number) => {
    const dt = new Date(v);
    dt.setDate(dt.getDate() + d);
    return dt.toISOString();
  },
  addYear: (v: string, d: number) => {
    const dt = new Date(v);
    dt.setFullYear(dt.getFullYear() + d);
    return dt.toISOString();
  },
  addMonth: (v: string, d: number) => {
    const dt = new Date(v);
    dt.setMonth(dt.getMonth() + d);
    return dt.toISOString();
  },
  setMillisecond: (v: string, ms: number) => {
    const dt = new Date(v);
    dt.setMilliseconds(ms);
    return dt.toISOString();
  },
  setSecond: (v: string, s: number) => {
    const dt = new Date(v);
    dt.setSeconds(s);
    return dt.toISOString();
  },
  setMinute: (v: string, m: number) => {
    const dt = new Date(v);
    dt.setMinutes(m);
    return dt.toISOString();
  },
  setHour: (v: string, h: number) => {
    const dt = new Date(v);
    dt.setHours(h);
    return dt.toISOString();
  },
  setYear: (v: string, y: number) => {
    const dt = new Date(v);
    dt.setFullYear(y);
    return dt.toISOString();
  },
  setMonth: (v: string, m: number) => {
    const dt = new Date(v);
    dt.setMonth(m);
    return dt.toISOString();
  },
  setDate: (v: string, d: number) => {
    const dt = new Date(v);
    dt.setDate(d);
    return dt.toISOString();
  },
  startOf: (v: string) => {
    const dt = new Date(v);
    dt.setHours(0, 0, 0, 0);
    return dt.toISOString();
  },
  getCurrentWeekFirstDate: (v: string) => v,
  getCurrentMonthFirstDate: (v: string) => {
    const dt = new Date(v);
    dt.setDate(1);
    return dt.toISOString();
  },
  getCurrentYearFirstDate: (v: string) => {
    const dt = new Date(v);
    dt.setMonth(0, 1);
    return dt.toISOString();
  },
  getCurrentQuarterFirstDate: (v: string) => v,
  getCurrentHalfYearFirstDate: (v: string) => v,
  getCalendarGrid: () => [
    [26, 27, 28, 29, 30, 31, 1],
    [2, 3, 4, 5, 6, 7, 8],
    [9, 10, 11, 12, 13, 14, 15],
    [16, 17, 18, 19, 20, 21, 22],
    [23, 24, 25, 26, 27, 28, 29],
    [30, 1, 2, 3, 4, 5, 6],
  ],
  isValid: () => true,
  isBefore: (a: string, b: string) => new Date(a) < new Date(b),
  isBetween: () => false,
  isSameDate: (a: string, b: string) =>
    new Date(a).toDateString() === new Date(b).toDateString(),
  isSameWeek: () => false,
  isInMonth: () => true,
  isDateIncluded: (d: string, t: string[]) =>
    t.some((x) => new Date(d).toDateString() === new Date(x).toDateString()),
  isWeekIncluded: () => false,
  isMonthIncluded: () => false,
  isYearIncluded: () => false,
  isQuarterIncluded: () => false,
  isHalfYearIncluded: () => false,
  formatToString: (_l: string, d: string) => d.slice(0, 10),
  formatToISOString: (d: string) => d,
  parseFormattedValue: (t: string) => t || undefined,
  defaultDateFormat: 'YYYY-MM-DD',
  defaultTimeFormat: 'HH:mm:ss',
  locale: 'en-us',
} as unknown as CalendarConfigs;

@Component({
  standalone: true,
  imports: [MznDatePicker, FormsModule],
  template: `
    <div
      mznDatePicker
      [(ngModel)]="date"
      [placeholder]="'Select date'"
      [disabled]="disabled()"
    ></div>
  `,
})
class TestHost {
  date: DateType | undefined;
  readonly disabled = signal(false);
}

describe('MznDatePicker', () => {
  let fixture: ComponentFixture<TestHost>;
  let host: TestHost;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TestHost],
      providers: [{ provide: MZN_CALENDAR_CONFIG, useValue: mockConfig }],
    }).compileComponents();

    fixture = TestBed.createComponent(TestHost);
    host = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
  });

  it('should render picker trigger', () => {
    const trigger = fixture.nativeElement.querySelector('[mznPickerTrigger]');
    expect(trigger).toBeTruthy();
  });

  it('should show placeholder', () => {
    const input = fixture.nativeElement.querySelector('input');
    expect(input?.placeholder).toBe('Select date');
  });

  it('should render no calendar panel while closed, as React', () => {
    const el: HTMLElement = fixture.nativeElement;

    expect(el.querySelector('[mznDatePickerCalendar]')).toBeNull();
    expect(el.querySelector('[mznPopper]')).toBeNull();
    expect(el.querySelector('[mznCalendar]')).toBeNull();
  });

  describe('calendar view after closing and reopening, as React', () => {
    function toggle(): void {
      (fixture.nativeElement as HTMLElement)
        .querySelector<HTMLElement>('[aria-label="Open calendar"]')
        ?.click();
      fixture.detectChanges();
    }

    function click(label: string): void {
      (fixture.nativeElement as HTMLElement)
        .querySelector<HTMLElement>(`[aria-label^="${label}"]`)
        ?.click();
      fixture.detectChanges();
    }

    function monthLabel(): string | undefined {
      return (fixture.nativeElement as HTMLElement)
        .querySelector('[aria-label^="Select month"]')
        ?.textContent?.trim();
    }

    /** The closed panel is only removed once it has faded out. */
    const waitForPanelExit = async (): Promise<void> => {
      await new Promise((resolve) => setTimeout(resolve, 400));
      fixture.detectChanges();
    };

    it('should stay on the month the user turned to', async () => {
      toggle();
      expect(monthLabel()).toBe('Jun');
      click('Go to next month');
      click('Go to next month');
      expect(monthLabel()).toBe('Aug');

      toggle();
      await waitForPanelExit();
      expect(monthLabel()).toBeUndefined();
      toggle();

      expect(monthLabel()).toBe('Aug');
    });

    it('should stay on the view the user drilled down to', async () => {
      const el: HTMLElement = fixture.nativeElement;

      toggle();
      click('Select year');
      expect(el.querySelector('[mznCalendarYears]')).toBeTruthy();

      toggle();
      await waitForPanelExit();
      expect(el.querySelector('[mznCalendarYears]')).toBeNull();
      toggle();

      expect(el.querySelector('[mznCalendarYears]')).toBeTruthy();
    });

    it('should turn to the month of a value written while closed', async () => {
      toggle();
      click('Go to next month');
      toggle();
      await waitForPanelExit();

      (
        fixture.debugElement.query(By.directive(MznDatePicker))
          .componentInstance as MznDatePicker
      ).writeValue('2024-02-10T00:00:00.000Z');
      fixture.detectChanges();
      toggle();

      expect(monthLabel()).toBe('Feb');
    });
  });

  it('should open calendar on focus', () => {
    const input = fixture.nativeElement.querySelector('input');
    input?.dispatchEvent(new FocusEvent('focus'));
    fixture.detectChanges();
    const picker = fixture.debugElement.query(
      (de) => de.componentInstance instanceof MznDatePicker,
    )?.componentInstance as MznDatePicker;
    expect(picker?.isOpen()).toBe(true);
  });

  it('should size the input to format.length + 2, like React', () => {
    const input = fixture.nativeElement.querySelector('input');
    expect(input?.getAttribute('size')).toBe(String('YYYY-MM-DD'.length + 2));
  });

  it('should mark the suffix icon clickable when not read-only, like React', () => {
    const icon = fixture.nativeElement.querySelector(
      '[mznIcon]',
    ) as HTMLElement | null;
    expect(icon?.style.getPropertyValue('--mzn-icon-cursor')).toBe('pointer');
  });

  it('should display disabled state', () => {
    host.disabled.set(true);
    fixture.detectChanges();
    const input = fixture.nativeElement.querySelector('input');
    expect(input?.disabled).toBe(true);
  });
});

@Component({
  standalone: true,
  imports: [MznDatePicker],
  template: `<div mznDatePicker></div>`,
})
class NoPlaceholderHost {}

describe('MznDatePicker without a placeholder', () => {
  it('should render no placeholder attribute, as React leaves it unset', async () => {
    await TestBed.configureTestingModule({
      imports: [NoPlaceholderHost],
      providers: [{ provide: MZN_CALENDAR_CONFIG, useValue: mockConfig }],
    }).compileComponents();

    const fixture = TestBed.createComponent(NoPlaceholderHost);

    fixture.detectChanges();
    await fixture.whenStable();

    const input = fixture.nativeElement.querySelector('input');

    expect(input?.hasAttribute('placeholder')).toBe(false);
  });
});

@Component({
  standalone: true,
  imports: [MznDatePicker],
  template: `
    <div
      mznDatePicker
      [defaultValue]="defaultValue"
      [errorMessages]="errorMessages"
      [inputProps]="inputProps"
      [popperProps]="popperProps"
      [warning]="true"
      (calendarToggle)="toggles.push($event)"
      (change)="changes.push($event)"
      (hover)="hovers.push($event)"
      (leave)="leaves = leaves + 1"
    ></div>
  `,
})
class ReactParityHost {
  readonly defaultValue = '2024-06-10T00:00:00.000Z';
  readonly errorMessages = {
    enabled: false,
    invalidInput: 'bad',
    invalidPaste: 'bad paste',
  };
  readonly inputProps: MznDatePickerInputProps = {
    ariaLabel: 'Birthday',
    size: 20,
  };
  readonly popperProps: MznDatePickerPopperProps = { placement: 'top-end' };
  readonly changes: Array<DateType | undefined> = [];
  readonly hovers: DateType[] = [];
  leaves = 0;
  readonly toggles: boolean[] = [];
}

describe('MznDatePicker React-parity inputs and outputs', () => {
  let fixture: ComponentFixture<ReactParityHost>;
  let host: ReactParityHost;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ReactParityHost],
      providers: [{ provide: MZN_CALENDAR_CONFIG, useValue: mockConfig }],
    }).compileComponents();

    fixture = TestBed.createComponent(ReactParityHost);
    host = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
  });

  it('shows defaultValue as the initial value', () => {
    const input = fixture.nativeElement.querySelector('input');
    expect(input?.value).toBe('2024-06-10');
  });

  it('forwards inputProps, warning and errorMessages to the trigger', () => {
    const input = fixture.nativeElement.querySelector('input');
    expect(input?.getAttribute('aria-label')).toBe('Birthday');
    expect(input?.getAttribute('size')).toBe('20');
    const trigger = fixture.nativeElement.querySelector(
      '[mznPickerTrigger]',
    ) as HTMLElement;
    expect(trigger.classList).toContain('mzn-text-field--warning');
    const formatted = fixture.debugElement.query(
      By.directive(MznFormattedInput),
    ).componentInstance as MznFormattedInput;
    expect(formatted.errorMessages()).toBe(host.errorMessages);
  });

  it('forwards popperProps to the calendar popper', () => {
    fixture.nativeElement
      .querySelector('input')
      ?.dispatchEvent(new FocusEvent('focus'));
    fixture.detectChanges();

    const calendar = fixture.debugElement.query(
      By.directive(MznDatePickerCalendar),
    ).componentInstance as MznDatePickerCalendar;
    expect(calendar.popperPlacement()).toBe('top-end');
    expect(calendar.popperOffsetOptions()).toEqual({ mainAxis: 4 });
  });

  it('emits calendarToggle, hover, leave and change like React', () => {
    const input = fixture.nativeElement.querySelector('input');
    input?.dispatchEvent(new FocusEvent('focus'));
    fixture.detectChanges();
    expect(host.toggles).toEqual([true]);

    const day = fixture.nativeElement.querySelector(
      '[mznCalendarDays] button',
    ) as HTMLElement;
    day.dispatchEvent(new MouseEvent('mouseenter'));
    expect(host.hovers.length).toBe(1);

    day
      .closest('[mznCalendar]')
      ?.parentElement?.dispatchEvent(new MouseEvent('mouseleave'));
    expect(host.leaves).toBe(1);

    day.click();
    fixture.detectChanges();
    expect(host.changes).toEqual([host.hovers[0]]);
    expect(host.toggles).toEqual([true, false]);
  });
});
