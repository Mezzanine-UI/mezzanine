import { Component, signal } from '@angular/core';
import { type ComponentFixture, TestBed } from '@angular/core/testing';
import CalendarMethodsMoment from '@mezzanine-ui/core/calendarMethodsMoment';
import {
  createCalendarConfig,
  MZN_CALENDAR_CONFIG,
} from '@mezzanine-ui/ng/calendar';
import { MznDatePicker } from '@mezzanine-ui/ng/date-picker';
import { MznDateRangePicker } from '@mezzanine-ui/ng/date-range-picker';
import { MznDateTimePicker } from '@mezzanine-ui/ng/date-time-picker';
import { MznDateTimeRangePicker } from '@mezzanine-ui/ng/date-time-range-picker';
import { MznMultipleDatePicker } from '@mezzanine-ui/ng/multiple-date-picker';
import { MznTimePicker } from '@mezzanine-ui/ng/time-picker';
import { MznTimeRangePicker } from '@mezzanine-ui/ng/time-range-picker';
import type { FadeProps } from '@mezzanine-ui/ng/transition';

@Component({
  imports: [
    MznDatePicker,
    MznDateRangePicker,
    MznDateTimePicker,
    MznDateTimeRangePicker,
    MznMultipleDatePicker,
    MznTimePicker,
    MznTimeRangePicker,
  ],
  template: `
    @switch (picker) {
      @case ('date') {
        <div mznDatePicker [fadeProps]="fadeProps()"></div>
      }
      @case ('date range') {
        <div mznDateRangePicker [fadeProps]="fadeProps()"></div>
      }
      @case ('date time') {
        <div mznDateTimePicker [fadeProps]="fadeProps()"></div>
      }
      @case ('date time range') {
        <div mznDateTimeRangePicker [fadeProps]="fadeProps()"></div>
      }
      @case ('multiple date') {
        <div mznMultipleDatePicker></div>
      }
      @case ('time') {
        <div mznTimePicker [fadeProps]="fadeProps()"></div>
      }
      @case ('time range') {
        <div mznTimeRangePicker [fadeProps]="fadeProps()"></div>
      }
    }
    <button id="outside" type="button"></button>
  `,
})
class HostComponent {
  readonly fadeProps = signal<FadeProps | undefined>(undefined);
  picker = '';
}

describe('picker panel fade', () => {
  let fixture: ComponentFixture<HostComponent>;
  let element: HTMLElement;

  const render = (picker: string, fadeProps?: FadeProps): void => {
    TestBed.configureTestingModule({
      providers: [
        {
          provide: MZN_CALENDAR_CONFIG,
          useValue: createCalendarConfig(CalendarMethodsMoment),
        },
      ],
    });
    fixture = TestBed.createComponent(HostComponent);
    fixture.componentInstance.picker = picker;
    fixture.componentInstance.fadeProps.set(fadeProps);
    element = fixture.nativeElement;
    document.body.appendChild(element);
    fixture.detectChanges();
  };

  const wait = (ms: number): void => {
    jest.advanceTimersByTime(ms);
    fixture.detectChanges();
  };

  const poppers = (): HTMLElement[] =>
    Array.from(document.querySelectorAll<HTMLElement>('[mznPopper]'));

  const focus = (index = 0): void => {
    const target =
      element.querySelectorAll<HTMLElement>('input')[index] ??
      element.querySelector<HTMLElement>('[mznMultipleDatePickerTrigger]');

    target?.focus();
    target?.dispatchEvent(new FocusEvent('focus'));
    target?.click();
    fixture.detectChanges();
  };

  const clickOutside = (): void => {
    element.querySelector<HTMLElement>('#outside')?.click();
    fixture.detectChanges();
  };

  beforeEach(() => jest.useFakeTimers());

  afterEach(() => {
    element.remove();
    TestBed.resetTestingModule();
    jest.useRealTimers();
  });

  describe.each([
    'date',
    'date range',
    'date time',
    'date time range',
    'multiple date',
    'time',
    'time range',
  ])('%s picker', (picker) => {
    it('should fade its panel in, then out before removing it', () => {
      render(picker);
      expect(poppers()).toHaveLength(0);

      focus();
      wait(400);
      expect(poppers()).toHaveLength(1);
      expect(poppers()[0].style.opacity).toBe('1');
      expect(poppers()[0].hasAttribute('inert')).toBe(false);

      clickOutside();
      expect(poppers()[0].style.opacity).toBe('0');
      expect(poppers()[0].hasAttribute('inert')).toBe(true);

      wait(400);
      expect(poppers()).toHaveLength(0);
    });
  });

  it.each([
    'date',
    'date range',
    'date time',
    'date time range',
    'time',
    'time range',
  ])('should pass the fadeProps of the %s picker on', (picker) => {
    const onExited = jest.fn();

    render(picker, { duration: { enter: 70, exit: 700 }, onExited });
    focus();
    wait(40);
    expect(poppers()[0].style.transition).toContain('opacity 70ms');

    wait(400);
    clickOutside();
    expect(poppers()[0].style.transition).toContain('opacity 700ms');

    wait(800);
    expect(onExited).toHaveBeenCalledTimes(1);
    expect(poppers()).toHaveLength(0);
  });

  it('should fade the calendar of a date time picker out as its time panel fades in', () => {
    render('date time');
    focus(0);
    wait(400);
    focus(1);

    expect(poppers()).toHaveLength(2);
    expect(poppers().map((popper) => popper.hasAttribute('inert'))).toEqual([
      true,
      false,
    ]);

    wait(400);
    expect(poppers()).toHaveLength(1);
    expect(poppers()[0].querySelector('.mzn-time-panel')).not.toBeNull();
  });

  it('should keep the side of a time range picker while its panel fades out', () => {
    render('time range');

    const picker = fixture.debugElement.children[0]
      .componentInstance as MznTimeRangePicker;

    picker.writeValue([
      '2024-01-01T01:00:00.000Z',
      '2024-01-01T09:00:00.000Z',
    ] as never);
    fixture.detectChanges();
    focus(1);
    wait(400);

    const active = (): string[] =>
      Array.from(
        document.querySelectorAll(
          '[mznPopper] .mzn-time-panel-column__cell--active, [mznPopper] [class*="--active"]',
        ),
      ).map((cell) => cell.textContent?.trim() ?? '');
    const before = active();

    expect(before.length).toBeGreaterThan(0);

    clickOutside();

    expect(active()).toEqual(before);
  });
});
