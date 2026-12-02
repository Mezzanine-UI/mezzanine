import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { CalendarLocale } from '@mezzanine-ui/core/calendar';
import CalendarMethodsDayjs from '@mezzanine-ui/core/calendarMethodsDayjs';
import {
  MZN_CALENDAR_CONFIG,
  createCalendarConfig,
} from '@mezzanine-ui/ng/calendar';
import { MznPopper } from '@mezzanine-ui/ng/popper';
import { MznMultipleDatePicker } from './multiple-date-picker.component';

@Component({
  standalone: true,
  imports: [FormsModule, MznMultipleDatePicker],
  template: `<div mznMultipleDatePicker [fullWidth]="fullWidth"></div>`,
})
class TestHost {
  fullWidth = false;
}

// React renders the picker as one root: its TextField carries the host,
// trigger and text-field classes. The Angular trigger host must not add a
// second, styled level around it.
describe('MznMultipleDatePicker structure', () => {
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

  const root = (): HTMLElement =>
    fixture.nativeElement.querySelector('.mzn-multiple-date-picker');

  it('should label the suffix icon "Open calendar", as React', () => {
    const icon = fixture.nativeElement.querySelector(
      '.mzn-text-field__suffix i[mznIcon], .mzn-text-field__suffix [mznIcon]',
    ) as HTMLElement | null;

    expect(icon?.getAttribute('aria-label')).toBe('Open calendar');
  });

  it('should render host, trigger and text-field classes on one element', () => {
    expect(root().classList).toContain('mzn-multiple-date-picker-trigger');
    expect(root().classList).toContain('mzn-text-field');
    expect(root().style.width).toBe('');
  });

  it('should keep the trigger host out of layout', () => {
    const triggerHost = fixture.nativeElement.querySelector(
      '[mznMultipleDatePickerTrigger]',
    ) as HTMLElement;

    expect(triggerHost.style.display).toBe('contents');
    expect(triggerHost.classList.length).toBe(0);
  });

  it('should apply the full-width modifier to the root', () => {
    fixture.componentInstance.fullWidth = true;
    fixture.changeDetectorRef.markForCheck();
    fixture.detectChanges();

    expect(root().classList).toContain('mzn-multiple-date-picker--full-width');
  });

  it('should anchor the calendar popper to the rendered field', () => {
    // The anchor resolves from a view query after the first pass.
    fixture.detectChanges();

    const popper = fixture.debugElement
      .query(By.directive(MznPopper))
      .injector.get(MznPopper);
    const anchor = popper.anchor();
    const anchorEl =
      anchor && 'nativeElement' in anchor ? anchor.nativeElement : anchor;

    expect(anchorEl === root()).toBe(true);
  });
});
