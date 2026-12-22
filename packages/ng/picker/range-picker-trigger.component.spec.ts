import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import CalendarMethodsMoment from '@mezzanine-ui/core/calendarMethodsMoment';
import {
  MZN_CALENDAR_CONFIG,
  createCalendarConfig,
} from '@mezzanine-ui/ng/calendar';
import { MznRangePickerTrigger } from './range-picker-trigger.component';

@Component({
  standalone: true,
  imports: [MznRangePickerTrigger],
  template: `
    <div
      mznRangePickerTrigger
      format="YYYY-MM-DD"
      [clearable]="clearable()"
      [readOnly]="readOnly()"
      (iconClick)="iconClicks.set(iconClicks() + 1)"
    ></div>
  `,
})
class SuffixHostComponent {
  readonly clearable = signal(true);
  readonly iconClicks = signal(0);
  readonly readOnly = signal(false);
}

@Component({
  standalone: true,
  imports: [MznRangePickerTrigger],
  template: `
    <div mznRangePickerTrigger format="HH:mm:ss" [clearable]="clearable()">
      <i suffix data-testid="suffix-icon"></i>
    </div>
  `,
})
class ProjectedSuffixHostComponent {
  readonly clearable = signal(true);
}

/** The default calendar icon; the clear button carries an icon of its own. */
const FALLBACK_ICON = '.mzn-icon:not(.mzn-clear-actions__icon)';

const calendarProviders = [
  {
    provide: MZN_CALENDAR_CONFIG,
    useValue: createCalendarConfig(CalendarMethodsMoment),
  },
];

// Mirrors React's RangePickerTrigger → TextField, which every range picker
// calls with `hideSuffixWhenClearable={clearable}` and
// `clearable={!readOnly && clearable}`.
describe('MznRangePickerTrigger suffix', () => {
  let fixture: ComponentFixture<SuffixHostComponent>;

  function suffix(): HTMLElement {
    return fixture.nativeElement.querySelector(
      '.mzn-text-field__suffix',
    ) as HTMLElement;
  }

  /** The default calendar icon, rendered when no `[suffix]` is projected. */
  function suffixIcon(): HTMLElement {
    return suffix().querySelector(FALLBACK_ICON) as HTMLElement;
  }

  function clearButton(): HTMLElement | null {
    return suffix().querySelector('.mzn-text-field__clear-icon');
  }

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [SuffixHostComponent],
      providers: calendarProviders,
    });

    fixture = TestBed.createComponent(SuffixHostComponent);
    fixture.detectChanges();
  });

  it('should overlay the clear button on the wrapped suffix while clearable', () => {
    expect(suffix().classList).toContain('mzn-text-field__suffix--overlay');
    expect(suffixIcon().parentElement?.classList).toContain(
      'mzn-text-field__suffix-content',
    );
    expect(clearButton()).not.toBeNull();
  });

  it('should keep the suffix overlay but drop the clear button when read-only', () => {
    fixture.componentInstance.readOnly.set(true);
    fixture.detectChanges();

    expect(suffix().classList).toContain('mzn-text-field__suffix--overlay');
    expect(suffixIcon().parentElement?.classList).toContain(
      'mzn-text-field__suffix-content',
    );
    expect(clearButton()).toBeNull();
  });

  it('should render the suffix unwrapped and without overlay when not clearable', () => {
    fixture.componentInstance.clearable.set(false);
    fixture.detectChanges();

    expect(suffix().classList).not.toContain('mzn-text-field__suffix--overlay');
    expect(suffixIcon().parentElement).toBe(suffix());
    expect(
      suffix().querySelector('.mzn-text-field__suffix-content'),
    ).toBeNull();
    expect(clearButton()).toBeNull();
  });

  it('should keep the fallback icon clickable after it is re-created', () => {
    fixture.componentInstance.clearable.set(false);
    fixture.detectChanges();
    suffixIcon().click();

    fixture.componentInstance.clearable.set(true);
    fixture.detectChanges();
    suffixIcon().click();

    expect(suffix().querySelectorAll(FALLBACK_ICON).length).toBe(1);
    expect(suffixIcon().parentElement?.classList).toContain(
      'mzn-text-field__suffix-content',
    );
    expect(fixture.componentInstance.iconClicks()).toBe(2);
  });
});

// TimeRangePicker projects its own clock icon instead of the fallback.
describe('MznRangePickerTrigger projected suffix', () => {
  let fixture: ComponentFixture<ProjectedSuffixHostComponent>;

  function suffix(): HTMLElement {
    return fixture.nativeElement.querySelector(
      '.mzn-text-field__suffix',
    ) as HTMLElement;
  }

  function projectedIcon(): HTMLElement {
    return fixture.nativeElement.querySelector(
      '[data-testid="suffix-icon"]',
    ) as HTMLElement;
  }

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [ProjectedSuffixHostComponent],
      providers: calendarProviders,
    });

    fixture = TestBed.createComponent(ProjectedSuffixHostComponent);
    fixture.detectChanges();
  });

  it('should replace the fallback icon and follow clearable', () => {
    expect(suffix().querySelector(FALLBACK_ICON)).toBeNull();
    expect(projectedIcon().parentElement?.classList).toContain(
      'mzn-text-field__suffix-content',
    );

    fixture.componentInstance.clearable.set(false);
    fixture.detectChanges();

    expect(projectedIcon().parentElement).toBe(suffix());

    fixture.componentInstance.clearable.set(true);
    fixture.detectChanges();

    expect(projectedIcon().parentElement?.classList).toContain(
      'mzn-text-field__suffix-content',
    );
  });
});
