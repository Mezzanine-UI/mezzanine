import { Component, reflectComponentType, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import CalendarMethodsMoment from '@mezzanine-ui/core/calendarMethodsMoment';
import {
  MZN_CALENDAR_CONFIG,
  createCalendarConfig,
} from '@mezzanine-ui/ng/calendar';
import { MznDateTimePicker } from './date-time-picker.component';

// Smoke spec — DateTimePicker is a CVA wrapper combining DatePicker + TimePicker.
describe('DateTimePicker', () => {
  it('should export MznDateTimePicker', () => {
    expect(MznDateTimePicker).toBeDefined();
  });

  it('should not declare the members React decides itself', () => {
    const mirror = reflectComponentType(MznDateTimePicker);
    const members = [...(mirror?.inputs ?? []), ...(mirror?.outputs ?? [])].map(
      ({ propName }) => propName,
    );

    expect(members).toEqual(
      expect.arrayContaining(['change', 'hover', 'leave']),
    );
    for (const name of [
      'cancel',
      'confirm',
      'forceShowClearable',
      'hideSuffixWhenClearable',
      'hoverValueLeft',
    ]) {
      expect(members).not.toContain(name);
    }
  });
});

@Component({
  standalone: true,
  imports: [MznDateTimePicker],
  template: `
    <div
      mznDateTimePicker
      [clearable]="clearable()"
      [readOnly]="readOnly()"
    ></div>
  `,
})
class FrameHostComponent {
  readonly clearable = signal(true);
  readonly readOnly = signal(false);
}

// Mirrors React's PickerTriggerWithSeparator → TextField frame.
describe('MznDateTimePicker frame', () => {
  let fixture: ComponentFixture<FrameHostComponent>;

  function frame(): HTMLElement {
    return fixture.nativeElement.querySelector('[mznDateTimePicker]');
  }

  function suffix(): HTMLElement {
    return frame().querySelector('.mzn-text-field__suffix') as HTMLElement;
  }

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [FrameHostComponent],
      providers: [
        {
          provide: MZN_CALENDAR_CONFIG,
          useValue: createCalendarConfig(CalendarMethodsMoment),
        },
      ],
    });

    fixture = TestBed.createComponent(FrameHostComponent);
    fixture.detectChanges();
  });

  it('should be role="presentation", leaving the textbox role to the inputs', () => {
    expect(frame().getAttribute('role')).toBe('presentation');
    expect(frame().querySelectorAll('input[type="text"]').length).toBe(2);
  });

  it('should keep slim-gap and the suffix overlay while clearable', () => {
    expect(frame().classList).toContain('mzn-text-field--slim-gap');
    expect(suffix().classList).toContain('mzn-text-field__suffix--overlay');
  });

  it('should drop slim-gap but keep the suffix overlay when read-only', () => {
    fixture.componentInstance.readOnly.set(true);
    fixture.detectChanges();

    expect(frame().classList).not.toContain('mzn-text-field--slim-gap');
    expect(suffix().classList).toContain('mzn-text-field__suffix--overlay');
  });

  it('should drop both when not clearable', () => {
    fixture.componentInstance.clearable.set(false);
    fixture.detectChanges();

    expect(frame().classList).not.toContain('mzn-text-field--slim-gap');
    expect(suffix().classList).not.toContain('mzn-text-field__suffix--overlay');
  });

  it('should wrap the suffix icon in suffix-content only while clearable', () => {
    const icon = (): HTMLElement =>
      suffix().querySelector('.mzn-icon') as HTMLElement;

    expect(icon().parentElement?.classList).toContain(
      'mzn-text-field__suffix-content',
    );

    fixture.componentInstance.clearable.set(false);
    fixture.detectChanges();

    expect(icon().parentElement).toBe(suffix());
    expect(
      suffix().querySelector('.mzn-text-field__suffix-content'),
    ).toBeNull();
  });
});

@Component({
  imports: [MznDateTimePicker],
  template: `
    <div
      mznDateTimePicker
      [defaultValue]="defaultValue()"
      [referenceDate]="referenceDate()"
      [value]="value()"
      (valueChange)="changes.push($event)"
    ></div>
  `,
})
class DefaultValueHostComponent {
  readonly changes: unknown[] = [];
  readonly defaultValue = signal<string | undefined>('2021-10-20T12:34:56');
  readonly referenceDate = signal<string | undefined>(undefined);
  readonly value = signal<string | undefined>(undefined);
}

describe('MznDateTimePicker defaultValue (as React)', () => {
  const setup = (
    overrides: { referenceDate?: string; value?: string } = {},
  ): {
    calendarText: () => string;
    fixture: ComponentFixture<DefaultValueHostComponent>;
    host: DefaultValueHostComponent;
    values: () => string[];
  } => {
    const fixture = TestBed.createComponent(DefaultValueHostComponent);
    const host = fixture.componentInstance;

    host.referenceDate.set(overrides.referenceDate);
    host.value.set(overrides.value);
    fixture.detectChanges();

    const inputs = (): HTMLInputElement[] =>
      Array.from(fixture.nativeElement.querySelectorAll('input'));

    return {
      calendarText: (): string => {
        inputs()[0].dispatchEvent(new Event('focus'));
        fixture.detectChanges();

        return document.querySelector('.mzn-calendar')?.textContent ?? '';
      },
      fixture,
      host,
      values: (): string[] => inputs().map((input) => input.value),
    };
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [DefaultValueHostComponent],
      providers: [
        {
          provide: MZN_CALENDAR_CONFIG,
          useValue: createCalendarConfig(CalendarMethodsMoment),
        },
      ],
    });
  });

  it('should fill both inputs without reporting a change', () => {
    const { host, values } = setup();

    expect(values()).toEqual(['2021-10-20', '12:34:56']);
    expect(host.changes).toEqual([]);
  });

  it('should open the calendar at its month', () => {
    const { calendarText } = setup();
    const text = calendarText();

    expect(text).toContain('Oct');
    expect(text).toContain('2021');
  });

  it('should let referenceDate decide the month', () => {
    const { calendarText, values } = setup({ referenceDate: '2019-03-01' });
    const text = calendarText();

    expect(values()[0]).toBe('2021-10-20');
    expect(text).toContain('Mar');
    expect(text).toContain('2019');
  });

  it('should give way to value', () => {
    const { values } = setup({ value: '2022-01-02T03:04:05' });

    expect(values()).toEqual(['2022-01-02', '03:04:05']);
  });

  it('should only set the initial value', () => {
    const { fixture, host, values } = setup();

    host.defaultValue.set('2023-05-06T07:08:09');
    fixture.detectChanges();

    expect(values()).toEqual(['2021-10-20', '12:34:56']);
  });
});

describe('MznDateTimePicker calendar view after closing and reopening (as React)', () => {
  let fixture: ComponentFixture<DefaultValueHostComponent>;

  const focus = (index: 0 | 1): void => {
    const inputs = (fixture.nativeElement as HTMLElement).querySelectorAll(
      'input',
    );

    inputs[index].dispatchEvent(new Event('focus'));
    fixture.detectChanges();
  };

  const click = (label: string): void => {
    document
      .querySelector<HTMLElement>(`.mzn-calendar [aria-label^="${label}"]`)
      ?.click();
    fixture.detectChanges();
  };

  const monthLabel = (): string | undefined =>
    document
      .querySelector('.mzn-calendar [aria-label^="Select month"]')
      ?.textContent?.trim();

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [DefaultValueHostComponent],
      providers: [
        {
          provide: MZN_CALENDAR_CONFIG,
          useValue: createCalendarConfig(CalendarMethodsMoment),
        },
      ],
    });

    fixture = TestBed.createComponent(DefaultValueHostComponent);
    fixture.detectChanges();
  });

  afterEach(() => {
    fixture.destroy();
  });

  /** The closed panel is only removed once it has faded out. */
  const waitForPanelExit = async (): Promise<void> => {
    await new Promise((resolve) => setTimeout(resolve, 400));
    fixture.detectChanges();
  };

  it('should stay on the month the user turned to', async () => {
    focus(0);
    expect(monthLabel()).toBe('Oct');
    click('Go to next month');
    expect(monthLabel()).toBe('Nov');

    focus(1);
    await waitForPanelExit();
    expect(monthLabel()).toBeUndefined();
    focus(0);

    expect(monthLabel()).toBe('Nov');
  });

  it('should stay on the view the user drilled down to', async () => {
    focus(0);
    click('Select year');
    expect(document.querySelector('[mznCalendarYears]')).toBeTruthy();

    focus(1);
    await waitForPanelExit();
    expect(document.querySelector('[mznCalendarYears]')).toBeNull();
    focus(0);

    expect(document.querySelector('[mznCalendarYears]')).toBeTruthy();
  });
});
