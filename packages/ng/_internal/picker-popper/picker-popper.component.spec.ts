import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import type { FadeProps } from '@mezzanine-ui/ng/transition';
import { MznPickerPopper } from './picker-popper.component';

@Component({
  imports: [MznPickerPopper],
  template: `
    <button #anchor type="button"></button>
    <div
      mznPickerPopper
      [anchor]="anchor"
      [fadeProps]="fadeProps()"
      [open]="open()"
    >
      <input class="content" />
    </div>
  `,
})
class HostComponent {
  readonly fadeProps = signal<FadeProps | undefined>(undefined);
  readonly open = signal(false);
}

const setup = (initial: { fadeProps?: FadeProps; open?: boolean } = {}) => {
  const fixture = TestBed.createComponent(HostComponent);
  const { componentInstance: host, nativeElement } = fixture;

  document.body.appendChild(nativeElement);
  host.fadeProps.set(initial.fadeProps);
  host.open.set(initial.open ?? false);
  fixture.detectChanges();

  const wait = (ms: number): void => {
    jest.advanceTimersByTime(ms);
    fixture.detectChanges();
  };

  return {
    content: (): HTMLInputElement | null =>
      nativeElement.querySelector('.content'),
    fixture,
    host,
    popper: (): HTMLElement | null =>
      nativeElement.querySelector('[mznPopper]'),
    toggle: (open: boolean): void => {
      host.open.set(open);
      fixture.detectChanges();
    },
    wait,
  };
};

describe('MznPickerPopper', () => {
  beforeEach(() => jest.useFakeTimers());

  afterEach(() => {
    TestBed.resetTestingModule();
    jest.useRealTimers();
  });

  it('should not be in the document before it opens', () => {
    expect(setup().popper()).toBeNull();
  });

  it('should fade in, also when it starts open', () => {
    const { popper, wait } = setup({ open: true });

    expect(popper()?.style.opacity).toBe('0');

    wait(40);

    expect(popper()?.style.opacity).toBe('1');
    expect(popper()?.style.transition).toContain('opacity 250ms');
  });

  it('should stay until it has faded out, without reacting to clicks', () => {
    const { popper, toggle, wait } = setup();

    toggle(true);
    wait(400);

    expect(popper()?.hasAttribute('inert')).toBe(false);

    toggle(false);

    expect(popper()?.style.opacity).toBe('0');
    expect(popper()?.hasAttribute('inert')).toBe(true);

    wait(400);

    expect(popper()).toBeNull();
  });

  it('should keep its content when it reopens before it has faded out', () => {
    const { content, popper, toggle, wait } = setup({ open: true });

    wait(400);
    content()!.value = 'typed';
    toggle(false);
    wait(100);
    toggle(true);
    wait(1000);

    expect(content()?.value).toBe('typed');
    expect(popper()?.hasAttribute('inert')).toBe(false);
    expect(popper()?.style.opacity).toBe('1');
  });

  it('should follow the duration and easing of fadeProps', () => {
    const { popper, toggle, wait } = setup({
      fadeProps: {
        duration: { enter: 80, exit: 600 },
        easing: { enter: 'linear', exit: 'ease-in' },
      },
      open: true,
    });

    wait(40);
    expect(popper()?.style.transition).toContain('opacity 80ms linear');

    wait(400);
    toggle(false);
    expect(popper()?.style.transition).toContain('opacity 600ms ease-in');

    wait(500);
    expect(popper()).not.toBeNull();

    wait(200);
    expect(popper()).toBeNull();
  });

  it('should call every callback of fadeProps', () => {
    const calls: string[] = [];
    const log =
      (name: string) =>
      (element: HTMLElement): void => {
        calls.push(`${name}:${element.hasAttribute('mznPopper')}`);
      };
    const { toggle, wait } = setup({
      fadeProps: {
        onEnter: log('enter'),
        onEntered: log('entered'),
        onEntering: log('entering'),
        onExit: log('exit'),
        onExited: log('exited'),
        onExiting: log('exiting'),
      },
    });

    toggle(true);
    wait(400);
    toggle(false);
    wait(400);

    expect(calls).toEqual([
      'enter:true',
      'entering:true',
      'entered:true',
      'exit:true',
      'exiting:true',
      'exited:true',
    ]);
  });

  it('should stay mounted but hidden with keepMount', () => {
    const { popper, toggle, wait } = setup({ fadeProps: { keepMount: true } });

    expect(popper()).toBeNull();

    toggle(true);
    wait(400);
    toggle(false);
    wait(400);

    expect(popper()?.style.visibility).toBe('hidden');
  });

  it('should be mounted before it first opens with lazyMount off', () => {
    const { popper } = setup({
      fadeProps: { keepMount: true, lazyMount: false },
    });

    expect(popper()?.style.visibility).toBe('hidden');
  });

  it('should leave nothing running when destroyed while fading out', () => {
    const onExited = jest.fn();
    const { fixture, toggle, wait } = setup({
      fadeProps: { onExited },
      open: true,
    });

    wait(400);
    toggle(false);
    fixture.destroy();
    jest.advanceTimersByTime(1000);

    expect(onExited).not.toHaveBeenCalled();
  });
});
