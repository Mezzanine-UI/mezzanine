import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideAnimations } from '@angular/platform-browser/animations';
import { CalendarLocale } from '@mezzanine-ui/core/calendar';
import CalendarMethodsDayjs from '@mezzanine-ui/core/calendarMethodsDayjs';
import {
  MZN_CALENDAR_CONFIG,
  createCalendarConfig,
} from '@mezzanine-ui/ng/calendar';
import { MznMultipleDatePicker } from './multiple-date-picker.component';

@Component({
  standalone: true,
  imports: [MznMultipleDatePicker],
  template: `<div mznMultipleDatePicker [value]="dates"></div>`,
})
class TestHost {
  dates = ['2025-01-01', '2025-01-05', '2025-01-10', '2025-01-15'];
}

/** ClickAwayService registers its document listeners on the next frame. */
const nextFrame = (): Promise<void> =>
  new Promise((resolve) => requestAnimationFrame(() => resolve()));

const portalContainer = (): HTMLElement | null =>
  document.getElementById('mzn-portal-container');

// The overflow tooltip renders into the portal container, outside the
// picker's host, as in React. Interacting with it must behave as React's
// MultipleDatePicker does: the counter tag does not open the calendar, and a
// click in the tooltip neither closes the calendar nor reverts its pending
// value.
describe('MznMultipleDatePicker overflow tooltip', () => {
  let fixture: ComponentFixture<TestHost>;
  let resizeCallbacks: ResizeObserverCallback[];
  const originalResizeObserver = globalThis.ResizeObserver;
  const clientWidth = Object.getOwnPropertyDescriptor(
    HTMLElement.prototype,
    'clientWidth',
  );
  const getBoundingClientRect = HTMLElement.prototype.getBoundingClientRect;

  beforeEach(async () => {
    resizeCallbacks = [];
    globalThis.ResizeObserver = class {
      constructor(callback: ResizeObserverCallback) {
        resizeCallbacks.push(callback);
      }

      observe(): void {}

      unobserve(): void {}

      disconnect(): void {}
    } as unknown as typeof ResizeObserver;

    // jsdom has no layout: give every tag 60px in a 100px field, so one tag
    // fits and the rest overflow into the counter tag.
    Object.defineProperty(HTMLElement.prototype, 'clientWidth', {
      configurable: true,
      get: () => 100,
    });
    HTMLElement.prototype.getBoundingClientRect = function () {
      return {
        width: 60,
        height: 20,
        top: 0,
        left: 0,
        right: 60,
        bottom: 20,
        x: 0,
        y: 0,
        toJSON: () => ({}),
      } as DOMRect;
    };

    await TestBed.configureTestingModule({
      imports: [TestHost],
      providers: [
        provideAnimations(),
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
    resizeCallbacks.forEach((callback) => callback([], {} as ResizeObserver));
    fixture.detectChanges();
  });

  afterEach(() => {
    fixture.destroy();
    globalThis.ResizeObserver = originalResizeObserver;
    if (clientWidth) {
      Object.defineProperty(HTMLElement.prototype, 'clientWidth', clientWidth);
    }
    HTMLElement.prototype.getBoundingClientRect = getBoundingClientRect;
    document.getElementById('mzn-portal-container')?.remove();
    document.getElementById('mzn-alert-container')?.remove();
  });

  const picker = (): MznMultipleDatePicker =>
    fixture.debugElement
      .query(By.directive(MznMultipleDatePicker))
      .injector.get(MznMultipleDatePicker);

  /** The visible counter tag's trigger button (not the hidden measurer's). */
  const counterButton = (): HTMLButtonElement =>
    fixture.nativeElement.querySelector(
      '[mznTagGroup] [mznOverflowCounterTag] button',
    );

  const openTooltip = (): HTMLElement => {
    counterButton().click();
    fixture.detectChanges();

    const tooltips = Array.from(
      portalContainer()?.querySelectorAll<HTMLElement>(
        '.mzn-overflow-tooltip',
      ) ?? [],
    );

    return tooltips.find((el) => el.style.display !== 'none')!;
  };

  const dismissFirstTagIn = (tooltip: HTMLElement): void => {
    (tooltip.querySelector('button') as HTMLButtonElement).click();
    fixture.detectChanges();
  };

  const openCalendar = (): void => {
    (
      fixture.nativeElement.querySelector(
        '.mzn-text-field__suffix [mznIcon]',
      ) as HTMLElement
    ).click();
    fixture.detectChanges();
  };

  it('renders the overflowing tags in a portalled tooltip', () => {
    const tooltip = openTooltip();

    expect(tooltip).toBeTruthy();
    expect(tooltip.querySelectorAll('[mznTag]').length).toBe(3);
  });

  it('does not open the calendar when the counter tag is clicked', () => {
    openTooltip();

    expect(picker().isOpen()).toBe(false);
  });

  it('keeps the calendar open and the removal when a tag in the tooltip is dismissed', async () => {
    openCalendar();
    expect(picker().isOpen()).toBe(true);

    const tooltip = openTooltip();
    await nextFrame();

    dismissFirstTagIn(tooltip);

    expect(picker().isOpen()).toBe(true);
    expect(picker().pendingValue()).toEqual([
      '2025-01-01',
      '2025-01-10',
      '2025-01-15',
    ]);
  });

  it('opens a closed calendar and keeps the removal when a tag in the tooltip is dismissed', async () => {
    const tooltip = openTooltip();
    await nextFrame();

    dismissFirstTagIn(tooltip);

    expect(picker().isOpen()).toBe(true);
    expect(picker().pendingValue()).toEqual([
      '2025-01-01',
      '2025-01-10',
      '2025-01-15',
    ]);
  });

  it('still reverts and closes on a click outside the picker and the tooltip', async () => {
    openCalendar();
    const tooltip = openTooltip();
    await nextFrame();

    dismissFirstTagIn(tooltip);
    document.body.click();
    fixture.detectChanges();

    expect(picker().isOpen()).toBe(false);
    expect(picker().pendingValue().length).toBe(4);
  });
});
