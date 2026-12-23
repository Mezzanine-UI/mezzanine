import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Component, signal } from '@angular/core';
import { By } from '@angular/platform-browser';
import {
  CalendarMethods,
  CalendarMode,
  DateType,
} from '@mezzanine-ui/core/calendar';
import {
  MznCalendar,
  type MznCalendarFooterControlProps,
} from './calendar.component';
import { MZN_CALENDAR_CONFIG, createCalendarConfig } from './calendar-config';
import { MznCalendarViewState } from '@mezzanine-ui/ng/_internal';

/** Minimal mock CalendarMethods for testing. */
const mockMethods: CalendarMethods = {
  getNow: () => '2024-06-15T00:00:00.000Z',
  getSecond: () => 0,
  getMinute: () => 0,
  getHour: () => 0,
  getDate: (v: string) => new Date(v).getDate(),
  getWeek: () => 24,
  getWeekYear: () => 2024,
  getWeekDay: (v: string) => new Date(v).getDay(),
  getMonth: (v: string) => new Date(v).getMonth(),
  getYear: (v: string) => new Date(v).getFullYear(),
  getQuarter: (v: string) => Math.ceil((new Date(v).getMonth() + 1) / 3),
  getHalfYear: (v: string) => (new Date(v).getMonth() < 6 ? 1 : 2),
  getWeekDayNames: () => ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
  getMonthShortName: (m: number) =>
    [
      'Jan',
      'Feb',
      'Mar',
      'Apr',
      'May',
      'Jun',
      'Jul',
      'Aug',
      'Sep',
      'Oct',
      'Nov',
      'Dec',
    ][m],
  getMonthShortNames: () => [
    'Jan',
    'Feb',
    'Mar',
    'Apr',
    'May',
    'Jun',
    'Jul',
    'Aug',
    'Sep',
    'Oct',
    'Nov',
    'Dec',
  ],
  getFirstDayOfWeek: () => 0,
  isISOWeekLocale: () => false,
  getWeekends: () => [true, false, false, false, false, false, true],
  addHour: (v: string, d: number) => {
    const dt = new Date(v);
    dt.setHours(dt.getHours() + d);
    return dt.toISOString();
  },
  addMinute: (v: string, d: number) => {
    const dt = new Date(v);
    dt.setMinutes(dt.getMinutes() + d);
    return dt.toISOString();
  },
  addSecond: (v: string, d: number) => {
    const dt = new Date(v);
    dt.setSeconds(dt.getSeconds() + d);
    return dt.toISOString();
  },
  addDay: (v: string, d: number) => {
    const dt = new Date(v);
    dt.setDate(dt.getDate() + d);
    return dt.toISOString();
  },
  addYear: (v: string, d: number) => {
    const dt = new Date(v);
    dt.setFullYear(dt.getFullYear() + d);
    return dt.toISOString();
  },
  addMonth: (v: string, d: number) => {
    const dt = new Date(v);
    dt.setMonth(dt.getMonth() + d);
    return dt.toISOString();
  },
  setMillisecond: (v: string, ms: number) => {
    const dt = new Date(v);
    dt.setMilliseconds(ms);
    return dt.toISOString();
  },
  setSecond: (v: string, s: number) => {
    const dt = new Date(v);
    dt.setSeconds(s);
    return dt.toISOString();
  },
  setMinute: (v: string, m: number) => {
    const dt = new Date(v);
    dt.setMinutes(m);
    return dt.toISOString();
  },
  setHour: (v: string, h: number) => {
    const dt = new Date(v);
    dt.setHours(h);
    return dt.toISOString();
  },
  setYear: (v: string, y: number) => {
    const dt = new Date(v);
    dt.setFullYear(y);
    return dt.toISOString();
  },
  setMonth: (v: string, m: number) => {
    const dt = new Date(v);
    dt.setMonth(m);
    return dt.toISOString();
  },
  setDate: (v: string, d: number) => {
    const dt = new Date(v);
    dt.setDate(d);
    return dt.toISOString();
  },
  startOf: (v: string) => {
    const dt = new Date(v);
    dt.setHours(0, 0, 0, 0);
    return dt.toISOString();
  },
  getCurrentWeekFirstDate: (v: string) => {
    const dt = new Date(v);
    dt.setDate(dt.getDate() - dt.getDay());
    return dt.toISOString();
  },
  getCurrentMonthFirstDate: (v: string) => {
    const dt = new Date(v);
    dt.setDate(1);
    return dt.toISOString();
  },
  getCurrentYearFirstDate: (v: string) => {
    const dt = new Date(v);
    dt.setMonth(0, 1);
    return dt.toISOString();
  },
  getCurrentQuarterFirstDate: (v: string) => {
    const dt = new Date(v);
    dt.setMonth(Math.floor(dt.getMonth() / 3) * 3, 1);
    return dt.toISOString();
  },
  getCurrentHalfYearFirstDate: (v: string) => {
    const dt = new Date(v);
    dt.setMonth(dt.getMonth() < 6 ? 0 : 6, 1);
    return dt.toISOString();
  },
  getCalendarGrid: () => [
    [26, 27, 28, 29, 30, 31, 1],
    [2, 3, 4, 5, 6, 7, 8],
    [9, 10, 11, 12, 13, 14, 15],
    [16, 17, 18, 19, 20, 21, 22],
    [23, 24, 25, 26, 27, 28, 29],
    [30, 1, 2, 3, 4, 5, 6],
  ],
  isValid: (v: string) => !isNaN(new Date(v).getTime()),
  isBefore: (a: string, b: string) => new Date(a) < new Date(b),
  isBetween: (v: string, a: string, b: string) =>
    new Date(v) >= new Date(a) && new Date(v) <= new Date(b),
  isSameDate: (a: string, b: string) =>
    new Date(a).toDateString() === new Date(b).toDateString(),
  isSameWeek: () => false,
  isInMonth: (v: string, m: number) => new Date(v).getMonth() === m,
  isDateIncluded: (d: string, targets: string[]) =>
    targets.some(
      (t) => new Date(d).toDateString() === new Date(t).toDateString(),
    ),
  isWeekIncluded: () => false,
  isMonthIncluded: (d: string, targets: string[]) =>
    targets.some(
      (t) =>
        new Date(d).getMonth() === new Date(t).getMonth() &&
        new Date(d).getFullYear() === new Date(t).getFullYear(),
    ),
  isYearIncluded: (d: string, targets: string[]) =>
    targets.some(
      (t) => new Date(d).getFullYear() === new Date(t).getFullYear(),
    ),
  isQuarterIncluded: () => false,
  isHalfYearIncluded: () => false,
  formatToString: (_l: string, d: string, _f: string) => d.slice(0, 10),
  formatToISOString: (d: string) => d,
  parseFormattedValue: (t: string) => t || undefined,
};

const testConfig = createCalendarConfig(mockMethods);

@Component({
  standalone: true,
  imports: [MznCalendar],
  template: `
    <div
      mznCalendar
      [referenceDate]="refDate()"
      [value]="selected()"
      [mode]="mode()"
      [calendarFooterControlProps]="footerProps()"
      [isMonthDisabled]="isMonthDisabled()"
      [isYearDisabled]="isYearDisabled()"
      (dateChanged)="onDateChanged($event)"
    ></div>
  `,
})
class TestHost {
  readonly footerProps = signal<MznCalendarFooterControlProps | undefined>(
    undefined,
  );
  readonly isMonthDisabled = signal<((date: DateType) => boolean) | undefined>(
    undefined,
  );
  readonly isYearDisabled = signal<((date: DateType) => boolean) | undefined>(
    undefined,
  );
  readonly refDate = signal('2024-06-15T00:00:00.000Z');
  readonly selected = signal<DateType | undefined>(undefined);
  readonly mode = signal<CalendarMode>('day');
  lastEmitted: DateType | undefined;
  onDateChanged(d: DateType): void {
    this.lastEmitted = d;
  }
}

describe('MznCalendar', () => {
  let fixture: ComponentFixture<TestHost>;
  let host: TestHost;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TestHost],
      providers: [{ provide: MZN_CALENDAR_CONFIG, useValue: testConfig }],
    }).compileComponents();

    fixture = TestBed.createComponent(TestHost);
    host = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should render in day mode by default', () => {
    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('[mznCalendar]')).toBeTruthy();
    expect(el.querySelector('[mznCalendarDays]')).toBeTruthy();
  });

  it('should display calendar controls', () => {
    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('[mznCalendarControls]')).toBeTruthy();
  });

  it('should display weekday names', () => {
    const el: HTMLElement = fixture.nativeElement;
    const dayOfWeek = el.querySelector('[mznCalendarDayOfWeek]');
    expect(dayOfWeek).toBeTruthy();
    expect(dayOfWeek?.textContent).toContain('Sun');
    expect(dayOfWeek?.textContent).toContain('Sat');
  });

  describe('aria-pressed (as React)', () => {
    const pressedOf = (selector: string): Array<string | null> =>
      Array.from(
        (fixture.nativeElement as HTMLElement).querySelectorAll<HTMLElement>(
          selector,
        ),
      ).map((button) => button.getAttribute('aria-pressed'));

    it.each<[CalendarMode, string]>([
      ['day', '[mznCalendarDays] button'],
      ['month', '[mznCalendarMonths] button'],
      ['year', '[mznCalendarYears] button'],
    ])(
      'should leave current-%s cells without aria-pressed while nothing is selected',
      (mode, selector) => {
        host.mode.set(mode);
        fixture.detectChanges();

        // React's `value && …` is `undefined` while nothing is selected, so
        // enabled cells of the current period carry no aria-pressed; only
        // disabled / out-of-period cells evaluate to `false`.
        expect(pressedOf(selector).some((value) => value === null)).toBe(true);
        expect(pressedOf(selector).includes('true')).toBe(false);
      },
    );

    it('should mark the selected day pressed and the others not', () => {
      host.selected.set('2024-06-15T00:00:00.000Z');
      fixture.detectChanges();

      const pressed = pressedOf('[mznCalendarDays] button');

      expect(pressed.filter((value) => value === 'true')).toHaveLength(1);
      expect(pressed.includes(null)).toBe(false);
    });
  });

  describe('ARIA parity with React', () => {
    const el = (): HTMLElement => fixture.nativeElement as HTMLElement;

    it('should mark weekday headers as column headers', () => {
      const headers = el().querySelectorAll(
        '[mznCalendarDayOfWeek] [mznCalendarCell]',
      );

      expect(headers.length).toBe(7);
      headers.forEach((header) =>
        expect(header.getAttribute('role')).toBe('columnheader'),
      );
    });

    it('should leave the navigation buttons without aria-disabled while enabled', () => {
      const buttons = el().querySelectorAll('[mznCalendarControls] button');

      expect(buttons.length).toBeGreaterThan(0);
      buttons.forEach((button) =>
        expect(button.hasAttribute('aria-disabled')).toBe(false),
      );
    });

    it('should leave year cells without aria-disabled when no predicate is given', () => {
      host.mode.set('year');
      fixture.detectChanges();

      const cells = el().querySelectorAll('[mznCalendarYears] button');

      expect(cells.length).toBeGreaterThan(0);
      cells.forEach((cell) =>
        expect(cell.hasAttribute('aria-disabled')).toBe(false),
      );
    });

    it('should hide the navigation icons from assistive technology', () => {
      const icons = el().querySelectorAll('[mznCalendarControls] button i');

      expect(icons.length).toBeGreaterThan(0);
      icons.forEach((icon) =>
        expect(icon.getAttribute('aria-hidden')).toBe('true'),
      );
    });

    const labelsOf = (selector: string): Array<string | null> =>
      Array.from(el().querySelectorAll(selector)).map((button) =>
        button.getAttribute('aria-label'),
      );

    it('should label every day cell like React CalendarDays', () => {
      host.selected.set('2024-06-20T00:00:00.000Z');
      fixture.detectChanges();

      const labels = labelsOf('[mznCalendarDays] button');

      expect(labels.length).toBeGreaterThan(28);
      labels.forEach((label) =>
        expect(label).toMatch(/^[A-Z][a-z]+day, [A-Z][a-z]+ \d{1,2}, \d{4}/),
      );
      expect(labels).toContain('Thursday, June 20, 2024, Selected');
      expect(
        labels.some((label) => label?.endsWith(', Outside current month')),
      ).toBe(true);
    });

    it('should label month cells with the full month name and year', () => {
      host.mode.set('month');
      host.isMonthDisabled.set(
        (date: DateType): boolean => new Date(date).getMonth() === 0,
      );
      fixture.detectChanges();

      const labels = labelsOf('[mznCalendarMonths] button');

      expect(labels).toHaveLength(12);
      expect(labels[0]).toBe('January 2024, Not available');
      expect(labels[5]).toBe('June 2024');
    });

    it('should label year cells as "Year N"', () => {
      host.mode.set('year');
      fixture.detectChanges();

      const labels = labelsOf('[mznCalendarYears] button');

      expect(labels.length).toBeGreaterThan(0);
      expect(labels).toContain('Year 2024');
      labels.forEach((label) => expect(label).toMatch(/^Year \d{4}$/));
    });

    it('should treat an empty value as nothing selected', () => {
      host.selected.set([] as unknown as DateType);
      fixture.detectChanges();

      const pressed = Array.from(
        el().querySelectorAll('[mznCalendarDays] button'),
      ).map((button) => button.getAttribute('aria-pressed'));

      expect(pressed.includes(null)).toBe(true);
    });
  });

  it('should render day buttons', () => {
    const el: HTMLElement = fixture.nativeElement;
    const buttons = el.querySelectorAll('[mznCalendarDays] button');
    expect(buttons.length).toBeGreaterThan(28);
  });

  it('should emit dateChanged on day click', () => {
    const el: HTMLElement = fixture.nativeElement;
    const buttons = el.querySelectorAll('[mznCalendarDays] button');
    // Find button with text "15"
    const btn15 = Array.from(buttons).find(
      (b) => b.textContent?.trim() === '15',
    );
    expect(btn15).toBeTruthy();
    (btn15 as HTMLElement)?.click();
    fixture.detectChanges();
    expect(host.lastEmitted).toBeTruthy();
  });

  it('should switch to month mode when month control is clicked', () => {
    const el: HTMLElement = fixture.nativeElement;
    // The month button is projected content inside controls-main, not an arrow button.
    // Find all buttons inside controls, then pick the one with month text (e.g. "Jun").
    const allBtns = el.querySelectorAll('[mznCalendarControls] button');
    const monthBtn = Array.from(allBtns).find(
      (b) => b.textContent?.trim() === 'Jun',
    ) as HTMLButtonElement | undefined;
    expect(monthBtn).toBeTruthy();
    monthBtn?.click();
    fixture.detectChanges();
    // Should now show months grid
    expect(el.querySelector('[mznCalendarMonths]')).toBeTruthy();
  });

  it('should show footer control in day mode', () => {
    const el: HTMLElement = fixture.nativeElement;
    const footer = el.querySelector('[mznCalendarFooterControl]');
    expect(footer).toBeTruthy();
    expect(footer?.textContent).toContain('Today');
  });

  describe('footer control', () => {
    const footerButton = (): HTMLButtonElement =>
      fixture.nativeElement.querySelector(
        '[mznCalendarFooterControl] button',
      ) as HTMLButtonElement;

    const openMonthPanel = (): void => {
      const monthControl = Array.from<HTMLButtonElement>(
        fixture.nativeElement.querySelectorAll('button'),
      ).find((button) => button.textContent?.trim() === 'Jun');

      monthControl?.click();
      fixture.detectChanges();
    };

    it('should apply a string label', () => {
      host.footerProps.set({ children: '現在' });
      host.mode.set('month');
      fixture.detectChanges();

      expect(footerButton().textContent?.trim()).toBe('現在');
    });

    it('should resolve a label map by mode and fall back to the default', () => {
      host.footerProps.set({ children: { day: '今天' } });
      fixture.detectChanges();

      expect(footerButton().textContent?.trim()).toBe('今天');

      host.mode.set('month');
      fixture.detectChanges();

      expect(footerButton().textContent?.trim()).toBe('This month');
    });

    it('should follow the panel the user drilled down to', () => {
      host.footerProps.set({ children: { day: '今天', month: '本月' } });
      fixture.detectChanges();
      openMonthPanel();

      expect(footerButton().textContent?.trim()).toBe('本月');
    });

    it('should forward className and disabled from the bundle', () => {
      host.footerProps.set({ className: 'custom-footer', disabled: true });
      fixture.detectChanges();

      expect(
        fixture.nativeElement.querySelector('.custom-footer'),
      ).toBeTruthy();
      expect(footerButton().hasAttribute('disabled')).toBe(true);
    });

    it('should render the core button classes', () => {
      expect(footerButton().className).toContain('mzn-button--base-ghost');
      expect(footerButton().className).toContain('mzn-button--minor');
    });

    it('should emit the target when it is allowed', () => {
      host.mode.set('month');
      fixture.detectChanges();
      footerButton().click();

      expect(host.lastEmitted).toBeTruthy();
    });

    it('should disable the footer control when the target is disabled', () => {
      host.isMonthDisabled.set(() => true);
      host.mode.set('month');
      fixture.detectChanges();

      expect(footerButton().hasAttribute('disabled')).toBe(true);
      expect(footerButton().className).toContain('mzn-button--disabled');

      footerButton().click();

      expect(host.lastEmitted).toBeUndefined();
    });

    it('should combine the predicates the same way the cells do', () => {
      host.isYearDisabled.set(() => true);
      fixture.detectChanges();

      expect(footerButton().hasAttribute('disabled')).toBe(true);
    });

    it('should not select a value from a drilled-down panel', () => {
      openMonthPanel();
      footerButton().click();
      fixture.detectChanges();

      expect(host.lastEmitted).toBeUndefined();
      expect(
        fixture.nativeElement.querySelector('[mznCalendarDays]'),
      ).toBeTruthy();
    });
  });

  it('should render in month mode', () => {
    host.mode.set('month');
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('[mznCalendarMonths]')).toBeTruthy();
  });

  it('should render in year mode', () => {
    host.mode.set('year');
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('[mznCalendarYears]')).toBeTruthy();
  });

  describe('React-named outputs', () => {
    function calendarInstance(): MznCalendar {
      return fixture.debugElement.query(By.directive(MznCalendar))
        .componentInstance as MznCalendar;
    }

    function clickControl(label: string): void {
      const btn = fixture.nativeElement.querySelector(
        `[aria-label="${label}"]`,
      ) as HTMLButtonElement;
      btn.click();
      fixture.detectChanges();
    }

    it('emits change alongside dateChanged on day click', () => {
      const changes: DateType[] = [];
      calendarInstance().change.subscribe((d) => changes.push(d));
      const btn15 = Array.from(
        (fixture.nativeElement as HTMLElement).querySelectorAll(
          '[mznCalendarDays] button',
        ),
      ).find((b) => b.textContent?.trim() === '15') as HTMLElement;
      btn15.click();
      fixture.detectChanges();
      expect(changes).toEqual([host.lastEmitted]);
    });

    it('emits prev / next / doublePrev / doubleNext with the current mode', () => {
      const calls: string[] = [];
      const cal = calendarInstance();
      cal.prev.subscribe((m) => calls.push(`prev:${m}`));
      cal.next.subscribe((m) => calls.push(`next:${m}`));
      cal.doublePrev.subscribe((m) => calls.push(`doublePrev:${m}`));
      cal.doubleNext.subscribe((m) => calls.push(`doubleNext:${m}`));
      clickControl('Go to previous month');
      clickControl('Go to next month');
      clickControl('Go to previous year');
      clickControl('Go to next year');
      expect(calls).toEqual([
        'prev:day',
        'next:day',
        'doublePrev:day',
        'doubleNext:day',
      ]);
    });

    it('emits monthControlClick and yearControlClick', () => {
      const calls: string[] = [];
      const cal = calendarInstance();
      cal.monthControlClick.subscribe(() => calls.push('month'));
      cal.yearControlClick.subscribe(() => calls.push('year'));
      (
        fixture.nativeElement.querySelector(
          '[aria-label^="Select month"]',
        ) as HTMLButtonElement
      ).click();
      fixture.detectChanges();
      (
        fixture.nativeElement.querySelector(
          '[aria-label^="Select year"]',
        ) as HTMLButtonElement
      ).click();
      fixture.detectChanges();
      expect(calls).toEqual(['month', 'year']);
    });

    it('emits dateHover and cellHover on day hover', () => {
      const cal = calendarInstance();
      const dateHovers: DateType[] = [];
      const cellHovers: DateType[] = [];
      cal.dateHover.subscribe((d) => dateHovers.push(d));
      cal.cellHover.subscribe((d) => cellHovers.push(d));
      const btn = (fixture.nativeElement as HTMLElement).querySelector(
        '[mznCalendarDays] button',
      ) as HTMLElement;
      btn.dispatchEvent(new MouseEvent('mouseenter'));
      expect(dateHovers.length).toBe(1);
      expect(cellHovers).toEqual(dateHovers);
    });

    it('emits monthHover on month board hover', () => {
      host.mode.set('month');
      fixture.detectChanges();
      const hovers: DateType[] = [];
      calendarInstance().monthHover.subscribe((d) => hovers.push(d));
      const btn = (fixture.nativeElement as HTMLElement).querySelector(
        '[mznCalendarMonths] button',
      ) as HTMLElement;
      btn.dispatchEvent(new MouseEvent('mouseenter'));
      expect(hovers.length).toBe(1);
    });
  });
});

@Component({
  standalone: true,
  imports: [MznCalendar],
  providers: [MznCalendarViewState],
  template: `
    @if (open()) {
      <div mznCalendar [referenceDate]="refDate()"></div>
    }
  `,
})
class ProvidedViewStateHost {
  readonly open = signal(true);
  readonly refDate = signal('2024-06-15T00:00:00.000Z');
}

@Component({
  standalone: true,
  imports: [MznCalendar],
  template: `
    @if (open()) {
      <div mznCalendar [referenceDate]="refDate()"></div>
    }
  `,
})
class OwnViewStateHost {
  readonly open = signal(true);
  readonly refDate = signal('2024-06-15T00:00:00.000Z');
}

describe('MznCalendar view state', () => {
  function setup<T extends ProvidedViewStateHost | OwnViewStateHost>(
    hostType: new () => T,
  ): {
    readonly click: (label: string) => void;
    readonly fixture: ComponentFixture<T>;
    readonly monthLabel: () => string | undefined;
    readonly reopen: () => void;
  } {
    TestBed.configureTestingModule({
      imports: [hostType],
      providers: [{ provide: MZN_CALENDAR_CONFIG, useValue: testConfig }],
    });

    const fixture = TestBed.createComponent(hostType);
    const el: HTMLElement = fixture.nativeElement;

    fixture.detectChanges();

    return {
      click: (label): void => {
        el.querySelector<HTMLElement>(`[aria-label^="${label}"]`)?.click();
        fixture.detectChanges();
      },
      fixture,
      monthLabel: (): string | undefined =>
        el.querySelector('[aria-label^="Select month"]')?.textContent?.trim(),
      reopen: (): void => {
        fixture.componentInstance.open.set(false);
        fixture.detectChanges();
        expect(el.querySelector('[mznCalendar]')).toBeNull();
        fixture.componentInstance.open.set(true);
        fixture.detectChanges();
      },
    };
  }

  describe('with a state provided by an ancestor', () => {
    it('keeps the month the user turned to when it is created again', () => {
      const { click, monthLabel, reopen } = setup(ProvidedViewStateHost);

      click('Go to next month');
      expect(monthLabel()).toBe('Jul');

      reopen();

      expect(monthLabel()).toBe('Jul');
    });

    it('keeps the drilled-down view when it is created again', () => {
      const { click, fixture, reopen } = setup(ProvidedViewStateHost);
      const el: HTMLElement = fixture.nativeElement;

      click('Select year');
      expect(el.querySelector('[mznCalendarYears]')).toBeTruthy();

      reopen();

      expect(el.querySelector('[mznCalendarYears]')).toBeTruthy();
    });

    it('turns to a reference date that changed while it was gone', () => {
      const { click, fixture, monthLabel } = setup(ProvidedViewStateHost);
      const host = fixture.componentInstance;

      click('Go to next month');
      host.open.set(false);
      fixture.detectChanges();
      host.refDate.set('2024-03-10T00:00:00.000Z');
      host.open.set(true);
      fixture.detectChanges();

      expect(monthLabel()).toBe('Mar');
    });

    it('turns to a reference date that changes while it is shown', () => {
      const { click, fixture, monthLabel } = setup(ProvidedViewStateHost);

      click('Go to next month');
      fixture.componentInstance.refDate.set('2024-03-10T00:00:00.000Z');
      fixture.detectChanges();

      expect(monthLabel()).toBe('Mar');
    });
  });

  describe('without a provided state', () => {
    it('starts from the reference date when it is created again', () => {
      const { click, monthLabel, reopen } = setup(OwnViewStateHost);

      click('Go to next month');
      expect(monthLabel()).toBe('Jul');

      reopen();

      expect(monthLabel()).toBe('Jun');
    });
  });
});
