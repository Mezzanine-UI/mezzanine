import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { DateType } from '@mezzanine-ui/core/calendar';
import CalendarMethodsDayjs from '@mezzanine-ui/core/calendarMethodsDayjs';
import {
  MZN_CALENDAR_CONFIG,
  MznCalendar,
  createCalendarConfig,
} from '@mezzanine-ui/ng/calendar';
import type { MznCalendarFooterActionsProps } from '@mezzanine-ui/ng/_internal';
import { MznPopper } from '@mezzanine-ui/ng/popper';
import {
  MznMultipleDatePicker,
  type MznMultipleDatePickerCalendarProps,
  type MznMultipleDatePickerPopperProps,
} from './multiple-date-picker.component';
import { MznMultipleDatePickerTrigger } from './multiple-date-picker-trigger.component';

// Smoke spec — MultipleDatePicker is a CVA wrapper. Detailed behavior is
// covered through Storybook stories and shared date-fns utils.
describe('MultipleDatePicker', () => {
  it('should export MznMultipleDatePicker', () => {
    expect(MznMultipleDatePicker).toBeDefined();
  });

  it('should export MznMultipleDatePickerTrigger', () => {
    expect(MznMultipleDatePickerTrigger).toBeDefined();
  });
});

@Component({
  standalone: true,
  imports: [MznMultipleDatePicker],
  template: `
    <div
      mznMultipleDatePicker
      [actions]="actions()"
      [calendarProps]="calendarProps"
      [disableOnNext]="true"
      [disabledYearSwitch]="true"
      [displayMonthLocale]="'en-US'"
      [popperProps]="popperProps"
      [referenceDate]="'2024-06-15'"
      (calendarToggle)="toggles.push($event)"
      (datesChanged)="committed.push($event)"
    ></div>
  `,
})
class ReactParityHost {
  readonly actions = signal<MznCalendarFooterActionsProps | undefined>(
    undefined,
  );
  readonly calendarProps: MznMultipleDatePickerCalendarProps = {
    calendarDaysProps: { className: 'custom-days' },
    className: 'custom-calendar',
  };
  readonly committed: ReadonlyArray<DateType>[] = [];
  readonly popperProps: MznMultipleDatePickerPopperProps = {
    placement: 'top-start',
  };
  readonly toggles: boolean[] = [];
}

describe('MznMultipleDatePicker React-parity inputs and outputs', () => {
  let fixture: ComponentFixture<ReactParityHost>;
  let host: ReactParityHost;

  const footerButtons = (): HTMLButtonElement[] =>
    Array.from(
      document.querySelectorAll<HTMLButtonElement>(
        '[mznCalendarFooterActions] button',
      ),
    );

  const open = (): void => {
    (
      fixture.nativeElement.querySelector(
        '.mzn-multiple-date-picker-trigger__tags-wrapper, [class*="tags-wrapper"]',
      ) as HTMLElement
    ).click();
    fixture.detectChanges();
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ReactParityHost],
      providers: [
        {
          provide: MZN_CALENDAR_CONFIG,
          useValue: createCalendarConfig(CalendarMethodsDayjs),
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ReactParityHost);
    host = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    fixture.destroy();
  });

  it('renders no calendar popper while closed, as React', () => {
    const el: HTMLElement = fixture.nativeElement;

    expect(el.querySelector('[mznPopper]')).toBeNull();
    expect(el.querySelector('[mznCalendar]')).toBeNull();
  });

  describe('calendar view after closing and reopening, as React', () => {
    const click = (label: string): void => {
      (fixture.nativeElement as HTMLElement)
        .querySelector<HTMLElement>(`[aria-label^="${label}"]`)
        ?.click();
      fixture.detectChanges();
    };

    const monthLabel = (): string | undefined =>
      (fixture.nativeElement as HTMLElement)
        .querySelector('[aria-label^="Select month"]')
        ?.textContent?.trim();

    const cancel = (): void => {
      footerButtons()[0].click();
      fixture.detectChanges();
    };

    /** The closed panel is only removed once it has faded out. */
    const waitForPanelExit = async (): Promise<void> => {
      await new Promise((resolve) => setTimeout(resolve, 400));
      fixture.detectChanges();
    };

    it('stays on the month the user turned to', async () => {
      open();

      const initial = monthLabel();

      click('Go to previous month');

      const turned = monthLabel();

      expect(turned).toBeTruthy();
      expect(turned).not.toBe(initial);

      cancel();
      await waitForPanelExit();
      expect(monthLabel()).toBeUndefined();
      open();

      expect(monthLabel()).toBe(turned);
    });

    it('stays on the view the user drilled down to', async () => {
      const el: HTMLElement = fixture.nativeElement;

      open();
      click('Select month');
      expect(el.querySelector('[mznCalendarMonths]')).toBeTruthy();

      cancel();
      await waitForPanelExit();
      expect(el.querySelector('[mznCalendarMonths]')).toBeNull();
      open();

      expect(el.querySelector('[mznCalendarMonths]')).toBeTruthy();
    });
  });

  it('forwards the flat calendar inputs and the bundles', () => {
    open();

    const calendarDe = fixture.debugElement.query(By.directive(MznCalendar));
    const calendar = calendarDe.componentInstance as MznCalendar;
    expect(calendar.disableOnNext()).toBe(true);
    expect(calendar.disableOnPrev()).toBe(false);
    expect(calendar.disabledYearSwitch()).toBe(true);
    expect(calendar.disabledMonthSwitch()).toBe(false);
    expect(calendar.displayMonthLocale()).toBe('en-US');
    expect(calendar.calendarDaysProps()).toBe(
      host.calendarProps.calendarDaysProps,
    );
    expect((calendarDe.nativeElement as HTMLElement).classList).toContain(
      'custom-calendar',
    );

    const popper = fixture.debugElement.query(By.directive(MznPopper))
      .componentInstance as MznPopper;
    expect(popper.placement()).toBe('top-start');
    expect(popper.offsetOptions()).toEqual({ mainAxis: 4 });
  });

  it('emits calendarToggle when the calendar opens and closes', () => {
    open();
    expect(host.toggles).toEqual([true]);

    footerButtons()[0].click();
    fixture.detectChanges();
    expect(host.toggles).toEqual([true, false]);
  });

  it('applies actions labels, disabled state and replacing handlers', () => {
    const onConfirm = jest.fn();
    host.actions.set({
      primaryButtonProps: {
        children: 'Apply',
        disabled: false,
        onClick: onConfirm,
      },
      secondaryButtonProps: { children: 'Back' },
    });
    fixture.detectChanges();
    open();

    const [cancel, confirm] = footerButtons();
    expect(cancel.textContent?.trim()).toBe('Back');
    expect(confirm.textContent?.trim()).toBe('Apply');
    expect(confirm.disabled).toBe(false);

    confirm.click();
    fixture.detectChanges();
    expect(onConfirm).toHaveBeenCalledTimes(1);
    // The custom handler replaces the built-in confirm.
    expect(host.committed).toEqual([]);
  });
});
