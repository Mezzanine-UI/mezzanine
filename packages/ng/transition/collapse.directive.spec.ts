import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MznCollapse } from './collapse.directive';
import { getAutoSizeDuration } from './transition-utils';

const CONTENT_HEIGHT = 100;
const AUTO_DURATION = getAutoSizeDuration(CONTENT_HEIGHT);

@Component({
  imports: [MznCollapse],
  template: `
    <div
      mznCollapse
      class="consumer"
      [appear]="appear"
      [collapsedHeight]="collapsedHeight()"
      [delay]="delay"
      [duration]="duration"
      [in]="open()"
      (onEntered)="events.push('entered')"
      (onExited)="events.push('exited')"
    >
      <p>content</p>
    </div>
  `,
})
class CollapseHostComponent {
  appear = true;
  readonly collapsedHeight = signal<string | number>(0);
  delay = 0;
  duration: 'auto' | number = 'auto';
  readonly events: string[] = [];
  readonly open = signal(false);
}

function setup(
  overrides: { open?: boolean } & Partial<
    Pick<CollapseHostComponent, 'appear' | 'delay' | 'duration'>
  > = {},
): {
  fixture: ComponentFixture<CollapseHostComponent>;
  host: CollapseHostComponent;
  root: HTMLElement;
  toggle: (open: boolean) => void;
  wait: (ms: number) => void;
} {
  const fixture = TestBed.createComponent(CollapseHostComponent);
  const host = fixture.componentInstance;
  const { open = false, ...rest } = overrides;

  Object.assign(host, rest);
  host.open.set(open);
  fixture.detectChanges();

  return {
    fixture,
    host,
    root: fixture.nativeElement.querySelector('[mznCollapse]') as HTMLElement,
    toggle: (value): void => {
      host.open.set(value);
      fixture.detectChanges();
    },
    wait: (ms): void => {
      jest.advanceTimersByTime(ms);
      fixture.detectChanges();
    },
  };
}

describe('MznCollapse (as React)', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    jest
      .spyOn(HTMLElement.prototype, 'clientHeight', 'get')
      .mockReturnValue(CONTENT_HEIGHT);
  });

  afterEach(() => {
    jest.restoreAllMocks();
    jest.useRealTimers();
  });

  it('should be the animated root itself, so a class on it reaches that root', () => {
    const { root } = setup();

    expect(root.style.display).not.toBe('contents');
    expect(root.classList.contains('consumer')).toBe(true);
    expect(root.style.minHeight).toBe('0px');
    expect(root.style.overflow).toBe('hidden');
    expect((root.firstElementChild as HTMLElement).style.display).toBe('flex');
  });

  it('should take no room and be hidden while collapsed from the start', () => {
    const { root } = setup();

    expect(root.style.height).toBe('0px');
    expect(root.style.visibility).toBe('hidden');
  });

  it('should animate to the content height, then let it grow freely', () => {
    const { host, root, toggle, wait } = setup();

    toggle(true);

    expect(root.style.height).toBe(`${CONTENT_HEIGHT}px`);
    expect(root.style.transition).toContain(`height ${AUTO_DURATION}ms`);
    expect(root.style.overflow).toBe('hidden');
    expect(root.style.visibility).toBe('');
    expect(host.events).toEqual([]);

    wait(AUTO_DURATION);

    expect(root.style.height).toBe('auto');
    expect(root.style.transition).toBe('');
    expect(root.style.overflow).toBe('visible');
    expect(host.events).toEqual(['entered']);
  });

  it('should animate when it starts open', () => {
    const { host, root, wait } = setup({ open: true });

    expect(root.style.height).toBe(`${CONTENT_HEIGHT}px`);
    expect(root.style.transition).toContain('height');

    wait(AUTO_DURATION);

    expect(host.events).toEqual(['entered']);
  });

  it('should start settled when appear is false', () => {
    const { root } = setup({ appear: false, open: true });

    expect(root.style.transition).toBe('');
    expect(root.style.overflow).toBe('visible');
  });

  it('should emit exited only once the exit has finished', () => {
    const { host, root, toggle, wait } = setup({ appear: false, open: true });

    toggle(false);

    expect(root.style.height).toBe('0px');
    expect(root.style.visibility).toBe('');

    wait(AUTO_DURATION - 1);

    expect(host.events).toEqual([]);

    wait(1);

    expect(host.events).toEqual(['exited']);
    expect(root.style.visibility).toBe('hidden');
  });

  it('should not report the run it interrupted', () => {
    const { host, toggle, wait } = setup({ appear: false, open: true });

    toggle(false);
    wait(AUTO_DURATION / 2);
    toggle(true);
    wait(AUTO_DURATION * 2);

    expect(host.events).toEqual(['entered']);
  });

  it('should wait for the delay and a fixed duration', () => {
    const { host, toggle, wait } = setup({ delay: 50, duration: 200 });

    toggle(true);
    wait(249);

    expect(host.events).toEqual([]);

    wait(1);

    expect(host.events).toEqual(['entered']);
  });

  it('should keep collapsedHeight visible and follow its changes', () => {
    const { fixture, host, root } = setup();

    host.collapsedHeight.set('48px');
    fixture.detectChanges();

    expect(root.style.height).toBe('48px');
    expect(root.style.minHeight).toBe('48px');
    expect(root.style.visibility).toBe('');
  });
});
