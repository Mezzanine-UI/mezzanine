import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { MznModal } from './modal.component';
import { MznModalHeader } from './modal-header.component';
import { MznModalFooter } from './modal-footer.component';

@Component({
  standalone: true,
  imports: [MznModal, MznModalHeader, MznModalFooter],
  template: `
    <div
      mznModal
      [open]="open"
      [size]="size"
      [modalStatusType]="'info'"
      [disablePortal]="true"
      [showModalHeader]="true"
      [showModalFooter]="true"
      (closed)="onClose()"
    >
      <div mznModalHeader title="Test Title" supportingText="Supporting"></div>
      <div class="mzn-modal__body-container">
        <p>Body content</p>
      </div>
      <div mznModalFooter>
        <button class="cancel" (click)="onClose()">Cancel</button>
        <button class="confirm">Confirm</button>
      </div>
    </div>
  `,
})
class TestHostComponent {
  open = false;
  size: 'narrow' | 'regular' | 'tight' | 'wide' = 'regular';
  onClose(): void {
    this.open = false;
  }
}

@Component({
  standalone: true,
  imports: [MznModal],
  template: `
    <div
      mznModal
      [open]="true"
      [showDismissButton]="false"
      [disablePortal]="true"
    >
      <p>Minimal</p>
    </div>
  `,
})
class TestMinimalComponent {}

/** Dialog with two focusable children, driven by a signal. */
@Component({
  standalone: true,
  imports: [MznModal],
  template: `
    <div mznModal [open]="open()" [disablePortal]="true">
      <button type="button">first</button>
      <button type="button">last</button>
    </div>
  `,
})
class FocusModelHost {
  readonly open = signal(false);
}

/** Dialog whose first focusable is disabled by an ancestor fieldset. */
@Component({
  standalone: true,
  imports: [MznModal],
  template: `
    <div
      mznModal
      [open]="true"
      [disablePortal]="true"
      [showDismissButton]="false"
    >
      <fieldset disabled>
        <button type="button">inside-fieldset</button>
      </fieldset>
      <button type="button">outside-fieldset</button>
    </div>
  `,
})
class FieldsetFocusHost {}

/** Open dialog whose scroll lock is toggled by a signal. */
@Component({
  standalone: true,
  imports: [MznModal],
  template: `
    <div
      mznModal
      [disablePortal]="true"
      [disableScrollLock]="disableScrollLock()"
      [open]="true"
    >
      <p>Scroll lock</p>
    </div>
  `,
})
class ScrollLockHost {
  readonly disableScrollLock = signal(false);
}

/** Open dialog that records `close` and the deprecated `closed` twin. */
@Component({
  standalone: true,
  imports: [MznModal],
  template: `
    <div
      mznModal
      [container]="container"
      [open]="true"
      (close)="events.push('close')"
      (closed)="events.push('closed')"
    >
      <p>Close events</p>
    </div>
  `,
})
class CloseEventsHost {
  readonly container = document.createElement('div');
  events: string[] = [];
}

function createFixture<T>(component: new () => T): {
  fixture: ReturnType<typeof TestBed.createComponent<T>>;
  host: T;
} {
  const fixture = TestBed.createComponent(component);

  fixture.detectChanges();

  return { fixture, host: fixture.componentInstance };
}

describe('MznModal', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [NoopAnimationsModule, TestHostComponent, TestMinimalComponent],
    });
  });

  it('should not render dialog when closed', () => {
    createFixture(TestHostComponent);

    expect(document.querySelector('[role="dialog"]')).toBeNull();
  });

  it('should render dialog when open', () => {
    const { fixture, host } = createFixture(TestHostComponent);

    host.open = true;
    fixture.changeDetectorRef.markForCheck();
    fixture.detectChanges();
    fixture.detectChanges();

    const dialog = fixture.nativeElement.querySelector('[role="dialog"]');

    expect(dialog).toBeTruthy();
  });

  it('should apply size class', () => {
    const { fixture, host } = createFixture(TestHostComponent);

    host.open = true;
    host.size = 'wide';
    fixture.changeDetectorRef.markForCheck();
    fixture.detectChanges();
    fixture.detectChanges();

    const dialog = fixture.nativeElement.querySelector('[role="dialog"]');

    expect(dialog).toBeTruthy();
    expect(dialog.classList.contains('mzn-modal--wide')).toBe(true);
  });

  it('should render header title', () => {
    const { fixture, host } = createFixture(TestHostComponent);

    host.open = true;
    fixture.changeDetectorRef.markForCheck();
    fixture.detectChanges();
    fixture.detectChanges();

    const title = fixture.nativeElement.querySelector(
      '.mzn-modal__header__title',
    );

    expect(title).toBeTruthy();
    expect(title?.textContent).toContain('Test Title');
  });

  it('should render close button by default', () => {
    const { fixture, host } = createFixture(TestHostComponent);

    host.open = true;
    fixture.changeDetectorRef.markForCheck();
    fixture.detectChanges();
    fixture.detectChanges();

    const closeBtn = fixture.nativeElement.querySelector('[mznClearActions]');

    expect(closeBtn).toBeTruthy();
  });

  it('should hide close button when showDismissButton is false', () => {
    const { fixture } = createFixture(TestMinimalComponent);

    fixture.detectChanges();

    const closeBtn = fixture.nativeElement.querySelector('[mznClearActions]');

    expect(closeBtn).toBeFalsy();
  });

  it('should render footer content', () => {
    const { fixture, host } = createFixture(TestHostComponent);

    host.open = true;
    fixture.changeDetectorRef.markForCheck();
    fixture.detectChanges();
    fixture.detectChanges();

    const confirmBtn = fixture.nativeElement.querySelector('.confirm');

    expect(confirmBtn).toBeTruthy();
    expect(confirmBtn?.textContent).toContain('Confirm');
  });
  describe('dialog semantics', () => {
    it('should mark the open dialog as modal', () => {
      const { fixture, host } = createFixture(TestHostComponent);

      host.open = true;
      fixture.changeDetectorRef.markForCheck();
      fixture.detectChanges();

      const dialog = document.querySelector<HTMLElement>('[role="dialog"]')!;

      // role="dialog" alone does not tell assistive technology that the content
      // behind the dialog is inert.
      expect(dialog.getAttribute('aria-modal')).toBe('true');
    });

    it('should label the dialog by the header title (#497)', () => {
      const { fixture, host } = createFixture(TestHostComponent);

      host.open = true;
      fixture.changeDetectorRef.markForCheck();
      fixture.detectChanges();

      const dialog = document.querySelector<HTMLElement>('[role="dialog"]')!;
      const titleId = dialog.getAttribute('aria-labelledby');

      expect(titleId).toBeTruthy();
      expect(document.getElementById(titleId!)?.textContent?.trim()).toBe(
        'Test Title',
      );
    });

    it('should not set aria-labelledby without a header', () => {
      const { fixture } = createFixture(TestMinimalComponent);

      fixture.detectChanges();

      const dialog = document.querySelector<HTMLElement>('[role="dialog"]')!;

      expect(dialog.hasAttribute('aria-labelledby')).toBe(false);
    });

    it('should not render a dialog at all while closed', () => {
      createFixture(TestHostComponent);

      expect(document.querySelector('[role="dialog"]')).toBeNull();
    });
  });
  describe('disableScrollLock', () => {
    afterEach(() => {
      document.body.style.overflow = '';
    });

    it('should lock body scroll by default', () => {
      const fixture = TestBed.createComponent(ScrollLockHost);

      fixture.detectChanges();

      expect(document.body.style.overflow).toBe('hidden');

      fixture.destroy();
    });

    it('should forward disableScrollLock to the backdrop', () => {
      const fixture = TestBed.createComponent(ScrollLockHost);

      fixture.componentInstance.disableScrollLock.set(true);
      fixture.detectChanges();

      expect(document.body.style.overflow).not.toBe('hidden');
      expect(
        fixture.nativeElement
          .querySelector('[mznModal]')
          .hasAttribute('disablescrolllock'),
      ).toBe(false);

      fixture.destroy();
    });
  });

  describe('focus model', () => {
    function wrapperOf(): HTMLElement {
      return document.querySelector<HTMLElement>(
        '.mzn-modal__content-wrapper',
      )!;
    }

    function focusablesOf(): HTMLButtonElement[] {
      return Array.from(
        wrapperOf().querySelectorAll<HTMLButtonElement>('button'),
      );
    }

    it('should move focus into the dialog when it opens', async () => {
      TestBed.configureTestingModule({
        imports: [NoopAnimationsModule, FocusModelHost],
      });

      const fixture = TestBed.createComponent(FocusModelHost);

      fixture.detectChanges();

      const outside = document.createElement('button');

      outside.textContent = 'outside';
      document.body.appendChild(outside);
      outside.focus();

      expect(document.activeElement).toBe(outside);

      fixture.componentInstance.open.set(true);
      fixture.detectChanges();
      await Promise.resolve();

      expect(document.activeElement?.textContent).toBe('first');

      outside.remove();
    });

    it('should restore focus to the previously focused element on close', async () => {
      TestBed.configureTestingModule({
        imports: [NoopAnimationsModule, FocusModelHost],
      });

      const fixture = TestBed.createComponent(FocusModelHost);

      fixture.detectChanges();

      const trigger = document.createElement('button');

      trigger.textContent = 'trigger';
      document.body.appendChild(trigger);
      trigger.focus();

      fixture.componentInstance.open.set(true);
      fixture.detectChanges();
      await Promise.resolve();

      expect(document.activeElement?.textContent).toBe('first');

      fixture.componentInstance.open.set(false);
      fixture.detectChanges();

      expect(document.activeElement).toBe(trigger);

      trigger.remove();
    });

    it('should cycle Tab from the last focusable back to the first', async () => {
      TestBed.configureTestingModule({
        imports: [NoopAnimationsModule, FocusModelHost],
      });

      const fixture = TestBed.createComponent(FocusModelHost);

      fixture.componentInstance.open.set(true);
      fixture.detectChanges();
      await Promise.resolve();

      const focusable = focusablesOf();

      focusable[focusable.length - 1].focus();
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab' }));

      expect(document.activeElement).toBe(focusable[0]);
    });

    it('should cycle Shift+Tab from the first focusable back to the last', async () => {
      TestBed.configureTestingModule({
        imports: [NoopAnimationsModule, FocusModelHost],
      });

      const fixture = TestBed.createComponent(FocusModelHost);

      fixture.componentInstance.open.set(true);
      fixture.detectChanges();
      await Promise.resolve();

      const focusable = focusablesOf();

      focusable[0].focus();
      document.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'Tab', shiftKey: true }),
      );

      expect(document.activeElement).toBe(focusable[focusable.length - 1]);
    });

    it('should pull focus back in when it has escaped the dialog', async () => {
      TestBed.configureTestingModule({
        imports: [NoopAnimationsModule, FocusModelHost],
      });

      const fixture = TestBed.createComponent(FocusModelHost);

      fixture.componentInstance.open.set(true);
      fixture.detectChanges();
      await Promise.resolve();

      const outside = document.createElement('button');

      outside.textContent = 'outside';
      document.body.appendChild(outside);
      outside.focus();

      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab' }));

      expect(document.activeElement?.textContent).toBe('first');

      outside.remove();
    });

    it('should skip controls disabled by an ancestor fieldset on Tab', async () => {
      TestBed.configureTestingModule({
        imports: [NoopAnimationsModule, FieldsetFocusHost],
      });

      const fixture = TestBed.createComponent(FieldsetFocusHost);

      fixture.detectChanges();
      await Promise.resolve();

      (document.activeElement as HTMLElement | null)?.blur();
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab' }));

      expect(document.activeElement?.textContent).toBe('outside-fieldset');
    });

    describe('without scrolling the page (#534)', () => {
      /**
       * jsdom never scrolls, so the contract is pinned on the call itself: every
       * focus the trap moves must pass `preventScroll`. The spy is installed
       * after test setup so only the trap's own calls are recorded.
       */
      function spyOnFocus(): jest.SpyInstance {
        return jest.spyOn(HTMLElement.prototype, 'focus');
      }

      function expectEveryFocusToPreventScroll(spy: jest.SpyInstance): void {
        expect(spy).toHaveBeenCalled();
        spy.mock.calls.forEach(([options]) => {
          expect(options).toEqual({ preventScroll: true });
        });
      }

      afterEach(() => {
        jest.restoreAllMocks();
      });

      it('should move focus in on open and restore it on close with preventScroll', async () => {
        TestBed.configureTestingModule({
          imports: [NoopAnimationsModule, FocusModelHost],
        });

        const fixture = TestBed.createComponent(FocusModelHost);

        fixture.detectChanges();

        const trigger = document.createElement('button');

        trigger.textContent = 'trigger';
        document.body.appendChild(trigger);
        trigger.focus();

        const openSpy = spyOnFocus();

        fixture.componentInstance.open.set(true);
        fixture.detectChanges();
        await Promise.resolve();

        expect(document.activeElement?.textContent).toBe('first');
        expectEveryFocusToPreventScroll(openSpy);
        openSpy.mockRestore();

        const closeSpy = spyOnFocus();

        fixture.componentInstance.open.set(false);
        fixture.detectChanges();

        expect(document.activeElement).toBe(trigger);
        expectEveryFocusToPreventScroll(closeSpy);

        trigger.remove();
      });

      it('should wrap Tab and Shift+Tab with preventScroll', async () => {
        TestBed.configureTestingModule({
          imports: [NoopAnimationsModule, FocusModelHost],
        });

        const fixture = TestBed.createComponent(FocusModelHost);

        fixture.componentInstance.open.set(true);
        fixture.detectChanges();
        await Promise.resolve();

        const focusable = focusablesOf();

        focusable[focusable.length - 1].focus();

        const tabSpy = spyOnFocus();

        document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab' }));

        expect(document.activeElement).toBe(focusable[0]);
        expectEveryFocusToPreventScroll(tabSpy);
        tabSpy.mockRestore();

        const shiftTabSpy = spyOnFocus();

        document.dispatchEvent(
          new KeyboardEvent('keydown', { key: 'Tab', shiftKey: true }),
        );

        expect(document.activeElement).toBe(focusable[focusable.length - 1]);
        expectEveryFocusToPreventScroll(shiftTabSpy);
      });

      it('should pin focus on an empty dialog with preventScroll', async () => {
        TestBed.configureTestingModule({
          imports: [NoopAnimationsModule, TestMinimalComponent],
        });

        const fixture = TestBed.createComponent(TestMinimalComponent);

        fixture.detectChanges();
        await Promise.resolve();

        const spy = spyOnFocus();

        document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab' }));

        expectEveryFocusToPreventScroll(spy);
      });
    });
  });

  describe('close output and container', () => {
    let fixture: ReturnType<typeof TestBed.createComponent<CloseEventsHost>>;
    let host: CloseEventsHost;

    beforeEach(() => {
      ({ fixture, host } = createFixture(CloseEventsHost));
      document.body.appendChild(host.container);
      fixture.detectChanges();
    });

    afterEach(() => {
      host.container.remove();
    });

    it('should render the backdrop inside the container input', () => {
      expect(host.container.querySelector('[role="dialog"]')).toBeTruthy();
    });

    it('should emit close and closed when the dismiss button is clicked', () => {
      (
        host.container.querySelector('.mzn-modal__close-icon') as HTMLElement
      ).click();

      expect(host.events).toEqual(['close', 'closed']);
    });

    it('should emit close and closed when the backdrop is clicked', () => {
      (
        host.container.querySelector('.mzn-backdrop__backdrop') as HTMLElement
      ).click();

      expect(host.events).toEqual(['close', 'closed']);
    });

    it('should emit close and closed on Escape', () => {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));

      expect(host.events).toEqual(['close', 'closed']);
    });
  });
});
