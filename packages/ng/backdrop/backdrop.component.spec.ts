import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { MznBackdrop } from './backdrop.component';

@Component({
  standalone: true,
  imports: [MznBackdrop],
  template: `
    <div
      mznBackdrop
      [open]="open"
      [variant]="variant"
      [disableCloseOnBackdropClick]="disableCloseOnBackdropClick"
      [disableScrollLock]="disableScrollLock"
      [disablePortal]="true"
      (backdropClick)="onBackdropClick()"
      (close)="onClose()"
      (closed)="onClosed()"
    >
      <div class="backdrop-content">Content</div>
    </div>
  `,
})
class TestHostComponent {
  open = false;
  variant: 'dark' | 'light' = 'dark';
  disableCloseOnBackdropClick = false;
  disableScrollLock = true;
  onBackdropClick = jest.fn();
  onClose = jest.fn();
  onClosed = jest.fn();
}

function createFixture(overrides: Partial<TestHostComponent> = {}): {
  fixture: ReturnType<typeof TestBed.createComponent<TestHostComponent>>;
  host: TestHostComponent;
  getHostElement: () => HTMLElement;
} {
  const fixture = TestBed.createComponent(TestHostComponent);
  const host = fixture.componentInstance;

  Object.assign(host, overrides);
  fixture.detectChanges();

  return {
    fixture,
    host,
    getHostElement: () =>
      fixture.nativeElement.querySelector('.mzn-backdrop') as HTMLElement,
  };
}

describe('MznBackdrop', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TestHostComponent, NoopAnimationsModule],
    });
  });

  it('should render with host class when open', () => {
    const { getHostElement } = createFixture({ open: true });

    expect(getHostElement()).toBeTruthy();
    expect(getHostElement().classList.contains('mzn-backdrop')).toBe(true);
  });

  it('should apply open class when open', () => {
    const { getHostElement } = createFixture({ open: true });

    expect(getHostElement().classList.contains('mzn-backdrop--open')).toBe(
      true,
    );
  });

  it('should only leave out the overlay while closed', () => {
    const { getHostElement } = createFixture({ open: false });
    const root = getHostElement();

    expect(root.getAttribute('aria-hidden')).toBe('true');
    expect(root.classList.contains('mzn-backdrop--open')).toBe(false);
    expect(root.querySelector('.mzn-backdrop__backdrop')).toBeNull();
    expect(
      root.querySelector('.mzn-backdrop__content .backdrop-content'),
    ).not.toBeNull();
  });

  it('should unmount the overlay once it has faded out', () => {
    jest.useFakeTimers();

    const { fixture, host, getHostElement } = createFixture({ open: true });
    const getOverlay = (): Element | null =>
      getHostElement().querySelector('.mzn-backdrop__backdrop');
    const settle = (ms: number): void => {
      jest.advanceTimersByTime(ms);
      fixture.detectChanges();
    };

    settle(1000);
    host.open = false;
    fixture.changeDetectorRef.markForCheck();
    settle(50);

    expect(getOverlay()).not.toBeNull();

    settle(1000);

    expect(getOverlay()).toBeNull();

    jest.useRealTimers();
  });

  it('should render backdrop overlay when open', () => {
    const { getHostElement } = createFixture({ open: true });

    expect(
      getHostElement().querySelector('.mzn-backdrop__backdrop'),
    ).toBeTruthy();
  });

  it('should apply dark variant by default', () => {
    const { getHostElement } = createFixture({ open: true });

    expect(
      getHostElement().querySelector('.mzn-backdrop__backdrop--dark'),
    ).toBeTruthy();
  });

  it('should apply light variant', () => {
    const { getHostElement } = createFixture({ open: true, variant: 'light' });

    expect(
      getHostElement().querySelector('.mzn-backdrop__backdrop--light'),
    ).toBeTruthy();
  });

  it('should render content', () => {
    const { getHostElement } = createFixture({ open: true });

    expect(getHostElement().querySelector('.backdrop-content')).toBeTruthy();
  });

  it.each([true, false])(
    'should not generate a box for its host (open: %s)',
    (open) => {
      const { fixture } = createFixture({ open });
      const backdropHost = fixture.nativeElement.querySelector(
        '[mznBackdrop]',
      ) as HTMLElement;

      expect(backdropHost.style.display).toBe('contents');
    },
  );

  it('should emit backdropClick, close and closed on backdrop click', () => {
    const { getHostElement, host } = createFixture({ open: true });
    const backdrop = getHostElement().querySelector(
      '.mzn-backdrop__backdrop',
    ) as HTMLElement;

    backdrop.click();

    expect(host.onBackdropClick).toHaveBeenCalledTimes(1);
    expect(host.onClose).toHaveBeenCalledTimes(1);
    expect(host.onClosed).toHaveBeenCalledTimes(1);
  });

  it('should not emit close or closed when disableCloseOnBackdropClick is true', () => {
    const { getHostElement, host } = createFixture({
      open: true,
      disableCloseOnBackdropClick: true,
    });
    const backdrop = getHostElement().querySelector(
      '.mzn-backdrop__backdrop',
    ) as HTMLElement;

    backdrop.click();

    expect(host.onBackdropClick).toHaveBeenCalledTimes(1);
    expect(host.onClose).not.toHaveBeenCalled();
    expect(host.onClosed).not.toHaveBeenCalled();
  });

  it('should put className and style on the root, not on the host', () => {
    @Component({
      imports: [MznBackdrop],
      template: `
        <div
          mznBackdrop
          className="custom"
          [disablePortal]="true"
          [style]="{ 'pointer-events': 'none' }"
        ></div>
      `,
    })
    class StyledHostComponent {}

    const fixture = TestBed.createComponent(StyledHostComponent);

    fixture.detectChanges();

    const host = fixture.nativeElement.querySelector('[mznBackdrop]');
    const root = host.querySelector('.mzn-backdrop');

    expect(root.classList.contains('custom')).toBe(true);
    expect(root.style.pointerEvents).toBe('none');
    expect(host.classList.contains('custom')).toBe(false);
    expect(host.style.pointerEvents).toBe('');
    expect(host.style.display).toBe('contents');
  });

  it('should keep the page locked while another backdrop is still open', () => {
    const first = createFixture({ disableScrollLock: false, open: true });
    const second = createFixture({ disableScrollLock: false, open: true });

    second.host.open = false;
    second.fixture.changeDetectorRef.markForCheck();
    second.fixture.detectChanges();
    second.fixture.destroy();

    expect(document.body.style.overflow).toBe('hidden');

    first.fixture.destroy();

    expect(document.body.style.overflow).toBe('');
  });
});
