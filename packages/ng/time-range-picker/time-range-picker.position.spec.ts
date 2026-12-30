import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import CalendarMethodsMoment from '@mezzanine-ui/core/calendarMethodsMoment';
import {
  MZN_CALENDAR_CONFIG,
  createCalendarConfig,
} from '@mezzanine-ui/ng/calendar';
import { MznTimeRangePicker } from './time-range-picker.component';

@Component({
  standalone: true,
  imports: [MznTimeRangePicker],
  template: `<div mznTimeRangePicker></div>`,
})
class HostComponent {}

/** Lays the field out as a browser does; jsdom reports every box as empty. */
const mockLayout = (field: () => Element | null): (() => void) => {
  const box = (x: number, y: number, width: number, height: number): DOMRect =>
    new DOMRect(x, y, width, height);
  const root = document.documentElement;
  const original = Element.prototype.getBoundingClientRect;

  Object.defineProperties(root, {
    clientHeight: { configurable: true, value: 900 },
    clientWidth: { configurable: true, value: 1280 },
  });
  Element.prototype.getBoundingClientRect = function getBoundingClientRect() {
    const inputs = field()?.querySelectorAll('input') ?? [];

    if (this === field()) return box(16, 50, 438, 38);
    if (this === inputs[0]) return box(27, 61, 184, 16);
    if (this === inputs[1]) return box(237, 61, 184, 16);

    return box(0, 0, 0, 0);
  };

  return () => {
    Element.prototype.getBoundingClientRect = original;
    Reflect.deleteProperty(root, 'clientHeight');
    Reflect.deleteProperty(root, 'clientWidth');
  };
};

describe('MznTimeRangePicker panel position', () => {
  it('should follow the focused input and stay below the field', async () => {
    TestBed.configureTestingModule({
      imports: [HostComponent],
      providers: [
        {
          provide: MZN_CALENDAR_CONFIG,
          useValue: createCalendarConfig(CalendarMethodsMoment),
        },
      ],
    });

    const fixture = TestBed.createComponent(HostComponent);
    const root = fixture.nativeElement as HTMLElement;

    document.body.appendChild(root);
    fixture.detectChanges();

    const [from, to] = Array.from(root.querySelectorAll('input'));
    const restore = mockLayout(() =>
      root.querySelector('[mznRangePickerTrigger]'),
    );
    const transformAfterFocus = async (
      input: HTMLInputElement,
    ): Promise<string> => {
      input.focus();
      fixture.detectChanges();
      await new Promise((resolve) => setTimeout(resolve));
      fixture.detectChanges();

      return root.querySelector<HTMLElement>('[data-popper-placement]')!.style
        .transform;
    };

    try {
      expect(await transformAfterFocus(from)).toBe('translate(27px, 92px)');
      expect(await transformAfterFocus(to)).toBe('translate(237px, 92px)');
    } finally {
      restore();
      root.remove();
    }
  });
});
