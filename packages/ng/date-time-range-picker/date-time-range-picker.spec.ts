import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import CalendarMethodsMoment from '@mezzanine-ui/core/calendarMethodsMoment';
import { RangePickerValue } from '@mezzanine-ui/core/picker';
import {
  MZN_CALENDAR_CONFIG,
  createCalendarConfig,
} from '@mezzanine-ui/ng/calendar';
import { MznDateTimePicker } from '@mezzanine-ui/ng/date-time-picker';
import moment from 'moment';
import {
  MznDateTimeRangePicker,
  type MznDateTimeRangePickerCalendarProps,
  type MznDateTimeRangePickerPanelToggleEvent,
  type MznDateTimeRangePickerPopperProps,
} from './date-time-range-picker.component';

// Smoke spec — DateTimeRangePicker is a CVA wrapper.
describe('DateTimeRangePicker', () => {
  it('should export MznDateTimeRangePicker', () => {
    expect(MznDateTimeRangePicker).toBeDefined();
  });
});

@Component({
  standalone: true,
  imports: [MznDateTimeRangePicker],
  template: `
    <div
      mznDateTimeRangePicker
      [calendarProps]="calendarProps"
      [disableOnNext]="true"
      [disabledMonthSwitch]="true"
      [displayMonthLocale]="'zh-TW'"
      [errorMessagesLeft]="errorMessagesLeft"
      [errorMessagesRight]="errorMessagesRight"
      [inputLeftProps]="inputLeftProps"
      [inputRightProps]="inputRightProps"
      [isMonthDisabled]="isMonthDisabled"
      [mode]="'day'"
      [popperProps]="popperProps"
      [popperPropsTime]="popperPropsTime"
      [referenceDate]="referenceDate"
      [validateLeft]="validateLeft"
      [validateRight]="validateRight"
      [value]="value"
      [warning]="true"
      (change)="changes.push($event)"
      (clear)="clears = clears + 1"
      (hover)="hovered.push($event)"
      (leave)="leaves = leaves + 1"
      (panelToggle)="toggles.push($event)"
    ></div>
  `,
})
class ReactParityHost {
  readonly calendarProps: MznDateTimeRangePickerCalendarProps = {
    displayWeekDayLocale: 'en-US',
  };
  readonly changes: RangePickerValue[] = [];
  clears = 0;
  readonly hovered: string[] = [];
  leaves = 0;
  readonly errorMessagesLeft = { enabled: true, invalidInput: 'bad date' };
  readonly errorMessagesRight = { enabled: true, invalidInput: 'bad time' };
  readonly inputLeftProps = { ariaLabel: 'Day' };
  readonly inputRightProps = { ariaLabel: 'Time' };
  readonly isMonthDisabled = (): boolean => false;
  readonly popperProps: MznDateTimeRangePickerPopperProps = {
    placement: 'top-start',
  };
  readonly popperPropsTime: MznDateTimeRangePickerPopperProps = {
    placement: 'top-end',
  };
  readonly referenceDate = moment('2026-08-01').toISOString();
  readonly toggles: MznDateTimeRangePickerPanelToggleEvent[] = [];
  readonly validateLeft = (): boolean => true;
  readonly validateRight = (): boolean => true;
  readonly value: RangePickerValue = [
    moment('2026-08-01 09:00').toISOString(),
    moment('2026-08-02 18:00').toISOString(),
  ];
}

describe('MznDateTimeRangePicker React-parity inputs and outputs', () => {
  let fixture: ComponentFixture<ReactParityHost>;
  let host: ReactParityHost;

  const pickers = (): MznDateTimePicker[] =>
    fixture.debugElement
      .queryAll(By.directive(MznDateTimePicker))
      .map((de) => de.componentInstance as MznDateTimePicker);

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ReactParityHost],
      providers: [
        {
          provide: MZN_CALENDAR_CONFIG,
          useValue: createCalendarConfig(CalendarMethodsMoment),
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ReactParityHost);
    host = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
  });

  afterEach(() => {
    fixture.destroy();
  });

  it('forwards the shared inputs to both pickers', () => {
    const all = pickers();
    expect(all.length).toBe(2);
    for (const picker of all) {
      expect(picker.calendarProps()).toBe(host.calendarProps);
      expect(picker.disableOnNext()).toBe(true);
      expect(picker.disableOnPrev()).toBeUndefined();
      expect(picker.disabledMonthSwitch()).toBe(true);
      expect(picker.displayMonthLocale()).toBe('zh-TW');
      expect(picker.inputLeftProps()).toBe(host.inputLeftProps);
      expect(picker.inputRightProps()).toBe(host.inputRightProps);
      expect(picker.isMonthDisabled()).toBe(host.isMonthDisabled);
      expect(picker.isYearDisabled()).toBeUndefined();
      expect(picker.mode()).toBe('day');
      expect(picker.popperProps()).toBe(host.popperProps);
      expect(picker.popperPropsTime()).toBe(host.popperPropsTime);
      expect(picker.referenceDate()).toBe(host.referenceDate);
    }
    const labels = Array.from(
      fixture.nativeElement.querySelectorAll('input'),
    ).map((i) => (i as HTMLInputElement).getAttribute('aria-label'));
    expect(labels).toEqual(['Day', 'Time', 'Day', 'Time']);
  });

  it('forwards the validators, error messages and warning to both pickers', () => {
    const all = pickers();

    expect(all.length).toBe(2);

    for (const picker of all) {
      expect(picker.errorMessagesLeft()).toBe(host.errorMessagesLeft);
      expect(picker.errorMessagesRight()).toBe(host.errorMessagesRight);
      expect(picker.validateLeft()).toBe(host.validateLeft);
      expect(picker.validateRight()).toBe(host.validateRight);
      expect(picker.warning()).toBe(true);
    }

    expect(
      fixture.nativeElement.querySelectorAll('.mzn-text-field--warning').length,
    ).toBe(2);
    expect(
      fixture.nativeElement
        .querySelector('[mznDateTimeRangePicker]')
        .hasAttribute('warning'),
    ).toBe(false);
  });

  it('does not re-emit the inner closed state on init', () => {
    expect(host.toggles).toEqual([]);
  });

  it('emits panelToggle, clear and change like React', async () => {
    const input = fixture.nativeElement.querySelector(
      'input',
    ) as HTMLInputElement;
    input.dispatchEvent(new FocusEvent('focus'));
    fixture.detectChanges();
    await fixture.whenStable();
    expect(host.toggles).toEqual([{ open: true, focusedInput: 'left' }]);

    const clearButton = fixture.nativeElement.querySelector(
      '[mznClearActions]',
    ) as HTMLElement;
    clearButton.click();
    fixture.detectChanges();

    expect(host.clears).toBe(1);
    expect(host.changes).toEqual([[undefined, host.value[1]]]);
  });

  it('emits hover and leave of either picker like React', () => {
    const [from, to] = pickers();
    const date = moment('2026-08-20').toISOString();

    from.hover.emit(date);
    to.leave.emit();

    expect(host.hovered).toEqual([date]);
    expect(host.leaves).toBe(1);
  });
});
