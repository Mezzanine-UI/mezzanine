import { Component, viewChild } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { DateType } from '@mezzanine-ui/core/calendar';
import CalendarMethodsDayjs from '@mezzanine-ui/core/calendarMethodsDayjs';
import { RangePickerValue } from '@mezzanine-ui/core/picker';
import dayjs from 'dayjs';
import {
  createCalendarConfig,
  MZN_CALENDAR_CONFIG,
} from '../calendar/calendar-config';
import { MznFormattedInput } from '../picker/formatted-input.component';
import {
  MznDateRangePicker,
  type MznDateRangePickerCalendarProps,
  type MznDateRangePickerPopperProps,
} from './date-range-picker.component';
import { MznDateRangePickerCalendar } from './date-range-picker-calendar.component';

// Smoke spec — DateRangePicker is a CVA wrapper around DateRangePickerCalendar.
// Detailed behavior covered indirectly via stories and core date-fns utils.
describe('DateRangePicker', () => {
  it('should export MznDateRangePicker', () => {
    expect(MznDateRangePicker).toBeDefined();
  });

  it('should export MznDateRangePickerCalendar', () => {
    expect(MznDateRangePickerCalendar).toBeDefined();
  });
});

@Component({
  standalone: true,
  imports: [MznDateRangePicker],
  template: `
    <div
      mznDateRangePicker
      [calendarProps]="calendarProps"
      [defaultValue]="defaultValue"
      [errorMessagesFrom]="errorMessagesFrom"
      [inputFromProps]="inputFromProps"
      [inputToProps]="inputToProps"
      [popperProps]="popperProps"
      [referenceDate]="'2024-06-15'"
      (calendarToggle)="toggles.push($event)"
      (change)="changes.push($event)"
    ></div>
  `,
})
class ReactParityHost {
  readonly calendarProps: MznDateRangePickerCalendarProps = {
    calendarDaysProps: { className: 'custom-days' },
  };
  readonly changes: RangePickerValue[] = [];
  readonly defaultValue: [DateType, DateType] = ['2024-06-03', '2024-06-05'];
  readonly errorMessagesFrom = {
    enabled: false,
    invalidInput: 'bad',
    invalidPaste: 'bad paste',
  };
  readonly inputFromProps = { ariaLabel: 'Check-in' };
  readonly inputToProps = { ariaLabel: 'Check-out' };
  readonly picker = viewChild.required(MznDateRangePicker);
  readonly popperProps: MznDateRangePickerPopperProps = {
    placement: 'top-start',
  };
  readonly toggles: boolean[] = [];
}

describe('MznDateRangePicker React-parity inputs and outputs', () => {
  let fixture: ComponentFixture<ReactParityHost>;
  let host: ReactParityHost;

  const settle = async (): Promise<void> => {
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  };

  const clickDay = async (day: string): Promise<void> => {
    const cell = Array.from(
      document.querySelectorAll<HTMLButtonElement>('[mznCalendarDays] button'),
    ).find((button) => button.textContent?.trim() === day && !button.disabled);

    cell?.click();
    await settle();
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ReactParityHost],
      providers: [
        {
          provide: MZN_CALENDAR_CONFIG,
          useValue: createCalendarConfig(CalendarMethodsDayjs),
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ReactParityHost);
    host = fixture.componentInstance;
    await settle();
  });

  afterEach(() => {
    fixture.destroy();
  });

  it('shows defaultValue and forwards the input bundles', () => {
    const inputs = Array.from(
      fixture.nativeElement.querySelectorAll('input'),
    ) as HTMLInputElement[];
    expect(inputs.map((i) => i.value)).toEqual(['2024-06-03', '2024-06-05']);
    expect(inputs.map((i) => i.getAttribute('aria-label'))).toEqual([
      'Check-in',
      'Check-out',
    ]);
    const [from, to] = fixture.debugElement
      .queryAll(By.directive(MznFormattedInput))
      .map((de) => de.componentInstance as MznFormattedInput);
    expect(from.errorMessages()).toBe(host.errorMessagesFrom);
    expect(to.errorMessages().enabled).toBe(true);
  });

  it('forwards popperProps and calendarProps to the calendar', async () => {
    host.picker().isOpen.set(true);
    await settle();

    const calendar = fixture.debugElement.query(
      By.directive(MznDateRangePickerCalendar),
    ).componentInstance as MznDateRangePickerCalendar;
    expect(calendar.placement()).toBe('top-start');
    expect(calendar.offsetOptions()).toEqual({ mainAxis: 4 });
    expect(document.querySelectorAll('.custom-days').length).toBe(2);
  });

  it('renders no calendar panel while closed, as React', () => {
    const el: HTMLElement = fixture.nativeElement;

    expect(el.querySelector('[mznDateRangePickerCalendar]')).toBeNull();
    expect(el.querySelector('[mznPopper]')).toBeNull();
    expect(el.querySelector('[mznRangeCalendar]')).toBeNull();
  });

  describe('calendar view after closing and reopening, as React', () => {
    const setOpen = async (open: boolean): Promise<void> => {
      host.picker().isOpen.set(open);
      await settle();

      // The closed panel is only removed once it has faded out.
      if (!open) {
        await new Promise((resolve) => setTimeout(resolve, 400));
        await settle();
        expect(document.querySelector('[mznRangeCalendar]')).toBeNull();
      }
    };

    const click = async (label: string): Promise<void> => {
      document
        .querySelector<HTMLElement>(
          `[mznRangeCalendar] [aria-label^="${label}"]`,
        )
        ?.click();
      await settle();
    };

    const monthLabels = (): (string | undefined)[] =>
      Array.from(
        document.querySelectorAll(
          '[mznRangeCalendar] [aria-label^="Select month"]',
        ),
      ).map((button) => button.textContent?.trim());

    it('goes back to the reference month', async () => {
      await setOpen(true);

      const initial = monthLabels();

      expect(initial.length).toBe(2);

      await click('Go to next month');
      expect(monthLabels()).not.toEqual(initial);

      await setOpen(false);
      await setOpen(true);

      expect(monthLabels()).toEqual(initial);
    });

    it('goes back to the base view', async () => {
      await setOpen(true);
      await click('Select year');
      expect(document.querySelector('[mznCalendarYears]')).toBeTruthy();

      await setOpen(false);
      await setOpen(true);

      expect(document.querySelector('[mznCalendarYears]')).toBeNull();
      expect(document.querySelector('[mznCalendarDays]')).toBeTruthy();
    });
  });

  it('emits calendarToggle and change like React', async () => {
    const input = fixture.nativeElement.querySelector(
      'input',
    ) as HTMLInputElement;
    input.dispatchEvent(new FocusEvent('focus'));
    await settle();
    expect(host.toggles).toEqual([true]);

    // Starting a new range over a complete one clears the value first.
    await clickDay('10');
    await clickDay('12');

    expect(host.changes.length).toBe(2);
    expect(host.changes[0]).toEqual([undefined, undefined]);
    expect(host.changes[1].map((d) => dayjs(d).format('YYYY-MM-DD'))).toEqual([
      '2024-06-10',
      '2024-06-12',
    ]);
    expect(host.toggles).toEqual([true, false]);
  });
});
