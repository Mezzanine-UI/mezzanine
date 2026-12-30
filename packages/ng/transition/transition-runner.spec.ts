import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { MznCollapse } from './collapse.directive';
import { MznFade } from './fade.directive';
import { MznScale } from './scale.directive';
import { MznSlide } from './slide.directive';
import { MznTranslate } from './translate.directive';

const DIRECTIVES = {
  mznCollapse: MznCollapse,
  mznFade: MznFade,
  mznScale: MznScale,
  mznSlide: MznSlide,
  mznTranslate: MznTranslate,
};

@Component({ template: '' })
class HostComponent {
  readonly appear = signal(true);
  readonly events: string[] = [];
  readonly keepMount = signal(false);
  readonly lazyMount = signal(true);
  readonly open = signal(false);

  log(name: string, event: { isAppearing?: boolean }): void {
    this.events.push(event.isAppearing ? `${name}:appearing` : name);
  }
}

const setup = (
  selector: keyof typeof DIRECTIVES,
  initial: Partial<
    Record<'appear' | 'keepMount' | 'lazyMount' | 'open', boolean>
  > = {},
) => {
  TestBed.overrideComponent(HostComponent, {
    set: {
      imports: [DIRECTIVES[selector]],
      template: `
        <div
          ${selector}
          class="target"
          style="display: flex"
          [appear]="appear()"
          [duration]="100"
          [in]="open()"
          [keepMount]="keepMount()"
          [lazyMount]="lazyMount()"
          (enter)="log('enter', $event)"
          (entered)="log('entered', $event)"
          (entering)="log('entering', $event)"
          (exit)="log('exit', $event)"
          (exited)="log('exited', $event)"
          (exiting)="log('exiting', $event)"
        ></div>
      `,
    },
  });

  const fixture = TestBed.createComponent(HostComponent);
  const host = fixture.componentInstance;

  Object.entries(initial).forEach(([key, value]) =>
    host[key as keyof typeof initial].set(value),
  );
  fixture.detectChanges();

  const wait = (ms: number): void => {
    jest.advanceTimersByTime(ms);
    fixture.detectChanges();
  };

  return {
    events: host.events,
    target: fixture.nativeElement.querySelector('.target') as HTMLElement,
    toggle: (open: boolean): void => {
      host.open.set(open);
      fixture.detectChanges();
    },
    wait,
  };
};

const ENTER_EVENTS = ['enter', 'entering', 'entered'];
const EXIT_EVENTS = ['exit', 'exiting', 'exited'];

describe.each(Object.keys(DIRECTIVES) as (keyof typeof DIRECTIVES)[])(
  '%s',
  (selector) => {
    beforeEach(() => {
      jest.useFakeTimers();
    });

    afterEach(() => {
      jest.useRealTimers();
    });

    it('should take up no space until it enters', () => {
      const { target, toggle } = setup(selector);

      expect(target.style.display).toBe('none');

      toggle(true);

      expect(target.style.display).toBe('flex');
    });

    it('should take up no space once it has exited', () => {
      const { target, toggle, wait } = setup(selector, { open: true });

      wait(1000);
      toggle(false);
      wait(50);

      expect(target.style.display).toBe('flex');

      wait(1000);

      expect(target.style.display).toBe('none');
    });

    it('should keep its place once exited with keepMount', () => {
      const { target, toggle, wait } = setup(selector, { keepMount: true });

      expect(target.style.display).toBe('none');

      toggle(true);
      wait(1000);
      toggle(false);
      wait(1000);

      expect(target.style.display).toBe('flex');
      expect(target.style.visibility).toBe('hidden');
    });

    it('should keep its place from the start with keepMount and no lazyMount', () => {
      const { target } = setup(selector, { keepMount: true, lazyMount: false });

      expect(target.style.display).toBe('flex');
    });

    it('should run the enter transition when created with in set', () => {
      const { events, wait } = setup(selector, { open: true });

      wait(1000);
      wait(1000);

      expect(events).toEqual(ENTER_EVENTS.map((name) => `${name}:appearing`));
    });

    it('should start entered without appear', () => {
      const { events, target, wait } = setup(selector, {
        appear: false,
        open: true,
      });

      wait(1000);

      expect(events).toEqual([]);
      expect(target.style.transition).toBe('');
      expect(target.style.display).toBe('flex');
    });

    it('should emit every step of a run in order', () => {
      const { events, toggle, wait } = setup(selector);

      toggle(true);
      wait(1000);
      wait(1000);
      toggle(false);
      wait(1000);

      expect(events).toEqual([...ENTER_EVENTS, ...EXIT_EVENTS]);
    });
  },
);

describe.each(['mznFade', 'mznScale', 'mznSlide', 'mznTranslate'] as const)(
  '%s runs',
  (selector) => {
    beforeEach(() => {
      jest.useFakeTimers();
    });

    afterEach(() => {
      jest.useRealTimers();
    });

    it('should not report an exit that was interrupted', () => {
      const { events, toggle, wait } = setup(selector, {
        appear: false,
        open: true,
      });

      toggle(false);
      wait(50);
      toggle(true);
      wait(1000);
      wait(1000);

      expect(events).toEqual(['exit', 'exiting', ...ENTER_EVENTS]);
    });

    it('should not set the transition before the exited styles are painted', () => {
      const { target, toggle, wait } = setup(selector);

      toggle(true);

      expect(target.style.transition).toBe('');

      wait(40);

      expect(target.style.transition).not.toBe('');
    });

    it('should ignore a transitionend from its content', () => {
      const { events, target, toggle } = setup(selector, {
        appear: false,
        open: true,
      });
      const child = target.appendChild(document.createElement('p'));

      toggle(false);
      child.dispatchEvent(new Event('transitionend', { bubbles: true }));

      expect(events).not.toContain('exited');

      target.dispatchEvent(new Event('transitionend', { bubbles: true }));

      expect(events).toContain('exited');
    });
  },
);

describe('MznCollapse with collapsedHeight', () => {
  @Component({
    imports: [MznCollapse],
    template: `
      <div
        mznCollapse
        class="target"
        collapsedHeight="48px"
        [lazyMount]="lazyMount"
      ></div>
    `,
  })
  class CollapsedHostComponent {
    lazyMount = true;
  }

  it.each([
    [true, 'none'],
    [false, ''],
  ])('with lazyMount %s should start as display "%s"', (lazyMount, display) => {
    const fixture = TestBed.createComponent(CollapsedHostComponent);

    fixture.componentInstance.lazyMount = lazyMount;
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('.target').style.display).toBe(
      display,
    );
  });
});
