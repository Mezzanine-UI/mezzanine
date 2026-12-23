import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CalendarLocale, CalendarMode } from '@mezzanine-ui/core/calendar';
import CalendarMethodsDayjs from '@mezzanine-ui/core/calendarMethodsDayjs';
import { MznCalendarViewState } from '@mezzanine-ui/ng/_internal';
import { MZN_CALENDAR_CONFIG, createCalendarConfig } from './calendar-config';
import { MznRangeCalendar } from './range-calendar.component';

@Component({
  standalone: true,
  imports: [MznRangeCalendar],
  template: `<div
    mznRangeCalendar
    [mode]="mode"
    referenceDate="2025-01-15"
  ></div>`,
})
class TestHostComponent {
  mode: CalendarMode = 'day';
}

// React's RangeCalendar gives the first calendar no next / double-next
// handlers and the second no prev / double-prev handlers, so CalendarControls
// renders a placeholder on the inner sides instead of disabled buttons.
describe('MznRangeCalendar inner-side controls', () => {
  let fixture: ComponentFixture<TestHostComponent>;

  async function setup(mode: CalendarMode): Promise<void> {
    await TestBed.configureTestingModule({
      imports: [TestHostComponent],
      providers: [
        {
          provide: MZN_CALENDAR_CONFIG,
          useValue: createCalendarConfig(CalendarMethodsDayjs, {
            locale: CalendarLocale.EN_US,
          }),
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(TestHostComponent);
    fixture.componentInstance.mode = mode;
    fixture.autoDetectChanges();
    await fixture.whenStable();
  }

  afterEach(() => {
    fixture.destroy();
  });

  /** The [start, end] control action areas of the n-th calendar. */
  const actionAreas = (calendarIndex: number): HTMLElement[] => {
    const calendar = fixture.nativeElement.querySelectorAll('[mznCalendar]')[
      calendarIndex
    ] as HTMLElement;

    return Array.from(
      calendar.querySelectorAll<HTMLElement>('.mzn-calendar-controls__actions'),
    );
  };

  const labels = (area: HTMLElement): string[] =>
    Array.from(area.querySelectorAll('button')).map(
      (button) => button.getAttribute('aria-label') ?? '',
    );

  const hasPlaceholder = (area: HTMLElement): boolean =>
    Array.from(area.children).some(
      (child) =>
        child.tagName === 'DIV' &&
        (child as HTMLElement).style.pointerEvents === 'none',
    );

  it('should render placeholders instead of the inner-side buttons in day mode', async () => {
    await setup('day');

    const [firstStart, firstEnd] = actionAreas(0);
    const [secondStart, secondEnd] = actionAreas(1);

    expect(labels(firstStart)).toEqual([
      'Go to previous year',
      'Go to previous month',
    ]);
    expect(labels(firstEnd)).toEqual([]);
    expect(hasPlaceholder(firstEnd)).toBe(true);

    expect(labels(secondStart)).toEqual([]);
    expect(hasPlaceholder(secondStart)).toBe(true);
    expect(labels(secondEnd)).toEqual(['Go to next month', 'Go to next year']);
  });

  it('should render placeholders instead of the inner-side buttons in month mode', async () => {
    await setup('month');

    const [, firstEnd] = actionAreas(0);
    const [secondStart] = actionAreas(1);

    expect(labels(firstEnd)).toEqual([]);
    expect(hasPlaceholder(firstEnd)).toBe(true);
    expect(labels(secondStart)).toEqual([]);
    expect(hasPlaceholder(secondStart)).toBe(true);
  });
});

@Component({
  standalone: true,
  imports: [MznRangeCalendar],
  providers: [MznCalendarViewState],
  template: `<div mznRangeCalendar referenceDate="2025-01-15"></div>`,
})
class ProvidedViewStateHostComponent {}

describe('MznRangeCalendar under a provided single-calendar view state', () => {
  it('keeps its two calendars on their own months', async () => {
    await TestBed.configureTestingModule({
      imports: [ProvidedViewStateHostComponent],
      providers: [
        {
          provide: MZN_CALENDAR_CONFIG,
          useValue: createCalendarConfig(CalendarMethodsDayjs, {
            locale: CalendarLocale.EN_US,
          }),
        },
      ],
    }).compileComponents();

    const fixture = TestBed.createComponent(ProvidedViewStateHostComponent);

    fixture.autoDetectChanges();
    await fixture.whenStable();

    const months = Array.from(
      (fixture.nativeElement as HTMLElement).querySelectorAll(
        '[aria-label^="Select month"]',
      ),
    ).map((button) => button.textContent?.trim());

    expect(months).toEqual(['Jan', 'Feb']);

    fixture.destroy();
  });
});
