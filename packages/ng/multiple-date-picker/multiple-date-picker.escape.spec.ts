import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import CalendarMethodsMoment from '@mezzanine-ui/core/calendarMethodsMoment';
import {
  MZN_CALENDAR_CONFIG,
  createCalendarConfig,
} from '@mezzanine-ui/ng/calendar';
import { MznMultipleDatePicker } from './multiple-date-picker.component';

@Component({
  standalone: true,
  imports: [MznMultipleDatePicker],
  template: `<div
    mznMultipleDatePicker
    (calendarToggle)="toggles.push($event)"
  ></div>`,
})
class HostComponent {
  readonly toggles: boolean[] = [];
}

const nextFrame = (): Promise<void> =>
  new Promise((resolve) => {
    requestAnimationFrame(() => resolve());
  });

const pressEscape = (target: HTMLElement): void => {
  target.dispatchEvent(
    new KeyboardEvent('keydown', { bubbles: true, key: 'Escape' }),
  );
};

describe('MznMultipleDatePicker Escape (#549)', () => {
  const documentKeyDown = jest.fn();

  beforeEach(() => {
    documentKeyDown.mockClear();
  });

  afterEach(() => {
    document.removeEventListener('keydown', documentKeyDown);
    TestBed.resetTestingModule();
  });

  async function openPicker(): Promise<{
    input: HTMLElement;
    flush: () => void;
    remove: () => void;
    togglesSinceOpen: () => boolean[];
  }> {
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

    document.body.appendChild(fixture.nativeElement);
    fixture.detectChanges();
    await nextFrame();

    const input = fixture.nativeElement.querySelector(
      '[class*="trigger__tags-wrapper"]',
    ) as HTMLElement;

    input.click();
    fixture.detectChanges();
    await nextFrame();

    // Stands for a surrounding Modal / Drawer, which listen on document.
    document.addEventListener('keydown', documentKeyDown);

    const { toggles } = fixture.componentInstance;
    const openedAt = toggles.length;

    expect(toggles[openedAt - 1]).toBe(true);

    return {
      flush: () => fixture.detectChanges(),
      input,
      remove: () => fixture.nativeElement.remove(),
      togglesSinceOpen: () => toggles.slice(openedAt),
    };
  }

  it('should close on Escape without letting it reach document', async () => {
    const { flush, input, remove, togglesSinceOpen } = await openPicker();

    pressEscape(input);
    flush();

    expect(togglesSinceOpen()).toEqual([false]);
    expect(documentKeyDown).not.toHaveBeenCalled();

    remove();
  });

  it('should close on Escape pressed while focus rests on body', async () => {
    const { flush, remove, togglesSinceOpen } = await openPicker();

    pressEscape(document.body);
    flush();

    expect(togglesSinceOpen()).toEqual([false]);
    expect(documentKeyDown).not.toHaveBeenCalled();

    remove();
  });

  it('should let the next Escape through once closed', async () => {
    const { flush, input, remove, togglesSinceOpen } = await openPicker();

    pressEscape(input);
    pressEscape(input);
    flush();

    expect(togglesSinceOpen()).toEqual([false]);
    expect(documentKeyDown).toHaveBeenCalledTimes(1);

    remove();
  });
});
