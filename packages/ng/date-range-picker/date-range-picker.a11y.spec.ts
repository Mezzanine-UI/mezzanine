import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { CalendarLocale } from '@mezzanine-ui/core/calendar';
import CalendarMethodsDayjs from '@mezzanine-ui/core/calendarMethodsDayjs';
import {
  MZN_CALENDAR_CONFIG,
  createCalendarConfig,
} from '@mezzanine-ui/ng/calendar';
import { MznDateRangePicker } from './date-range-picker.component';

@Component({
  standalone: true,
  imports: [FormsModule, MznDateRangePicker],
  template: `
    <div
      mznDateRangePicker
      [readOnly]="readOnly()"
      [required]="required()"
    ></div>
  `,
})
class TestHost {
  readonly readOnly = signal<boolean | undefined>(undefined);
  readonly required = signal(false);
}

// Mirrors React's PickerTrigger: the text-field frame is `role="presentation"`
// and the input announces itself as single-line, with its required and
// read-only state.
describe('MznDateRangePicker trigger accessibility', () => {
  let fixture: ComponentFixture<TestHost>;

  const inputs = (): HTMLInputElement[] =>
    Array.from(fixture.nativeElement.querySelectorAll('input'));
  const input = (): HTMLInputElement => inputs()[0];

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TestHost],
      providers: [
        {
          provide: MZN_CALENDAR_CONFIG,
          useValue: createCalendarConfig(CalendarMethodsDayjs, {
            locale: CalendarLocale.ZH_TW,
          }),
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(TestHost);
    fixture.detectChanges();
  });

  afterEach(() => {
    fixture.destroy();
  });

  // React's DateRangePicker passes its own unlabelled calendar icon to the
  // range trigger, so — unlike the other pickers — its icon has no
  // aria-label. Mirrored as-is; the gap is React's.
  it('should leave the suffix icon unlabelled, as React does', () => {
    const icon = fixture.nativeElement.querySelector(
      '.mzn-text-field__suffix [mznIcon]',
    ) as HTMLElement | null;

    expect(icon).not.toBeNull();
    expect(icon?.hasAttribute('aria-label')).toBe(false);
  });

  it('should mark the trigger frame as presentation', () => {
    const frame = fixture.nativeElement.querySelector('.mzn-picker');

    expect(frame.getAttribute('role')).toBe('presentation');
  });

  it('should label the start and end inputs', () => {
    expect(inputs().map((el) => el.getAttribute('aria-label'))).toEqual([
      'Start date',
      'End date',
    ]);
  });

  it('should describe the input as single-line and not required', () => {
    expect(input().getAttribute('aria-multiline')).toBe('false');
    expect(input().getAttribute('aria-required')).toBe('false');
    expect(input().hasAttribute('aria-readonly')).toBe(false);
  });

  it('should announce required and read-only states', () => {
    fixture.componentInstance.required.set(true);
    fixture.componentInstance.readOnly.set(true);
    fixture.detectChanges();

    expect(input().getAttribute('aria-required')).toBe('true');
    expect(input().getAttribute('aria-readonly')).toBe('true');
  });
});
