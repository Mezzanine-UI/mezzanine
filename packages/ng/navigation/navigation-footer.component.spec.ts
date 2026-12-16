import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { MznNavigationFooter } from './navigation-footer.component';

@Component({
  standalone: true,
  imports: [MznNavigationFooter],
  template: `
    <footer mznNavigationFooter>
      <button icons type="button">Help</button>
    </footer>
  `,
})
class TestHostComponent {}

describe('MznNavigationFooter', () => {
  const original = window.ResizeObserver;

  afterEach(() => {
    window.ResizeObserver = original;
  });

  // The user menu's max-width subtracts --icons-width, as in React.
  it('exposes the measured icons width as --icons-width', () => {
    let notify: () => void = () => {};
    const observe = jest.fn();
    const disconnect = jest.fn();

    window.ResizeObserver = class {
      constructor(callback: () => void) {
        notify = callback;
      }
      disconnect = disconnect;
      observe = observe;
      unobserve = jest.fn();
    } as unknown as typeof ResizeObserver;

    const fixture = TestBed.createComponent(TestHostComponent);

    fixture.detectChanges();

    const footer = fixture.nativeElement.querySelector('footer') as HTMLElement;
    const icons = footer.querySelector(
      '.mzn-navigation-footer__icons',
    ) as HTMLElement;

    expect(observe).toHaveBeenCalledWith(icons);
    expect(footer.style.getPropertyValue('--icons-width')).toBe('0px');

    Object.defineProperty(icons, 'offsetWidth', { value: 60 });
    notify();
    fixture.detectChanges();

    expect(footer.style.getPropertyValue('--icons-width')).toBe('60px');

    fixture.destroy();
    expect(disconnect).toHaveBeenCalled();
  });
});
