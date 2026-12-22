import { Component, reflectComponentType, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import CalendarMethodsMoment from '@mezzanine-ui/core/calendarMethodsMoment';
import { RangePickerValue } from '@mezzanine-ui/core/picker';
import {
  MZN_CALENDAR_CONFIG,
  createCalendarConfig,
} from '@mezzanine-ui/ng/calendar';
import { MznPopper } from '@mezzanine-ui/ng/popper';
import moment from 'moment';
import { MznFormattedInput } from '../picker/formatted-input.component';
import {
  MznTimeRangePicker,
  type MznTimeRangePickerPopperProps,
} from './time-range-picker.component';

// Smoke spec — TimeRangePicker is a CVA wrapper.
describe('TimeRangePicker', () => {
  it('should export MznTimeRangePicker', () => {
    expect(MznTimeRangePicker).toBeDefined();
  });
});

@Component({
  standalone: true,
  imports: [MznTimeRangePicker],
  template: `
    <div
      mznTimeRangePicker
      format="HH:mm"
      [errorMessagesTo]="errorMessagesTo"
      [inputFromPlaceholder]="'Start'"
      [inputFromProps]="inputFromProps"
      [inputToProps]="inputToProps"
      [popperProps]="popperProps"
      [validateFrom]="validateFrom"
      [value]="value()"
      (change)="changes.push($event)"
      (panelToggle)="toggles.push($event)"
    ></div>
  `,
})
class ReactParityHost {
  readonly changes: RangePickerValue[] = [];
  readonly errorMessagesTo = {
    enabled: false,
    invalidInput: 'bad',
    invalidPaste: 'bad paste',
  };
  readonly inputFromProps = { ariaLabel: 'Opens at' };
  readonly inputToProps = { ariaLabel: 'Closes at' };
  readonly popperProps: MznTimeRangePickerPopperProps = {
    placement: 'top-start',
    offsetOptions: { mainAxis: 12 },
  };
  readonly toggles: boolean[] = [];
  readonly validateFrom = jest.fn(() => true);
  readonly value = signal<RangePickerValue | undefined>([
    moment('2026-08-01 09:00').toISOString(),
    moment('2026-08-01 18:00').toISOString(),
  ]);
}

describe('MznTimeRangePicker React-parity inputs and outputs', () => {
  let fixture: ComponentFixture<ReactParityHost>;
  let host: ReactParityHost;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ReactParityHost],
      providers: [
        {
          provide: MZN_CALENDAR_CONFIG,
          useValue: createCalendarConfig(CalendarMethodsMoment),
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

  it('forwards placeholders, input bundles, error messages and validators', () => {
    const inputs = Array.from(
      fixture.nativeElement.querySelectorAll('input'),
    ) as HTMLInputElement[];
    expect(inputs.map((i) => i.getAttribute('aria-label'))).toEqual([
      'Opens at',
      'Closes at',
    ]);
    const [from, to] = fixture.debugElement
      .queryAll(By.directive(MznFormattedInput))
      .map((de) => de.componentInstance as MznFormattedInput);
    expect(from.placeholder()).toBe('Start');
    expect(to.placeholder()).toBeUndefined();
    expect(to.errorMessages()).toBe(host.errorMessagesTo);
    expect(from.errorMessages().enabled).toBe(true);
    expect(from.validate()).toBe(host.validateFrom);
    expect(to.validate()).toBeUndefined();
  });

  it('forwards popperProps and emits panelToggle and change like React', () => {
    const input = fixture.nativeElement.querySelector(
      'input',
    ) as HTMLInputElement;
    input.dispatchEvent(new FocusEvent('focus'));
    fixture.detectChanges();
    expect(host.toggles).toEqual([true]);

    const popper = fixture.debugElement.query(By.directive(MznPopper))
      .componentInstance as MznPopper;
    expect(popper.placement()).toBe('top-start');
    expect(popper.offsetOptions()).toEqual({ mainAxis: 12 });

    const ok = Array.from(document.body.querySelectorAll('button')).find(
      (button) => button.textContent?.trim() === 'Ok',
    );
    ok?.click();
    fixture.detectChanges();

    expect(host.toggles).toEqual([true, false]);
    expect(host.changes.length).toBe(1);
    expect(host.changes[0].map((time) => moment(time).format('HH:mm'))).toEqual(
      ['09:00', '18:00'],
    );
  });
});

@Component({
  standalone: true,
  imports: [MznTimeRangePicker],
  template: `
    <div
      mznTimeRangePicker
      [hideSecond]="hideSecond()"
      [inputFromPlaceholder]="inputFromPlaceholder()"
      [inputToPlaceholder]="inputToPlaceholder()"
    ></div>
  `,
})
class EmptyInputsHost {
  readonly hideSecond = signal(false);
  readonly inputFromPlaceholder = signal<string | undefined>(undefined);
  readonly inputToPlaceholder = signal<string | undefined>(undefined);
}

// React's TimeRangePicker has no default placeholder: an empty input shows the
// format mask in the display overlay, and only an explicit placeholder turns
// that into a native one.
describe('MznTimeRangePicker empty inputs', () => {
  let fixture: ComponentFixture<EmptyInputsHost>;
  let host: EmptyInputsHost;

  const MASK = '.mzn-picker__formatted-input-display';

  /** `[placeholder attribute, mask text]` of the from and to inputs. */
  const fields = (): Array<[string | null, string | null]> =>
    Array.from<HTMLElement>(
      fixture.nativeElement.querySelectorAll('.mzn-picker__formatted-input'),
    ).map((field) => [
      field.querySelector('input')?.getAttribute('placeholder') ?? null,
      field.querySelector(MASK)?.textContent?.trim() ?? null,
    ]);

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EmptyInputsHost],
      providers: [
        {
          provide: MZN_CALENDAR_CONFIG,
          useValue: createCalendarConfig(CalendarMethodsMoment),
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(EmptyInputsHost);
    host = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    fixture.destroy();
  });

  it('shows the format mask instead of a placeholder by default', () => {
    expect(fields()).toEqual([
      [null, 'HH:mm:ss'],
      [null, 'HH:mm:ss'],
    ]);
  });

  it('follows the resolved format in the mask', () => {
    host.hideSecond.set(true);
    fixture.detectChanges();

    expect(fields()).toEqual([
      [null, 'HH:mm'],
      [null, 'HH:mm'],
    ]);
  });

  it('uses a native placeholder only for the input that was given one', () => {
    host.inputToPlaceholder.set('End time');
    fixture.detectChanges();

    expect(fields()).toEqual([
      [null, 'HH:mm:ss'],
      ['End time', null],
    ]);

    host.inputFromPlaceholder.set('Start time');
    fixture.detectChanges();

    expect(fields()).toEqual([
      ['Start time', null],
      ['End time', null],
    ]);
  });

  it('keeps the mask when a placeholder is explicitly empty', () => {
    host.inputFromPlaceholder.set('');
    fixture.detectChanges();

    expect(fields()).toEqual([
      ['', 'HH:mm:ss'],
      [null, 'HH:mm:ss'],
    ]);
  });

  // React's TimeRangePickerProps omits `placeholder`: each input has its own.
  it('has no placeholder input of its own', () => {
    const inputs = reflectComponentType(MznTimeRangePicker)?.inputs.map(
      ({ propName }) => propName,
    );

    expect(inputs).toEqual(
      expect.arrayContaining(['inputFromPlaceholder', 'inputToPlaceholder']),
    );
    expect(inputs).not.toContain('placeholder');
  });
});
