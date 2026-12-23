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
    root().querySelector<HTMLElement>('[class*="tags-wrapper"]')?.click();
    fixture.detectChanges();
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

@Component({
  standalone: true,
  imports: [MznMultipleDatePicker],
  template: `<div
    mznMultipleDatePicker
    [disabled]="disabled"
    [value]="dates"
  ></div>`,
})
class MeasureHost {
  dates = ['2025-01-01', '2025-01-05', '2025-01-10'];
  disabled = false;
}

// React's useSelectTriggerTags measures the tags in a hidden container:
// `div.mzn-select-trigger__tags[aria-hidden]` with one
// `span.mzn-select-trigger__fake-tag` per value (each tag always disabled) and
// a `span.mzn-select-trigger__fake-ellipsis` around a count-99 overflow
// counter tag.
describe('MznMultipleDatePicker measurement container', () => {
  let fixture: ComponentFixture<MeasureHost>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MeasureHost],
      providers: [
        {
          provide: MZN_CALENDAR_CONFIG,
          useValue: createCalendarConfig(CalendarMethodsDayjs, {
            locale: CalendarLocale.ZH_TW,
          }),
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(MeasureHost);
    fixture.detectChanges();
  });

  afterEach(() => {
    fixture.destroy();
  });

  const fakeContainer = (): HTMLElement =>
    fixture.nativeElement.querySelector('[aria-hidden="true"]');

  it('should render the measurement container with the select tags class', () => {
    expect(fakeContainer().classList).toContain('mzn-select-trigger__tags');
  });

  it('should wrap each fake tag in a fake-tag span', () => {
    const wrappers = fakeContainer().querySelectorAll(
      ':scope > .mzn-select-trigger__fake-tag',
    );

    expect(wrappers.length).toBe(3);
    wrappers.forEach((wrapper) => {
      expect(wrapper.querySelector('.mzn-tag')).not.toBeNull();
    });
  });

  it('should render every fake tag disabled, even when the picker is enabled', () => {
    const tags = fakeContainer().querySelectorAll(
      '.mzn-select-trigger__fake-tag .mzn-tag',
    );

    expect(tags.length).toBe(3);
    tags.forEach((tag) => {
      expect(tag.classList).toContain('mzn-tag--disabled');
    });
  });

  it('should end with a fake-ellipsis span holding a count-99 counter tag', () => {
    const last = fakeContainer().lastElementChild as HTMLElement;

    expect(last.classList).toContain('mzn-select-trigger__fake-ellipsis');
    expect(last.textContent?.trim()).toBe('99');
  });
});
