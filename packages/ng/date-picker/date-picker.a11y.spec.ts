import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { CalendarLocale } from '@mezzanine-ui/core/calendar';
import CalendarMethodsDayjs from '@mezzanine-ui/core/calendarMethodsDayjs';
import {
  MZN_CALENDAR_CONFIG,
  createCalendarConfig,
} from '@mezzanine-ui/ng/calendar';
import { MznDatePicker } from './date-picker.component';

@Component({
  standalone: true,
  imports: [FormsModule, MznDatePicker],
  template: `
    <div mznDatePicker [readOnly]="readOnly()" [required]="required()"></div>
  `,
})
class TestHost {
  readonly readOnly = signal<boolean | undefined>(undefined);
  readonly required = signal(false);
}

// Mirrors React's PickerTrigger: the text-field frame is `role="presentation"`
// and the input announces itself as single-line, with its required and
// read-only state.
describe('MznDatePicker trigger accessibility', () => {
  let fixture: ComponentFixture<TestHost>;

  const input = (): HTMLInputElement =>
    fixture.nativeElement.querySelector('input');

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

  it('should label the suffix icon "Open calendar", as React', () => {
    const icon = fixture.nativeElement.querySelector(
      '.mzn-text-field__suffix i[mznIcon], .mzn-text-field__suffix [mznIcon]',
    ) as HTMLElement | null;

    expect(icon?.getAttribute('aria-label')).toBe('Open calendar');
  });

  it('should mark the trigger frame as presentation', () => {
    const frame = fixture.nativeElement.querySelector('.mzn-picker');

    expect(frame.getAttribute('role')).toBe('presentation');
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
