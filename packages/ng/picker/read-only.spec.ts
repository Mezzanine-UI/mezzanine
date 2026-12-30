import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import CalendarMethodsMoment from '@mezzanine-ui/core/calendarMethodsMoment';
import {
  MZN_CALENDAR_CONFIG,
  createCalendarConfig,
} from '@mezzanine-ui/ng/calendar';
import { MznDatePicker } from '@mezzanine-ui/ng/date-picker';
import { MznDateRangePicker } from '@mezzanine-ui/ng/date-range-picker';
import { MznDateTimePicker } from '@mezzanine-ui/ng/date-time-picker';
import { MznDateTimeRangePicker } from '@mezzanine-ui/ng/date-time-range-picker';
import { MznTimePicker } from '@mezzanine-ui/ng/time-picker';
import { MznTimeRangePicker } from '@mezzanine-ui/ng/time-range-picker';
import { MznPickerTriggerWithSeparator } from './picker-trigger-with-separator.component';
import { MznPickerTrigger } from './picker-trigger.component';
import { MznRangePickerTrigger } from './range-picker-trigger.component';

@Component({
  standalone: true,
  imports: [
    MznDatePicker,
    MznDateRangePicker,
    MznDateTimePicker,
    MznDateTimeRangePicker,
    MznPickerTrigger,
    MznPickerTriggerWithSeparator,
    MznRangePickerTrigger,
    MznTimePicker,
    MznTimeRangePicker,
  ],
  template: `
    <div id="trigger">
      <div mznPickerTrigger format="YYYY-MM-DD" [readOnly]="readOnly()"></div>
    </div>
    <div id="range-trigger">
      <div
        mznRangePickerTrigger
        format="YYYY-MM-DD"
        [readOnly]="readOnly()"
      ></div>
    </div>
    <div id="separator-trigger">
      <div
        mznPickerTriggerWithSeparator
        formatLeft="YYYY-MM-DD"
        formatRight="HH:mm:ss"
        [readOnly]="readOnly()"
      ></div>
    </div>
    <div id="date">
      <div mznDatePicker [readOnly]="readOnly()"></div>
    </div>
    <div id="date-range">
      <div mznDateRangePicker [readOnly]="readOnly()"></div>
    </div>
    <div id="date-time">
      <div mznDateTimePicker [readOnly]="readOnly()"></div>
    </div>
    <div id="date-time-range">
      <div mznDateTimeRangePicker [readOnly]="readOnly()"></div>
    </div>
    <div id="time">
      <div mznTimePicker [readOnly]="readOnly()"></div>
    </div>
    <div id="time-range">
      <div mznTimeRangePicker [readOnly]="readOnly()"></div>
    </div>
  `,
})
class ReadOnlyHostComponent {
  readonly readOnly = signal<boolean | undefined>(undefined);
}

// React renders `aria-readonly={readOnly}` and `readOnly={readOnly}` on each
// native input, with no default for `readOnly`.
describe.each([
  ['trigger', 1],
  ['range-trigger', 2],
  ['separator-trigger', 2],
  ['date', 1],
  ['date-range', 2],
  ['date-time', 2],
  ['date-time-range', 4],
  ['time', 1],
  ['time-range', 2],
])('%s readOnly (as React)', (id, count) => {
  it.each([
    [undefined, null, false],
    [false, 'false', false],
    [true, 'true', true],
  ])('should mirror %p on the inputs', (readOnly, ariaReadonly, native) => {
    TestBed.configureTestingModule({
      imports: [ReadOnlyHostComponent],
      providers: [
        {
          provide: MZN_CALENDAR_CONFIG,
          useValue: createCalendarConfig(CalendarMethodsMoment),
        },
      ],
    });

    const fixture = TestBed.createComponent(ReadOnlyHostComponent);

    fixture.componentInstance.readOnly.set(readOnly);
    fixture.detectChanges();

    const inputs = Array.from(
      (fixture.nativeElement as HTMLElement).querySelectorAll<HTMLInputElement>(
        `#${id} input`,
      ),
    );

    expect(inputs.map((el) => el.getAttribute('aria-readonly'))).toEqual(
      Array(count).fill(ariaReadonly),
    );
    expect(inputs.map((el) => el.readOnly)).toEqual(Array(count).fill(native));
  });
});
