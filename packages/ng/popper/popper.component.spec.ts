import { Component, ElementRef, viewChild } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { MznPopper } from './popper.component';

@Component({
  standalone: true,
  imports: [MznPopper],
  template: `
    <button #anchor>Anchor</button>
    <div
      mznPopper
      [anchor]="anchorEl()"
      [open]="open"
      [placement]="placement"
      [offsetOptions]="offsetOptions"
    >
      <div class="popper-content">Popper Content</div>
    </div>
  `,
})
class TestHostComponent {
  readonly anchorEl = viewChild.required<ElementRef<HTMLElement>>('anchor');
  open = false;
  placement: 'bottom' | 'top' | 'left' | 'right' | 'bottom-start' = 'bottom';
  offsetOptions?: { mainAxis?: number };
}

@Component({
  standalone: true,
  imports: [MznPopper],
  template: `
    <section class="original-parent">
      <button #anchor>Anchor</button>
      <div
        mznPopper
        [anchor]="anchorEl()"
        [container]="container"
        [disablePortal]="disablePortal"
        [open]="true"
      >
        <div class="popper-content">Portalled</div>
      </div>
    </section>
  `,
})
class PortalHostComponent {
  readonly anchorEl = viewChild.required<ElementRef<HTMLElement>>('anchor');
  container: HTMLElement | null = null;
  disablePortal = true;
}

function createFixture(
  overrides: Partial<
    Pick<TestHostComponent, 'open' | 'placement' | 'offsetOptions'>
  > = {},
): {
  fixture: ReturnType<typeof TestBed.createComponent<TestHostComponent>>;
  host: TestHostComponent;
  getPopperElement: () => HTMLElement;
} {
  const fixture = TestBed.createComponent(TestHostComponent);
  const host = fixture.componentInstance;

  Object.assign(host, overrides);
  fixture.detectChanges();

  return {
    fixture,
    host,
    getPopperElement: () =>
      fixture.nativeElement.querySelector('[mznPopper]') as HTMLElement,
  };
}

describe('MznPopper', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [PortalHostComponent, TestHostComponent],
    });
  });

  it('should be hidden when open is false', () => {
    const { getPopperElement } = createFixture({ open: false });

    expect(getPopperElement().style.display).toBe('none');
  });

  describe('position', () => {
    const original = window.devicePixelRatio;

    afterEach(() => {
      Object.defineProperty(window, 'devicePixelRatio', {
        configurable: true,
        value: original,
      });
    });

    it.each([
      [1, 'translate(114px, 35px)', ''],
      [2, 'translate(114px, 34.5px)', 'transform'],
    ])(
      'should translate from the corner, snapped to a device pixel at %sx',
      (dpr, transform, willChange) => {
        Object.defineProperty(window, 'devicePixelRatio', {
          configurable: true,
          value: dpr,
        });

        const fixture = TestBed.createComponent(TestHostComponent);
        const popper = fixture.debugElement.query(By.directive(MznPopper));
        const { style } = popper.nativeElement as HTMLElement;

        popper.componentInstance.floatingX.set(114.234375);
        popper.componentInstance.floatingY.set(34.6);
        fixture.detectChanges();

        expect(style.top).toBe('0px');
        expect(style.left).toBe('0px');
        expect(style.transform).toBe(transform);
        expect(style.willChange ?? '').toBe(willChange);
      },
    );
  });

  it('should be visible when open is true', () => {
    const { getPopperElement } = createFixture({ open: true });
    const el = getPopperElement();

    expect(el.style.display).not.toBe('none');
  });

  it('should set data-popper-placement attribute', () => {
    const { getPopperElement } = createFixture({
      open: true,
      placement: 'bottom',
    });

    expect(
      getPopperElement().getAttribute('data-popper-placement'),
    ).toBeTruthy();
  });

  it('should render content inside popper', () => {
    const { getPopperElement } = createFixture({ open: true });

    expect(getPopperElement().querySelector('.popper-content')).toBeTruthy();
  });

  it('should update when open changes', () => {
    const { fixture, host, getPopperElement } = createFixture({ open: false });

    expect(getPopperElement().style.display).toBe('none');

    host.open = true;
    fixture.changeDetectorRef.markForCheck();
    fixture.detectChanges();
    fixture.detectChanges();

    expect(getPopperElement().style.display).not.toBe('none');
  });

  it('should clean up on destroy', () => {
    const { fixture } = createFixture({ open: true });

    expect(() => fixture.destroy()).not.toThrow();
  });
  describe('portal (opt-in)', () => {
    const popperOf = (): HTMLElement =>
      document.querySelector('[mznPopper]') as HTMLElement;

    afterEach(() => {
      document.getElementById('mzn-portal-container')?.replaceChildren();
    });

    it('should render in place by default', () => {
      const fixture = TestBed.createComponent(PortalHostComponent);

      fixture.detectChanges();

      expect(popperOf().parentElement?.classList).toContain('original-parent');
    });

    it('should move into the Mezzanine portal container when disablePortal is false', () => {
      const fixture = TestBed.createComponent(PortalHostComponent);

      fixture.componentInstance.disablePortal = false;
      fixture.detectChanges();

      expect(popperOf().parentElement?.id).toBe('mzn-portal-container');
    });

    it('should honour a custom container and return in place when portalling is turned off', () => {
      const fixture = TestBed.createComponent(PortalHostComponent);
      const custom = document.createElement('div');

      document.body.appendChild(custom);
      fixture.componentInstance.container = custom;
      fixture.componentInstance.disablePortal = false;
      fixture.detectChanges();

      expect(popperOf().parentElement).toBe(custom);

      fixture.componentInstance.disablePortal = true;
      fixture.changeDetectorRef.markForCheck();
      fixture.detectChanges();

      expect(popperOf().parentElement?.classList).toContain('original-parent');
      custom.remove();
    });

    it('should leave removal to Angular when it never portalled', () => {
      const fixture = TestBed.createComponent(PortalHostComponent);

      fixture.detectChanges();

      const host = popperOf();
      const removeSpy = jest.spyOn(Element.prototype, 'remove');

      fixture.destroy();

      // In place, Angular decides when the host goes (e.g. after a leave
      // animation); the popper must not pull it out of the DOM itself.
      expect(removeSpy.mock.contexts).not.toContain(host);
      removeSpy.mockRestore();
    });

    it('should leave nothing behind in the portal container when destroyed', () => {
      const fixture = TestBed.createComponent(PortalHostComponent);

      fixture.componentInstance.disablePortal = false;
      fixture.detectChanges();
      fixture.destroy();

      expect(
        document.querySelector('#mzn-portal-container [mznPopper]'),
      ).toBeNull();
    });
  });
});
