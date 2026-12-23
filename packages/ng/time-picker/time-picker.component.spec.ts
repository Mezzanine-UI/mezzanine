import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DateType } from '@mezzanine-ui/core/calendar';
import { By } from '@angular/platform-browser';
import { MznFormattedInput } from '@mezzanine-ui/ng/picker';
import {
  MznTimePicker,
  type MznTimePickerInputProps,
  type MznTimePickerPopperProps,
} from './time-picker.component';
import { MznTimePickerPanel } from './time-picker-panel.component';
import {
  MZN_CALENDAR_CONFIG,
  CalendarConfigs,
} from '../calendar/calendar-config';

const mockConfig = {
  getNow: () => '2024-06-15T10:30:45.000Z',
  getHour: (v: string) => new Date(v).getUTCHours(),
  getMinute: (v: string) => new Date(v).getUTCMinutes(),
  getSecond: (v: string) => new Date(v).getUTCSeconds(),
  setHour: (v: string, h: number) => {
    const d = new Date(v);
    d.setUTCHours(h);
    return d.toISOString();
  },
  setMinute: (v: string, m: number) => {
    const d = new Date(v);
    d.setUTCMinutes(m);
    return d.toISOString();
  },
  setSecond: (v: string, s: number) => {
    const d = new Date(v);
    d.setUTCSeconds(s);
    return d.toISOString();
  },
  startOf: (v: string) => {
    const d = new Date(v);
    d.setUTCHours(0, 0, 0, 0);
    return d.toISOString();
  },
  formatToString: (_l: string, d: string) => d.slice(11, 19),
  formatToISOString: (d: string) => d,
  defaultDateFormat: 'YYYY-MM-DD',
  defaultTimeFormat: 'HH:mm:ss',
  locale: 'en-us',
} as unknown as CalendarConfigs;

@Component({
  standalone: true,
  imports: [MznTimePicker, FormsModule],
  template: `<div
    mznTimePicker
    [(ngModel)]="time"
    placeholder="Select time"
  ></div>`,
})
class TestHost {
  time: DateType | undefined;
}

describe('MznTimePicker', () => {
  let fixture: ComponentFixture<TestHost>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TestHost],
      providers: [{ provide: MZN_CALENDAR_CONFIG, useValue: mockConfig }],
    }).compileComponents();

    fixture = TestBed.createComponent(TestHost);
    fixture.detectChanges();
    await fixture.whenStable();
  });

  it('should label the suffix icon "Open time picker", as React', () => {
    const icon = fixture.nativeElement.querySelector(
      '.mzn-text-field__suffix [mznIcon]',
    ) as HTMLElement | null;

    expect(icon?.getAttribute('aria-label')).toBe('Open time picker');
  });

  it('should render picker trigger', () => {
    expect(
      fixture.nativeElement.querySelector('[mznPickerTrigger]'),
    ).toBeTruthy();
  });

  it('should show placeholder', () => {
    const input = fixture.nativeElement.querySelector('input');
    expect(input?.placeholder).toBe('Select time');
  });

  it('should open panel on input focus', () => {
    const input = fixture.nativeElement.querySelector('input');
    input?.dispatchEvent(new FocusEvent('focus'));
    fixture.detectChanges();
    const picker = fixture.debugElement.children[0]
      .componentInstance as MznTimePicker;
    expect(picker.isOpen()).toBe(true);
  });
});

@Component({
  standalone: true,
  imports: [MznTimePicker],
  template: `<div mznTimePicker></div>`,
})
class NoPlaceholderHost {}

describe('MznTimePicker without a placeholder', () => {
  it('should render no placeholder attribute, as React leaves it unset', async () => {
    await TestBed.configureTestingModule({
      imports: [NoPlaceholderHost],
      providers: [{ provide: MZN_CALENDAR_CONFIG, useValue: mockConfig }],
    }).compileComponents();

    const fixture = TestBed.createComponent(NoPlaceholderHost);

    fixture.detectChanges();
    await fixture.whenStable();

    const input = fixture.nativeElement.querySelector('input');

    expect(input?.hasAttribute('placeholder')).toBe(false);
  });
});

@Component({
  standalone: true,
  imports: [MznTimePicker],
  template: `<div
    mznTimePicker
    [defaultValue]="defaultValue"
    [errorMessages]="errorMessages"
    [inputProps]="inputProps"
    [popperProps]="popperProps"
    [warning]="true"
    (change)="changes.push($event)"
    (panelToggle)="toggles.push($event)"
  ></div>`,
})
class ReactParityHost {
  readonly defaultValue = '2024-06-15T08:15:30.000Z';
  readonly errorMessages = {
    enabled: false,
    invalidInput: 'bad',
    invalidPaste: 'bad paste',
  };
  readonly inputProps: MznTimePickerInputProps = {
    ariaLabel: 'Start',
    size: 9,
  };
  readonly popperProps: MznTimePickerPopperProps = {
    offsetOptions: { mainAxis: 8 },
  };
  readonly changes: Array<DateType | undefined> = [];
  readonly toggles: boolean[] = [];
}

describe('MznTimePicker React-parity inputs and outputs', () => {
  let fixture: ComponentFixture<ReactParityHost>;
  let host: ReactParityHost;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ReactParityHost],
      providers: [{ provide: MZN_CALENDAR_CONFIG, useValue: mockConfig }],
    }).compileComponents();

    fixture = TestBed.createComponent(ReactParityHost);
    host = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
  });

  it('shows defaultValue and forwards the trigger inputs', () => {
    const input = fixture.nativeElement.querySelector('input');
    expect(input?.value).toBe('08:15:30');
    expect(input?.getAttribute('aria-label')).toBe('Start');
    expect(input?.getAttribute('size')).toBe('9');
    expect(
      fixture.nativeElement.querySelector('[mznPickerTrigger]').classList,
    ).toContain('mzn-text-field--warning');
    const formatted = fixture.debugElement.query(
      By.directive(MznFormattedInput),
    ).componentInstance as MznFormattedInput;
    expect(formatted.errorMessages()).toBe(host.errorMessages);
  });

  it('renders no panel while closed, as React', () => {
    const el: HTMLElement = fixture.nativeElement;

    expect(el.querySelector('[mznTimePickerPanel]')).toBeNull();
    expect(el.querySelector('[mznPopper]')).toBeNull();
  });

  it('forwards popperProps to the panel popper', () => {
    fixture.nativeElement
      .querySelector('input')
      ?.dispatchEvent(new FocusEvent('focus'));
    fixture.detectChanges();

    const panel = fixture.debugElement.query(By.directive(MznTimePickerPanel))
      .componentInstance as MznTimePickerPanel;
    expect(panel.popperPlacement()).toBe('bottom-start');
    expect(panel.popperOffsetOptions()).toEqual({ mainAxis: 8 });
  });

  it('emits panelToggle and change like React', () => {
    const input = fixture.nativeElement.querySelector('input');
    input?.dispatchEvent(new FocusEvent('focus'));
    fixture.detectChanges();
    expect(host.toggles).toEqual([true]);

    const ok = fixture.nativeElement.querySelectorAll(
      '.mzn-calendar-footer-actions button',
    )[1] as HTMLElement;
    ok.click();
    fixture.detectChanges();
    expect(host.changes).toEqual([host.defaultValue]);
    expect(host.toggles).toEqual([true, false]);
  });
});
