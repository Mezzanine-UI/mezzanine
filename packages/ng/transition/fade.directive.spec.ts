import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { MznFade } from './fade.directive';

@Component({
  imports: [MznFade],
  template: `
    <div
      mznFade
      [duration]="200"
      [in]="open()"
      (onEntered)="events.push('entered')"
      (onExited)="events.push('exited')"
    >
      <p>content</p>
    </div>
  `,
})
class FadeHostComponent {
  readonly events: string[] = [];
  readonly open = signal(true);
}

/** Two frames pass before an enter run starts. */
const FRAMES = 40;

describe('MznFade runs', () => {
  const setup = (): {
    events: string[];
    root: HTMLElement;
    toggle: (open: boolean) => void;
    wait: (ms: number) => void;
  } => {
    const fixture = TestBed.createComponent(FadeHostComponent);

    fixture.detectChanges();

    return {
      events: fixture.componentInstance.events,
      root: fixture.nativeElement.querySelector('[mznFade]') as HTMLElement,
      toggle: (open): void => {
        fixture.componentInstance.open.set(open);
        fixture.detectChanges();
      },
      wait: (ms): void => {
        jest.advanceTimersByTime(ms);
        fixture.detectChanges();
      },
    };
  };

  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('should end on its own transitionend', () => {
    const { events, root, toggle } = setup();

    toggle(false);
    root.dispatchEvent(new Event('transitionend', { bubbles: true }));

    expect(events).toEqual(['exited']);
  });

  it('should ignore a transitionend that bubbles up from its content', () => {
    const { events, root, toggle } = setup();

    toggle(false);
    root
      .querySelector('p')!
      .dispatchEvent(new Event('transitionend', { bubbles: true }));

    expect(events).toEqual([]);
  });

  it('should end once even when no transitionend arrives', () => {
    const { events, root, toggle, wait } = setup();

    toggle(false);
    wait(1000);

    expect(events).toEqual(['exited']);

    root.dispatchEvent(new Event('transitionend', { bubbles: true }));

    expect(events).toEqual(['exited']);
  });

  it('should not report an exit that was interrupted', () => {
    const { events, root, toggle, wait } = setup();

    toggle(false);
    wait(50);
    toggle(true);
    wait(FRAMES);
    root.dispatchEvent(new Event('transitionend', { bubbles: true }));
    wait(1000);

    expect(events).toEqual(['entered']);
    expect(root.style.opacity).toBe('1');
  });

  it('should not start an enter that was interrupted', () => {
    const { events, root, toggle, wait } = setup();

    toggle(false);
    wait(1000);
    toggle(true);
    toggle(false);
    wait(1000);

    expect(events).toEqual(['exited', 'exited']);
    expect(root.style.opacity).toBe('0');
  });
});
