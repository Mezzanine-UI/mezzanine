import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Component, signal } from '@angular/core';
import { By } from '@angular/platform-browser';
import { DateType } from '@mezzanine-ui/core/calendar';
import { TimePanelUnit } from '@mezzanine-ui/core/time-panel';
import { MznScrollbar } from '@mezzanine-ui/ng/scrollbar';
import { MznTimePanel } from './time-panel.component';
import { MznTimePanelColumn } from './time-panel-column.component';
import {
  MZN_CALENDAR_CONFIG,
  CalendarConfigs,
} from '../calendar/calendar-config';

const mockMethods = {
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
} as unknown as CalendarConfigs;

const testConfig = {
  ...mockMethods,
  defaultDateFormat: 'YYYY-MM-DD',
  defaultTimeFormat: 'HH:mm:ss',
  locale: 'en-us',
} as CalendarConfigs;

@Component({
  standalone: true,
  imports: [MznTimePanel],
  template: `
    <div
      mznTimePanel
      [value]="time()"
      [hideSecond]="hideSecond()"
      (timeChanged)="onTimeChange($event)"
      (confirmed)="onConfirm()"
      (cancelled)="onCancel()"
    ></div>
  `,
})
class TestHost {
  readonly time = signal<DateType | undefined>('2024-06-15T10:30:45.000Z');
  readonly hideSecond = signal(false);
  lastChanged: DateType | undefined;
  confirmCalled = false;
  cancelCalled = false;
  onTimeChange(d: DateType): void {
    this.lastChanged = d;
  }
  onConfirm(): void {
    this.confirmCalled = true;
  }
  onCancel(): void {
    this.cancelCalled = true;
  }
}

describe('MznTimePanel', () => {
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

  it('should render three columns by default', () => {
    const columns = fixture.nativeElement.querySelectorAll(
      '[mznTimePanelColumn]',
    );
    expect(columns.length).toBe(3);
  });

  it('should render two columns when hideSecond is true', () => {
    host.hideSecond.set(true);
    fixture.detectChanges();
    const columns = fixture.nativeElement.querySelectorAll(
      '[mznTimePanelColumn]',
    );
    expect(columns.length).toBe(2);
  });

  it('should render hour units (0-23)', () => {
    const firstColumn = fixture.nativeElement.querySelector(
      '[mznTimePanelColumn]',
    );
    const buttons = firstColumn?.querySelectorAll('button');
    expect(buttons?.length).toBe(24);
    expect(buttons?.[0]?.textContent?.trim()).toBe('00');
    expect(buttons?.[23]?.textContent?.trim()).toBe('23');
  });

  it('should render footer actions', () => {
    const actions = fixture.nativeElement.querySelector(
      '.mzn-calendar-footer-actions',
    );
    expect(actions).toBeTruthy();
  });

  it('should emit confirmed on Ok click', () => {
    const okBtn = fixture.nativeElement.querySelectorAll(
      '.mzn-calendar-footer-actions button',
    )[1];
    okBtn?.click();
    fixture.detectChanges();
    expect(host.confirmCalled).toBe(true);
  });

  it('should emit cancelled on Cancel click', () => {
    const cancelBtn = fixture.nativeElement.querySelectorAll(
      '.mzn-calendar-footer-actions button',
    )[0];
    cancelBtn?.click();
    fixture.detectChanges();
    expect(host.cancelCalled).toBe(true);
  });

  it('should emit timeChanged on column unit click', () => {
    const firstColumn = fixture.nativeElement.querySelector(
      '[mznTimePanelColumn]',
    );
    const buttons = firstColumn?.querySelectorAll('button');
    // Click hour 5
    buttons?.[5]?.click();
    fixture.detectChanges();
    expect(host.lastChanged).toBeTruthy();
  });

  it('should emit React-named change / confirm / cancel alongside the old outputs', () => {
    const panel = fixture.debugElement.query(By.directive(MznTimePanel))
      .componentInstance as MznTimePanel;
    const calls: string[] = [];
    const changes: DateType[] = [];
    panel.change.subscribe((v) => changes.push(v));
    panel.confirm.subscribe(() => calls.push('confirm'));
    panel.cancel.subscribe(() => calls.push('cancel'));

    fixture.nativeElement
      .querySelector('[mznTimePanelColumn]')
      ?.querySelectorAll('button')?.[5]
      ?.click();
    const footer = fixture.nativeElement.querySelectorAll(
      '.mzn-calendar-footer-actions button',
    );
    footer[1]?.click();
    footer[0]?.click();
    fixture.detectChanges();

    expect(changes).toEqual([host.lastChanged]);
    expect(calls).toEqual(['confirm', 'cancel']);
  });
});

@Component({
  standalone: true,
  imports: [MznTimePanelColumn],
  template: `
    <div
      mznTimePanelColumn
      [activeUnit]="active()"
      [cellHeight]="32"
      [units]="units"
      (unitChanged)="changed = $event"
    ></div>
  `,
})
class ColumnTestHost {
  readonly active = signal<number | undefined>(5);
  changed: TimePanelUnit | undefined;
  readonly units: TimePanelUnit[] = Array.from({ length: 24 }, (_, i) => ({
    label: String(i).padStart(2, '0'),
    value: i,
  }));
}

describe('MznTimePanelColumn', () => {
  let fixture: ComponentFixture<ColumnTestHost>;

  beforeEach(async () => {
    jest.useFakeTimers();

    await TestBed.configureTestingModule({
      imports: [ColumnTestHost],
    }).compileComponents();

    fixture = TestBed.createComponent(ColumnTestHost);
    fixture.detectChanges();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  /**
   * Runs the zero-delay scroll timer only. `runOnlyPendingTimers` would also
   * run MznScrollbar's deferred init, which replaces the stub viewport.
   */
  function flushScrollTimer(): void {
    jest.advanceTimersByTime(0);
  }

  function emitViewportReady(): { scrollTo: jest.Mock } {
    const viewport = document.createElement('div') as HTMLDivElement & {
      scrollTo: jest.Mock;
    };

    viewport.scrollTo = jest.fn();

    const scrollbar = fixture.debugElement
      .query(By.directive(MznScrollbar))
      .injector.get(MznScrollbar);

    scrollbar.viewportReady.emit({ viewport });

    return viewport;
  }

  it('should render its cells inside MznScrollbar with a 7-cell max height', () => {
    const scrollHost: HTMLElement =
      fixture.nativeElement.querySelector('[mznScrollbar]');

    expect(scrollHost).toBeTruthy();
    expect(scrollHost.style.maxHeight).toBe('224px');
    expect(scrollHost.querySelectorAll('button').length).toBe(24);
  });

  it('should scroll the selected cell into view once the viewport is ready', () => {
    const viewport = emitViewportReady();

    flushScrollTimer();

    expect(viewport.scrollTo).toHaveBeenCalledWith({
      behavior: 'auto',
      top: 5 * 32,
    });
  });

  it('should smooth-scroll the viewport when the selection changes', () => {
    const viewport = emitViewportReady();

    flushScrollTimer();
    fixture.componentInstance.active.set(10);
    fixture.detectChanges();
    flushScrollTimer();

    expect(viewport.scrollTo).toHaveBeenLastCalledWith({
      behavior: 'smooth',
      top: 10 * 32,
    });
  });

  it('should emit unitChanged when a cell is clicked', () => {
    const buttons: NodeListOf<HTMLButtonElement> =
      fixture.nativeElement.querySelectorAll('button');

    buttons[7].click();

    expect(fixture.componentInstance.changed).toEqual({
      label: '07',
      value: 7,
    });
  });
});
