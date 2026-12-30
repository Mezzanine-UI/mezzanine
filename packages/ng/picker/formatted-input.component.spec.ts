import { Component, input, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import moment from 'moment';
import CalendarMethodsMoment from '@mezzanine-ui/core/calendarMethodsMoment';
import {
  MZN_CALENDAR_CONFIG,
  createCalendarConfig,
} from '@mezzanine-ui/ng/calendar';
import { MznFormattedInput } from './formatted-input.component';

@Component({
  standalone: true,
  imports: [MznFormattedInput],
  template: `
    <div
      mznFormattedInput
      [format]="format()"
      [value]="value()"
      (valueChanged)="onValueChanged($event.isoValue)"
    ></div>
  `,
})
class HostComponent {
  readonly format = input('YYYY-MM');
  readonly value = signal('');
  readonly committed: string[] = [];

  onValueChanged(isoValue: string): void {
    const formatted = moment(isoValue).format(this.format());

    this.value.set(formatted);
    this.committed.push(formatted);
  }
}

async function setup(
  format: string,
  initialValue: string,
): Promise<{ fixture: ComponentFixture<HostComponent>; el: HTMLInputElement }> {
  await TestBed.configureTestingModule({
    imports: [HostComponent],
    providers: [
      {
        provide: MZN_CALENDAR_CONFIG,
        useValue: createCalendarConfig(CalendarMethodsMoment),
      },
    ],
  }).compileComponents();

  const fixture = TestBed.createComponent(HostComponent);

  fixture.componentRef.setInput('format', format);
  fixture.componentInstance.value.set(initialValue);
  fixture.detectChanges();

  const el = fixture.nativeElement.querySelector('input') as HTMLInputElement;

  return { fixture, el };
}

/** Focus the input and place the cursor (or a selection) like a user would. */
function placeCursor(
  fixture: ComponentFixture<HostComponent>,
  el: HTMLInputElement,
  start: number,
  end = start,
): void {
  el.focus();
  fixture.detectChanges();
  el.setSelectionRange(start, end);
}

/** Press each key in turn, letting the formatter restore the cursor in between. */
async function typeKeys(
  fixture: ComponentFixture<HostComponent>,
  el: HTMLInputElement,
  keys: string,
): Promise<void> {
  for (const key of keys) {
    el.dispatchEvent(
      new KeyboardEvent('keydown', { bubbles: true, cancelable: true, key }),
    );
    fixture.detectChanges();

    await new Promise<void>((resolve) => {
      requestAnimationFrame(() => resolve());
    });
  }
}

describe('MznFormattedInput typing over an existing value', () => {
  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('should accept months 10-12 over a month whose second digit is above 2', async () => {
    const { fixture, el } = await setup('YYYY-MM', '2026-08');

    placeCursor(fixture, el, 0, el.value.length);
    await typeKeys(fixture, el, '2025-12');

    expect(el.value).toBe('2025-12');
    expect(fixture.componentInstance.committed).toEqual(['2025-08', '2025-12']);
  });

  it('should accept months 01-09 over a month whose second digit is 0', async () => {
    const { fixture, el } = await setup('YYYY-MM', '2026-10');

    placeCursor(fixture, el, 5);
    await typeKeys(fixture, el, '05');

    expect(el.value).toBe('2026-05');
    expect(fixture.componentInstance.committed).toEqual(['2026-05']);
  });

  it('should accept days 30-31 over a day whose second digit is above 1', async () => {
    const { fixture, el } = await setup('YYYY-MM-DD', '2026-08-15');

    placeCursor(fixture, el, 8);
    await typeKeys(fixture, el, '31');

    expect(el.value).toBe('2026-08-31');
    expect(fixture.componentInstance.committed).toEqual(['2026-08-31']);
  });

  it('should accept hours 20-23 over an hour whose second digit is above 3', async () => {
    const { fixture, el } = await setup('HH:mm', '15:30');

    placeCursor(fixture, el, 0);
    await typeKeys(fixture, el, '21');

    expect(el.value).toBe('21:30');
    expect(fixture.componentInstance.committed).toEqual(['21:30']);
  });

  it('should clear the rest of a cell when typing its first digit and not emit until the cell is complete', async () => {
    const { fixture, el } = await setup('YYYY-MM', '2026-08');

    placeCursor(fixture, el, 5);
    await typeKeys(fixture, el, '1');

    expect(el.value).toBe('2026-1M');
    expect(fixture.componentInstance.committed).toEqual([]);
  });

  it('should still block a completed cell that is out of range', async () => {
    const { fixture, el } = await setup('YYYY-MM', '2026-08');

    placeCursor(fixture, el, 5);
    await typeKeys(fixture, el, '13');

    expect(el.value).toBe('2026-1M');
    expect(fixture.componentInstance.committed).toEqual([]);
  });

  it('should still validate a digit typed into the middle of a filled cell', async () => {
    const { fixture, el } = await setup('YYYY-MM-DD', '2026-08-15');

    placeCursor(fixture, el, 9);
    await typeKeys(fixture, el, '9');

    expect(el.value).toBe('2026-08-19');
    expect(fixture.componentInstance.committed).toEqual(['2026-08-19']);
  });

  it('should pad a first digit that no in-range value starts with (month 5 → 05)', async () => {
    const { fixture, el } = await setup('YYYY-MM', '2026-08');

    placeCursor(fixture, el, 5);
    await typeKeys(fixture, el, '5');

    expect(el.value).toBe('2026-05');
    expect(fixture.componentInstance.committed).toEqual(['2026-05']);
  });

  it('should pad a first day digit above 3 and keep the rest of the value', async () => {
    const { fixture, el } = await setup('YYYY-MM-DD', '2026-08-15');

    placeCursor(fixture, el, 8);
    await typeKeys(fixture, el, '7');

    expect(el.value).toBe('2026-08-07');
    expect(fixture.componentInstance.committed).toEqual(['2026-08-07']);
  });

  it('should pad a first hour digit above 2 and move on to the minutes', async () => {
    const { fixture, el } = await setup('HH:mm', '15:30');

    placeCursor(fixture, el, 0);
    await typeKeys(fixture, el, '945');

    expect(el.value).toBe('09:45');
    expect(fixture.componentInstance.committed).toEqual(['09:30', '09:45']);
  });

  it('should block a first year digit that cannot reach the minimum', async () => {
    const { fixture, el } = await setup('YYYY-MM', '2026-08');

    placeCursor(fixture, el, 0);
    await typeKeys(fixture, el, '0');

    expect(el.value).toBe('2026-08');
    expect(fixture.componentInstance.committed).toEqual([]);
  });

  it('should still emit a pasted ISO value even when it equals the current value', async () => {
    const { fixture, el } = await setup('YYYY-MM', '2026-08');

    el.dispatchEvent(
      Object.assign(new Event('paste', { bubbles: true, cancelable: true }), {
        clipboardData: { getData: () => moment('2026-08-10').toISOString() },
      }),
    );
    fixture.detectChanges();

    expect(fixture.componentInstance.committed).toEqual(['2026-08']);
  });

  it('should not emit when the typed value equals the current value', async () => {
    const { fixture, el } = await setup('YYYY-MM', '2026-08');

    placeCursor(fixture, el, 0, el.value.length);
    await typeKeys(fixture, el, '2026-08');

    expect(el.value).toBe('2026-08');
    expect(fixture.componentInstance.committed).toEqual([]);
  });
});

describe('MznFormattedInput keys arriving within one frame', () => {
  afterEach(() => {
    TestBed.resetTestingModule();
  });

  function pressKey(el: HTMLInputElement, key: string): void {
    el.dispatchEvent(
      new KeyboardEvent('keydown', { bubbles: true, cancelable: true, key }),
    );
  }

  /** Press each key with no frame in between, like a scanner or key rollover. */
  function typeKeysBackToBack(
    fixture: ComponentFixture<HostComponent>,
    el: HTMLInputElement,
    keys: string[],
  ): void {
    keys.forEach((key) => {
      pressKey(el, key);
      fixture.detectChanges();
    });
  }

  it('should keep every digit typed over an existing value', async () => {
    const { fixture, el } = await setup('YYYY-MM-DD', '2025-08-15');

    placeCursor(fixture, el, 0, el.value.length);
    typeKeysBackToBack(fixture, el, [...'20260601']);

    expect(el.value).toBe('2026-06-01');
    expect(fixture.componentInstance.committed).toEqual([
      '2026-08-15',
      '2026-06-15',
      '2026-06-01',
    ]);
  });

  it('should clear consecutive positions on repeated Backspace', async () => {
    const { fixture, el } = await setup('YYYY-MM-DD', '2026-08-15');

    placeCursor(fixture, el, 10);
    typeKeysBackToBack(fixture, el, ['Backspace', 'Backspace', 'Backspace']);

    expect(el.value).toBe('2026-0M-DD');
  });

  it('should move the cursor when the typed digit leaves the value unchanged', async () => {
    const { fixture, el } = await setup('YYYY-MM-DD', '2026-05-15');

    placeCursor(fixture, el, 6);
    typeKeysBackToBack(fixture, el, ['5']);

    expect(el.selectionStart).toBe(8);
    expect(fixture.componentInstance.committed).toEqual([]);
  });

  it('should not depend on change detection running between keys', async () => {
    const { fixture, el } = await setup('YYYY-MM-DD', '2025-08-15');

    placeCursor(fixture, el, 0, el.value.length);
    [...'20260601'].forEach((key) => pressKey(el, key));
    fixture.detectChanges();

    expect(el.value).toBe('2026-06-01');
  });

  it('should keep typed digits when a render lands right after the next key', async () => {
    const { fixture, el } = await setup('YYYY-MM-DD', '2025-08-15');

    placeCursor(fixture, el, 0, el.value.length);
    [...'20261'].forEach((key) => pressKey(el, key));
    fixture.detectChanges();
    pressKey(el, '1');
    fixture.detectChanges();

    expect(el.value).toBe('2026-11-15');
  });

  it('should follow the parent when it later sets a commit it had ignored', async () => {
    const { fixture, el } = await setup('YYYY-MM', '2026-08');

    fixture.componentInstance.onValueChanged = () => undefined;
    placeCursor(fixture, el, 5);
    typeKeysBackToBack(fixture, el, ['0', '5']);
    placeCursor(fixture, el, 5);
    typeKeysBackToBack(fixture, el, ['1']);

    fixture.componentInstance.value.set('2026-05');
    fixture.detectChanges();

    expect(el.value).toBe('2026-05');
  });
});

@Component({
  standalone: true,
  imports: [MznFormattedInput],
  template: `
    <div mznFormattedInput format="YYYY-MM-DD" [inputMode]="inputMode"></div>
  `,
})
class InputModeHostComponent {
  readonly inputMode = 'text' as const;
}

describe('MznFormattedInput inputMode', () => {
  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('should default the native input to inputmode="numeric"', async () => {
    const { el } = await setup('YYYY-MM-DD', '');

    expect(el.getAttribute('inputmode')).toBe('numeric');
  });

  it('should let the inputMode input override the default', async () => {
    await TestBed.configureTestingModule({
      imports: [InputModeHostComponent],
      providers: [
        {
          provide: MZN_CALENDAR_CONFIG,
          useValue: createCalendarConfig(CalendarMethodsMoment),
        },
      ],
    }).compileComponents();

    const fixture = TestBed.createComponent(InputModeHostComponent);

    fixture.detectChanges();

    const el = fixture.nativeElement.querySelector('input') as HTMLInputElement;

    expect(el.getAttribute('inputmode')).toBe('text');
  });
});

describe('MznFormattedInput non-digit keys', () => {
  afterEach(() => {
    TestBed.resetTestingModule();
  });

  // `B a c k s p e` used to slip through a `/[\dBackspace]/` character class.
  it.each(['a', 'B', 'c', 'e', 'k', 'p', 's', 'x', '-'])(
    'should prevent the default action of %j',
    async (key) => {
      const { el } = await setup('YYYY-MM-DD', '');
      const event = new KeyboardEvent('keydown', {
        bubbles: true,
        cancelable: true,
        key,
      });

      el.dispatchEvent(event);

      expect(event.defaultPrevented).toBe(true);
    },
  );

  it('should keep modifier shortcuts such as ctrl+a working', async () => {
    const { el } = await setup('YYYY-MM-DD', '');
    const event = new KeyboardEvent('keydown', {
      bubbles: true,
      cancelable: true,
      ctrlKey: true,
      key: 'a',
    });

    el.dispatchEvent(event);

    expect(event.defaultPrevented).toBe(false);
  });
});

@Component({
  standalone: true,
  imports: [MznFormattedInput],
  template: `
    <div
      mznFormattedInput
      format="YYYY-MM-DD"
      value="2026-05-15"
      [readOnly]="readOnly()"
      [validate]="reject"
      (pasteIsoValue)="events.push('paste')"
      (valueChanged)="events.push('change')"
      (valueCleared)="events.push('clear')"
    ></div>
  `,
})
class ReadOnlyHostComponent {
  readonly events: string[] = [];
  readonly readOnly = signal(true);
  readonly reject = (): boolean => false;
}

describe('MznFormattedInput read-only (as React)', () => {
  const setupReadOnly = (
    readOnly: boolean,
  ): {
    el: HTMLInputElement;
    events: string[];
    fire: (event: Event) => void;
  } => {
    TestBed.configureTestingModule({
      imports: [ReadOnlyHostComponent],
      providers: [
        {
          provide: MZN_CALENDAR_CONFIG,
          useValue: createCalendarConfig(CalendarMethodsMoment),
        },
      ],
    });

    const fixture = TestBed.createComponent(ReadOnlyHostComponent);

    fixture.componentInstance.readOnly.set(readOnly);
    fixture.detectChanges();

    const el = fixture.nativeElement.querySelector('input') as HTMLInputElement;

    return {
      el,
      events: fixture.componentInstance.events,
      fire: (event): void => {
        el.dispatchEvent(event);
        fixture.detectChanges();
      },
    };
  };

  it('should ignore digits and Backspace', () => {
    const { el, events, fire } = setupReadOnly(true);

    el.setSelectionRange(0, 0);
    fire(new KeyboardEvent('keydown', { key: '2' }));
    el.setSelectionRange(10, 10);
    fire(new KeyboardEvent('keydown', { key: 'Backspace' }));

    expect(el.value).toBe('2026-05-15');
    expect(events).toEqual([]);
  });

  it.each(['20200102', '2020-01-02T00:00:00.000Z'])(
    'should ignore pasting %j',
    (text) => {
      const { el, events, fire } = setupReadOnly(true);

      fire(
        Object.assign(new Event('paste'), {
          clipboardData: { getData: () => text },
        }),
      );

      expect(el.value).toBe('2026-05-15');
      expect(events).toEqual([]);
    },
  );

  it('should keep a value that fails validation when it loses focus', () => {
    const { el, events, fire } = setupReadOnly(true);

    fire(new FocusEvent('focus'));
    fire(new FocusEvent('blur'));

    expect(el.value).toBe('2026-05-15');
    expect(events).toEqual([]);
  });

  it('should still clear that value when it is not read-only', () => {
    const { el, events, fire } = setupReadOnly(false);

    fire(new FocusEvent('focus'));
    fire(new FocusEvent('blur'));

    expect(el.value).toBe('');
    expect(events).toEqual(['clear']);
  });
});
