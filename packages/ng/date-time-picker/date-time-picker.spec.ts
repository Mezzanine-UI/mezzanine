import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import CalendarMethodsMoment from '@mezzanine-ui/core/calendarMethodsMoment';
import {
  MZN_CALENDAR_CONFIG,
  createCalendarConfig,
} from '@mezzanine-ui/ng/calendar';
import { MznDateTimePicker } from './date-time-picker.component';

// Smoke spec — DateTimePicker is a CVA wrapper combining DatePicker + TimePicker.
describe('DateTimePicker', () => {
  it('should export MznDateTimePicker', () => {
    expect(MznDateTimePicker).toBeDefined();
  });
});

@Component({
  standalone: true,
  imports: [MznDateTimePicker],
  template: `
    <div
      mznDateTimePicker
      [clearable]="clearable()"
      [readOnly]="readOnly()"
    ></div>
  `,
})
class FrameHostComponent {
  readonly clearable = signal(true);
  readonly readOnly = signal(false);
}

// Mirrors React's PickerTriggerWithSeparator → TextField frame.
describe('MznDateTimePicker frame', () => {
  let fixture: ComponentFixture<FrameHostComponent>;

  function frame(): HTMLElement {
    return fixture.nativeElement.querySelector('[mznDateTimePicker]');
  }

  function suffix(): HTMLElement {
    return frame().querySelector('.mzn-text-field__suffix') as HTMLElement;
  }

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [FrameHostComponent],
      providers: [
        {
          provide: MZN_CALENDAR_CONFIG,
          useValue: createCalendarConfig(CalendarMethodsMoment),
        },
      ],
    });

    fixture = TestBed.createComponent(FrameHostComponent);
    fixture.detectChanges();
  });

  it('should be role="presentation", leaving the textbox role to the inputs', () => {
    expect(frame().getAttribute('role')).toBe('presentation');
    expect(frame().querySelectorAll('input[type="text"]').length).toBe(2);
  });

  it('should keep slim-gap and the suffix overlay while clearable', () => {
    expect(frame().classList).toContain('mzn-text-field--slim-gap');
    expect(suffix().classList).toContain('mzn-text-field__suffix--overlay');
  });

  it('should drop slim-gap but keep the suffix overlay when read-only', () => {
    fixture.componentInstance.readOnly.set(true);
    fixture.detectChanges();

    expect(frame().classList).not.toContain('mzn-text-field--slim-gap');
    expect(suffix().classList).toContain('mzn-text-field__suffix--overlay');
  });

  it('should drop both when not clearable', () => {
    fixture.componentInstance.clearable.set(false);
    fixture.detectChanges();

    expect(frame().classList).not.toContain('mzn-text-field--slim-gap');
    expect(suffix().classList).not.toContain('mzn-text-field__suffix--overlay');
  });
});
