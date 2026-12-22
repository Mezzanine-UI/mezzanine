import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import CalendarMethodsMoment from '@mezzanine-ui/core/calendarMethodsMoment';
import {
  MZN_CALENDAR_CONFIG,
  createCalendarConfig,
} from '@mezzanine-ui/ng/calendar';
import { MznPickerTrigger } from './picker-trigger.component';

@Component({
  standalone: true,
  imports: [MznPickerTrigger],
  template: `
    <div
      mznPickerTrigger
      format="YYYY-MM-DD"
      [clearable]="clearable()"
      [disabled]="disabled()"
      [readOnly]="readOnly()"
    >
      <i suffix data-testid="suffix-icon"></i>
    </div>
  `,
})
class SuffixHostComponent {
  readonly clearable = signal(true);
  readonly disabled = signal(false);
  readonly readOnly = signal(false);
}

// Mirrors React's PickerTrigger → TextField, which every picker calls with
// `hideSuffixWhenClearable={clearable}` and `clearable={!readOnly && clearable}`.
describe('MznPickerTrigger suffix', () => {
  let fixture: ComponentFixture<SuffixHostComponent>;

  function suffix(): HTMLElement {
    return fixture.nativeElement.querySelector(
      '.mzn-text-field__suffix',
    ) as HTMLElement;
  }

  function suffixIcon(): HTMLElement {
    return fixture.nativeElement.querySelector(
      '[data-testid="suffix-icon"]',
    ) as HTMLElement;
  }

  function clearButton(): HTMLElement | null {
    return suffix().querySelector('.mzn-text-field__clear-icon');
  }

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [SuffixHostComponent],
      providers: [
        {
          provide: MZN_CALENDAR_CONFIG,
          useValue: createCalendarConfig(CalendarMethodsMoment),
        },
      ],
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

  it('should stay unwrapped when read-only and not clearable', () => {
    fixture.componentInstance.clearable.set(false);
    fixture.componentInstance.readOnly.set(true);
    fixture.detectChanges();

    expect(suffix().classList).not.toContain('mzn-text-field__suffix--overlay');
    expect(suffixIcon().parentElement).toBe(suffix());
    expect(clearButton()).toBeNull();
  });

  it('should keep the overlay and the clear button while disabled', () => {
    fixture.componentInstance.disabled.set(true);
    fixture.detectChanges();

    expect(suffix().classList).toContain('mzn-text-field__suffix--overlay');
    expect(clearButton()).not.toBeNull();
  });

  it('should re-project the suffix when clearable is switched back on', () => {
    fixture.componentInstance.clearable.set(false);
    fixture.detectChanges();
    fixture.componentInstance.clearable.set(true);
    fixture.detectChanges();

    expect(suffixIcon().parentElement?.classList).toContain(
      'mzn-text-field__suffix-content',
    );
    expect(clearButton()).not.toBeNull();
  });
});
