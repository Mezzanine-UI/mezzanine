import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CalendarLocale } from '@mezzanine-ui/core/calendar';
import CalendarMethodsDayjs from '@mezzanine-ui/core/calendarMethodsDayjs';
import {
  MZN_CALENDAR_CONFIG,
  createCalendarConfig,
} from '@mezzanine-ui/ng/calendar';
import { MznTimeRangePicker } from './time-range-picker.component';

@Component({
  standalone: true,
  imports: [MznTimeRangePicker],
  template: `<div mznTimeRangePicker></div>`,
})
class TestHost {}

describe('MznTimeRangePicker accessibility', () => {
  let fixture: ComponentFixture<TestHost>;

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

  it('should label the suffix icon "Open time picker", as React', () => {
    const icon = fixture.nativeElement.querySelector(
      '.mzn-text-field__suffix [mznIcon]',
    ) as HTMLElement | null;

    expect(icon?.getAttribute('aria-label')).toBe('Open time picker');
  });
});
