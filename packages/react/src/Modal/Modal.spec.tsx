import { use } from 'react';
import { hydrateRoot } from 'react-dom/client';
import { ModalSize, modalClasses as classes } from '@mezzanine-ui/core/modal';
import {
  act,
  cleanup,
  cleanupHook,
  fireEvent,
  render,
  renderHook,
  waitFor,
} from '../../__test-utils__';
import { createRef } from 'react';
import { ModalControl, ModalControlContext } from './ModalControl';
import Modal, { ModalProps, ModalStatusType } from '.';
import ModalHeader from './ModalHeader';
import { createWrapper } from '../../__test-utils__/render';

function getOverlayElement(container: HTMLElement = document.body) {
  return container?.querySelector('.mzn-backdrop');
}

function getModalElement(container: HTMLElement = document.body) {
  return getOverlayElement(container)?.querySelector('.mzn-modal');
}

window.scrollTo = jest.fn();

describe('<Modal />', () => {
  afterEach(() => {
    cleanup();
    cleanupHook();
  });

  afterAll(() => {
    jest.clearAllMocks();
  });

  describe('ref', () => {
    it('should forward ref to the content wrapper', () => {
      const ref = createRef<HTMLDivElement>();

      render(<Modal ref={ref} open modalType="standard" />);

      // Scale clones its child with its own ref, so a ref placed directly on
      // that child was dropped. Routing it through Scale — which composes the
      // ref it is given — makes the forwarded ref reach the DOM node.
      expect(ref.current).toBeInstanceOf(HTMLDivElement);
      expect(
        ref.current?.classList.contains('mzn-modal__content-wrapper'),
      ).toBe(true);
    });
  });

  it('should provide modal control', () => {
    const modalControl: ModalControl = {
      loading: true,
      modalStatusType: 'error',
    };
    const props: ModalProps = {
      ...modalControl,
      disablePortal: true,
      modalType: 'standard',
      open: true,
    };

    const { result } = renderHook(() => use(ModalControlContext), {
      wrapper: createWrapper(Modal, props),
    });

    expect(result.current).toMatchObject(modalControl);
  });

  it('should render children', () => {
    render(
      <Modal open modalType="standard">
        foo
      </Modal>,
    );

    const modalElement = getModalElement()!;

    expect(modalElement).toBeInstanceOf(Node);
    expect(modalElement.textContent).toBe('foo');
  });

  it('should bind host class and append className from prop to modal element', () => {
    const className = 'foo';

    render(
      <Modal className={className} open modalType="standard">
        foo
      </Modal>,
    );

    const modalElement = getModalElement()!;

    expect(modalElement.classList.contains(className)).toBeTruthy();
  });

  describe('prop: fullScreen', () => {
    function testBindFullScreenClass(fullScreen: boolean) {
      const modalElement = getModalElement()!;

      expect(modalElement.classList.contains('mzn-modal--full-screen')).toBe(
        fullScreen,
      );
    }

    it('should render fullScreen=false by default', () => {
      render(<Modal open modalType="standard" />);

      testBindFullScreenClass(false);
    });

    [false, true].forEach((fullScreen) => {
      const message = fullScreen
        ? 'should bind full screen class'
        : 'should not bind full screen class';

      it(message, () => {
        render(<Modal open fullScreen={fullScreen} modalType="standard" />);

        testBindFullScreenClass(fullScreen);
      });
    });
  });

  describe('prop: severity', () => {
    function testBindSeverityClass(severity: ModalStatusType) {
      const modalElement = getModalElement()!;

      expect(
        modalElement.classList.contains(`mzn-modal--${severity}`),
      ).toBeTruthy();
    }

    it('should render severity="info" by default', () => {
      render(<Modal open modalType="standard" />);

      testBindSeverityClass('info');
    });

    const severities: ModalStatusType[] = ['info', 'success', 'warning'];

    severities.forEach((severity) => {
      it(`should bind ${severity} class`, () => {
        render(<Modal open modalStatusType={severity} modalType="standard" />);

        testBindSeverityClass(severity);
      });
    });
  });

  describe('prop: size', () => {
    const sizes: ModalSize[] = ['tight', 'narrow', 'regular', 'wide'];

    sizes.forEach((size) => {
      it(`should bind ${size} class if size="${size}"`, () => {
        render(<Modal open size={size} modalType="standard" />);

        const rootElement = document.body.querySelector('.mzn-backdrop')!;
        const modalElement = rootElement.querySelector('.mzn-modal')!;

        expect(modalElement.classList.contains(classes.size(size))).toBe(true);
      });
    });
  });

  describe('close icon', () => {
    it('should bind close icon class when showDismissButton=true', () => {
      render(<Modal open showDismissButton modalType="standard" />);

      const modalElement = getModalElement()!;
      const closeIconElement = modalElement.querySelector(
        `.${classes.closeIcon}`,
      );

      expect(
        modalElement.classList.contains('mzn-modal--close-icon'),
      ).toBeTruthy();
      expect(closeIconElement).toBeTruthy();
      expect(
        closeIconElement!.classList.contains('mzn-modal__close-icon'),
      ).toBeTruthy();

      const iconElement = closeIconElement!.querySelector('[data-icon-name]');
      expect(iconElement).toBeTruthy();
    });

    it('should fire onClose while close icon clicked', () => {
      const onClose = jest.fn();

      render(
        <Modal open onClose={onClose} showDismissButton modalType="standard" />,
      );

      const modalElement = getModalElement()!;
      const closeIconElement = modalElement.querySelector(
        `.${classes.closeIcon}`,
      );

      fireEvent.click(closeIconElement!);

      expect(onClose).toHaveBeenCalledTimes(1);
    });

    it('should render dismiss button when showDismissButton=true', () => {
      render(<Modal showDismissButton open modalType="standard" />);

      const modalElement = getModalElement()!;
      const closeIcon = modalElement.querySelector(`.${classes.closeIcon}`);

      expect(
        modalElement.classList.contains('mzn-modal--close-icon'),
      ).toBeTruthy();
      expect(closeIcon).toBeTruthy();
    });

    it('should render dismiss button by default (showDismissButton defaults to true)', () => {
      render(<Modal open modalType="standard" />);

      const modalElement = getModalElement()!;
      const closeIcon = modalElement.querySelector(`.${classes.closeIcon}`);

      expect(
        modalElement.classList.contains('mzn-modal--close-icon'),
      ).toBeTruthy();
      expect(closeIcon).toBeTruthy();
    });

    it('should not render dismiss button when showDismissButton=false', () => {
      render(<Modal open modalType="standard" showDismissButton={false} />);

      const modalElement = getModalElement()!;
      const closeIcon = modalElement.querySelector(`.${classes.closeIcon}`);

      expect(
        modalElement.classList.contains('mzn-modal--close-icon'),
      ).toBeFalsy();
      expect(closeIcon).toBeNull();
    });
  });

  describe('prop: modalType', () => {
    it('should render standard layout by default', () => {
      render(
        <Modal open modalType="standard">
          Content
        </Modal>,
      );

      const modalElement = getModalElement()!;
      const bodyContainer = modalElement.querySelector(
        `.${classes.modalBodyContainer}`,
      );

      expect(bodyContainer).toBeTruthy();
      expect(bodyContainer?.textContent).toBe('Content');
    });

    it('should render extendedSplit layout', () => {
      render(
        <Modal
          open
          modalType="extendedSplit"
          extendedSplitLeftSideContent={<div>Left content</div>}
          extendedSplitRightSideContent={<div>Right content</div>}
        />,
      );

      const modalElement = getModalElement()!;
      const splitContainer = modalElement.querySelector(
        `.${classes.modalBodyContainerExtendedSplit}`,
      );
      const leftContent = modalElement.querySelector(
        `.${classes.modalBodyContainerExtendedSplitLeft}`,
      );
      const rightContent = modalElement.querySelector(
        `.${classes.modalBodyContainerExtendedSplitRight}`,
      );

      expect(splitContainer).toBeTruthy();
      expect(leftContent?.textContent).toContain('Left content');
      expect(rightContent?.textContent).toContain('Right content');
    });
  });

  describe('prop: showModalHeader', () => {
    it('should not render header by default', () => {
      render(<Modal open modalType="standard" />);

      const modalElement = getModalElement()!;
      const header = modalElement.querySelector(`.${classes.modalHeader}`);

      expect(header).toBeNull();
    });

    it('should render header when showModalHeader=true', () => {
      render(
        <Modal open modalType="standard" showModalHeader title="Test Title" />,
      );

      const modalElement = getModalElement()!;
      const header = modalElement.querySelector(`.${classes.modalHeader}`);

      expect(header).toBeTruthy();
      expect(header?.textContent).toContain('Test Title');
    });
  });

  describe('prop: showModalFooter', () => {
    it('should not render footer by default', () => {
      render(<Modal open modalType="standard" />);

      const modalElement = getModalElement()!;
      const footer = modalElement.querySelector(`.${classes.modalFooter}`);

      expect(footer).toBeNull();
    });

    it('should render footer when showModalFooter=true', () => {
      render(
        <Modal
          open
          modalType="standard"
          showModalFooter
          confirmText="Confirm"
          showCancelButton={false}
        />,
      );

      const modalElement = getModalElement()!;
      const footer = modalElement.querySelector(`.${classes.modalFooter}`);

      expect(footer).toBeTruthy();
      expect(footer?.textContent).toContain('Confirm');
    });

    it('should render footer in extendedSplit layout inside left content', () => {
      render(
        <Modal
          open
          modalType="extendedSplit"
          showModalFooter
          confirmText="Confirm"
          showCancelButton={false}
          extendedSplitLeftSideContent={<div>Left</div>}
          extendedSplitRightSideContent={<div>Right</div>}
        />,
      );

      const modalElement = getModalElement()!;
      const leftContent = modalElement.querySelector(
        `.${classes.modalBodyContainerExtendedSplitLeft}`,
      );
      const footer = leftContent?.querySelector(`.${classes.modalFooter}`);

      expect(footer).toBeTruthy();
    });
  });

  describe('prop: loading', () => {
    it('should pass loading state to modal control context', () => {
      const props: ModalProps = {
        loading: true,
        modalType: 'standard',
        open: true,
      };

      const { result } = renderHook(() => use(ModalControlContext), {
        wrapper: createWrapper(Modal, props),
      });

      expect(result.current.loading).toBe(true);
    });
  });

  describe('prop: disableCloseOnBackdropClick', () => {
    it('should be false by default', () => {
      const onClose = jest.fn();
      render(<Modal open onClose={onClose} modalType="standard" />);

      const backdrop = document.querySelector('.mzn-backdrop__backdrop');
      fireEvent.click(backdrop!);

      expect(onClose).toHaveBeenCalled();
    });

    it('should prevent close on backdrop click when true', () => {
      const onClose = jest.fn();
      render(
        <Modal
          open
          onClose={onClose}
          disableCloseOnBackdropClick
          modalType="standard"
        />,
      );

      const backdrop = document.querySelector('.mzn-backdrop__backdrop');
      fireEvent.click(backdrop!);

      expect(onClose).not.toHaveBeenCalled();
    });

    it('should close modal when clicking backdrop area', () => {
      const onClose = jest.fn();
      render(
        <Modal open onClose={onClose} modalType="standard">
          <div>Modal content</div>
        </Modal>,
      );

      const backdrop = document.querySelector('.mzn-backdrop__backdrop');
      fireEvent.click(backdrop!);

      expect(onClose).toHaveBeenCalled();
    });

    it('should not close modal when clicking modal content itself', () => {
      const onClose = jest.fn();
      render(
        <Modal open onClose={onClose} modalType="standard">
          <div data-testid="modal-content">Modal content</div>
        </Modal>,
      );

      const modalContent = document.querySelector(
        '[data-testid="modal-content"]',
      );
      fireEvent.click(modalContent!);

      expect(onClose).not.toHaveBeenCalled();
    });

    it('should prevent close when clicking backdrop if disableCloseOnBackdropClick is true', () => {
      const onClose = jest.fn();
      render(
        <Modal
          disableCloseOnBackdropClick
          onClose={onClose}
          open
          modalType="standard"
        >
          <div>Modal content</div>
        </Modal>,
      );

      const backdrop = document.querySelector('.mzn-backdrop__backdrop');
      fireEvent.click(backdrop!);

      expect(onClose).not.toHaveBeenCalled();
    });
  });

  describe('prop: onBackdropClick', () => {
    it('should call onBackdropClick when backdrop is clicked', () => {
      const onBackdropClick = jest.fn();
      render(
        <Modal open onBackdropClick={onBackdropClick} modalType="standard" />,
      );

      const backdrop = document.querySelector('.mzn-backdrop__backdrop');
      fireEvent.click(backdrop!);

      expect(onBackdropClick).toHaveBeenCalled();
    });

    it('should call onBackdropClick when backdrop is clicked', () => {
      const onBackdropClick = jest.fn();
      render(
        <Modal open onBackdropClick={onBackdropClick} modalType="standard">
          <div>Modal content</div>
        </Modal>,
      );

      const backdrop = document.querySelector('.mzn-backdrop__backdrop');
      fireEvent.click(backdrop!);

      expect(onBackdropClick).toHaveBeenCalled();
    });

    it('should not call onBackdropClick when modal content itself is clicked', () => {
      const onBackdropClick = jest.fn();
      render(
        <Modal open onBackdropClick={onBackdropClick} modalType="standard">
          <div data-testid="modal-content">Modal content</div>
        </Modal>,
      );

      const modalContent = document.querySelector(
        '[data-testid="modal-content"]',
      );
      fireEvent.click(modalContent!);

      expect(onBackdropClick).not.toHaveBeenCalled();
    });

    it('should call onBackdropClick even when disableCloseOnBackdropClick is true', () => {
      const onBackdropClick = jest.fn();
      const onClose = jest.fn();
      render(
        <Modal
          disableCloseOnBackdropClick
          onBackdropClick={onBackdropClick}
          onClose={onClose}
          open
          modalType="standard"
        >
          <div>Modal content</div>
        </Modal>,
      );

      const backdrop = document.querySelector('.mzn-backdrop__backdrop');
      fireEvent.click(backdrop!);

      expect(onBackdropClick).toHaveBeenCalled();
      expect(onClose).not.toHaveBeenCalled();
    });
  });

  describe('prop: container', () => {
    it('should render modal in custom container', () => {
      const container = document.createElement('div');
      document.body.appendChild(container);

      render(<Modal open container={container} modalType="standard" />);

      const modalInContainer = container.querySelector('.mzn-modal');
      expect(modalInContainer).toBeTruthy();

      document.body.removeChild(container);
    });
  });

  describe('prop: disablePortal', () => {
    it('should render in place when disablePortal=true', () => {
      const { container } = render(
        <Modal open disablePortal modalType="standard" />,
      );

      const modalInContainer = container.querySelector('.mzn-modal');
      expect(modalInContainer).toBeTruthy();
    });
  });

  describe('prop: disableScrollLock', () => {
    afterEach(() => {
      document.body.style.overflow = '';
    });

    it('should lock body scroll by default', () => {
      render(<Modal open modalType="standard" />);

      expect(document.body.style.overflow).toBe('hidden');
    });

    it('should forward disableScrollLock to the backdrop instead of the dialog', () => {
      render(<Modal disableScrollLock open modalType="standard" />);

      expect(document.body.style.overflow).not.toBe('hidden');
      expect(
        document
          .querySelector('[role="dialog"]')
          ?.hasAttribute('disablescrolllock'),
      ).toBe(false);
    });
  });

  describe('body container separator classes', () => {
    it('should not have separator classes initially for standard modal', () => {
      render(
        <Modal open modalType="standard">
          <div>Content</div>
        </Modal>,
      );

      const bodyContainer = document.querySelector(
        `.${classes.modalBodyContainer}`,
      ) as HTMLDivElement;

      expect(
        bodyContainer.classList.contains(
          classes.modalBodyContainerWithTopSeparator,
        ),
      ).toBe(false);
      expect(
        bodyContainer.classList.contains(
          classes.modalBodyContainerWithBottomSeparator,
        ),
      ).toBe(false);
    });

    it('should add top and bottom separator classes when scrolled into middle of content', async () => {
      render(
        <Modal open modalType="standard">
          <div>Content</div>
        </Modal>,
      );

      const bodyContainer = document.querySelector(
        `.${classes.modalBodyContainer}`,
      ) as HTMLDivElement;

      Object.defineProperty(bodyContainer, 'scrollTop', {
        configurable: true,
        value: 100,
      });
      Object.defineProperty(bodyContainer, 'scrollHeight', {
        configurable: true,
        value: 500,
      });
      Object.defineProperty(bodyContainer, 'clientHeight', {
        configurable: true,
        value: 300,
      });

      await act(async () => {
        fireEvent.scroll(bodyContainer);
      });

      expect(
        bodyContainer.classList.contains(
          classes.modalBodyContainerWithTopSeparator,
        ),
      ).toBe(true);
      expect(
        bodyContainer.classList.contains(
          classes.modalBodyContainerWithBottomSeparator,
        ),
      ).toBe(true);
    });

    it('should remove top separator class when scrolled back to top', async () => {
      render(
        <Modal open modalType="standard">
          <div>Content</div>
        </Modal>,
      );

      const bodyContainer = document.querySelector(
        `.${classes.modalBodyContainer}`,
      ) as HTMLDivElement;

      Object.defineProperty(bodyContainer, 'scrollTop', {
        configurable: true,
        value: 100,
      });
      Object.defineProperty(bodyContainer, 'scrollHeight', {
        configurable: true,
        value: 500,
      });
      Object.defineProperty(bodyContainer, 'clientHeight', {
        configurable: true,
        value: 300,
      });

      await act(async () => {
        fireEvent.scroll(bodyContainer);
      });

      expect(
        bodyContainer.classList.contains(
          classes.modalBodyContainerWithTopSeparator,
        ),
      ).toBe(true);

      Object.defineProperty(bodyContainer, 'scrollTop', {
        configurable: true,
        value: 0,
      });

      await act(async () => {
        fireEvent.scroll(bodyContainer);
      });

      expect(
        bodyContainer.classList.contains(
          classes.modalBodyContainerWithTopSeparator,
        ),
      ).toBe(false);
    });

    it('should always have both separator classes for extended modal type regardless of scroll', () => {
      render(
        <Modal open modalType="extended">
          <div>Content</div>
        </Modal>,
      );

      const bodyContainer = document.querySelector(
        `.${classes.modalBodyContainer}`,
      ) as HTMLDivElement;

      expect(
        bodyContainer.classList.contains(
          classes.modalBodyContainerWithTopSeparator,
        ),
      ).toBe(true);
      expect(
        bodyContainer.classList.contains(
          classes.modalBodyContainerWithBottomSeparator,
        ),
      ).toBe(true);
    });
  });
  describe('dialog semantics', () => {
    it('should mark the open dialog as modal', () => {
      render(
        <Modal modalType="standard" onClose={jest.fn()} open>
          content
        </Modal>,
      );
      const modalElement = getModalElement()!;

      // role="dialog" alone does not tell assistive technology that the content
      // behind the dialog is inert.
      expect(modalElement.getAttribute('role')).toBe('dialog');
      expect(modalElement.getAttribute('aria-modal')).toBe('true');
    });

    it('should let the caller override aria-modal', () => {
      render(
        <Modal aria-modal={false} modalType="standard" onClose={jest.fn()} open>
          content
        </Modal>,
      );
      const modalElement = getModalElement()!;

      expect(modalElement.getAttribute('aria-modal')).toBe('false');
    });
  });
  describe('focus model', () => {
    const getButton = (text: string): HTMLButtonElement =>
      Array.from(document.querySelectorAll<HTMLButtonElement>('button')).find(
        (button) => button.textContent === text,
      )!;

    const ModalHarness = ({ open }: { open: boolean }) => (
      <Modal modalType="standard" onClose={jest.fn()} open={open}>
        <button type="button">first</button>
        <button type="button">second</button>
      </Modal>
    );

    it('should move focus into the dialog when it opens', async () => {
      const { rerender } = render(<ModalHarness open={false} />);
      const outside = document.createElement('button');

      outside.textContent = 'outside';
      document.body.appendChild(outside);
      outside.focus();

      expect(document.activeElement).toBe(outside);

      rerender(<ModalHarness open />);

      await waitFor(() => {
        expect(document.activeElement?.textContent).toBe('first');
      });

      outside.remove();
    });

    it('should restore focus to the previously focused element on close', async () => {
      const { rerender } = render(<ModalHarness open={false} />);
      const trigger = document.createElement('button');

      trigger.textContent = 'trigger';
      document.body.appendChild(trigger);
      trigger.focus();

      rerender(<ModalHarness open />);

      await waitFor(() => {
        expect(document.activeElement?.textContent).toBe('first');
      });

      rerender(<ModalHarness open={false} />);

      expect(document.activeElement).toBe(trigger);

      trigger.remove();
    });

    it('should keep focus that moved inside the dialog during the enter transition', async () => {
      const { rerender } = render(
        <Modal modalType="standard" onClose={jest.fn()} open={false}>
          <button type="button">first</button>
          <input aria-label="Name" />
        </Modal>,
      );

      rerender(
        <Modal modalType="standard" onClose={jest.fn()} open>
          <button type="button">first</button>
          <input aria-label="Name" />
        </Modal>,
      );

      await waitFor(() => {
        expect(document.activeElement?.textContent).toBe('first');
      });

      const input = document.querySelector<HTMLInputElement>(
        'input[aria-label="Name"]',
      )!;

      input.focus();

      // Let the enter transition finish so `onEntered` runs.
      await act(async () => {
        await new Promise((resolve) => setTimeout(resolve, 500));
      });

      expect(document.activeElement).toBe(input);
    });

    it('should cycle Tab from the last focusable back to the first', () => {
      render(<ModalHarness open />);

      const wrapper = document.querySelector<HTMLElement>(
        '.mzn-modal__content-wrapper',
      )!;
      const buttons = Array.from(
        wrapper.querySelectorAll<HTMLButtonElement>('button'),
      );

      buttons[buttons.length - 1].focus();
      fireEvent.keyDown(document, { key: 'Tab' });

      expect(document.activeElement).toBe(buttons[0]);
    });

    it('should cycle Shift+Tab from the first focusable back to the last', () => {
      render(<ModalHarness open />);

      const wrapper = document.querySelector<HTMLElement>(
        '.mzn-modal__content-wrapper',
      )!;
      const buttons = Array.from(
        wrapper.querySelectorAll<HTMLButtonElement>('button'),
      );

      buttons[0].focus();
      fireEvent.keyDown(document, { key: 'Tab', shiftKey: true });

      expect(document.activeElement).toBe(buttons[buttons.length - 1]);
    });

    describe('without scrolling the page (#534)', () => {
      /**
       * jsdom never scrolls, so the contract is pinned on the call itself: every
       * focus the trap moves must pass `preventScroll`. The spy is installed
       * after test setup so only the trap's own calls are recorded.
       */
      const spyOnFocus = (): jest.SpyInstance =>
        jest.spyOn(HTMLElement.prototype, 'focus');

      const expectEveryFocusToPreventScroll = (spy: jest.SpyInstance): void => {
        expect(spy).toHaveBeenCalled();
        spy.mock.calls.forEach(([options]) => {
          expect(options).toEqual({ preventScroll: true });
        });
      };

      afterEach(() => {
        jest.restoreAllMocks();
      });

      it('should move focus in on open and restore it on close with preventScroll', async () => {
        const { rerender } = render(<ModalHarness open={false} />);
        const trigger = document.createElement('button');

        trigger.textContent = 'trigger';
        document.body.appendChild(trigger);
        trigger.focus();

        const openSpy = spyOnFocus();

        rerender(<ModalHarness open />);

        await waitFor(() => {
          expect(document.activeElement?.textContent).toBe('first');
        });

        expectEveryFocusToPreventScroll(openSpy);
        openSpy.mockRestore();

        const closeSpy = spyOnFocus();

        rerender(<ModalHarness open={false} />);

        expect(document.activeElement).toBe(trigger);
        expectEveryFocusToPreventScroll(closeSpy);

        trigger.remove();
      });

      it('should wrap Tab and Shift+Tab with preventScroll', () => {
        render(<ModalHarness open />);

        const wrapper = document.querySelector<HTMLElement>(
          '.mzn-modal__content-wrapper',
        )!;
        const buttons = Array.from(
          wrapper.querySelectorAll<HTMLButtonElement>('button'),
        );

        buttons[buttons.length - 1].focus();

        const tabSpy = spyOnFocus();

        fireEvent.keyDown(document, { key: 'Tab' });

        expect(document.activeElement).toBe(buttons[0]);
        expectEveryFocusToPreventScroll(tabSpy);
        tabSpy.mockRestore();

        const shiftTabSpy = spyOnFocus();

        fireEvent.keyDown(document, { key: 'Tab', shiftKey: true });

        expect(document.activeElement).toBe(buttons[buttons.length - 1]);
        expectEveryFocusToPreventScroll(shiftTabSpy);
      });

      it('should pin focus on an empty dialog with preventScroll', () => {
        render(
          <Modal modalType="standard" onClose={jest.fn()} open>
            content
          </Modal>,
        );

        const spy = spyOnFocus();

        fireEvent.keyDown(document, { key: 'Tab' });

        expectEveryFocusToPreventScroll(spy);
      });
    });

    it('should not let focus escape to an element outside the dialog', () => {
      const outside = document.createElement('button');

      outside.textContent = 'outside';
      document.body.appendChild(outside);

      render(<ModalHarness open />);

      outside.focus();
      fireEvent.keyDown(document, { key: 'Tab' });

      // Focus was outside the trap, so Tab pulls it back in rather than
      // continuing through the page behind the dialog.
      expect(document.activeElement?.textContent).toBe('first');

      outside.remove();
    });

    it('should only trap Tab in the topmost of nested dialogs', () => {
      render(
        <>
          <Modal modalType="standard" onClose={jest.fn()} open>
            <button type="button">outer</button>
          </Modal>
          <Modal modalType="standard" onClose={jest.fn()} open>
            <button type="button">inner-first</button>
            <button type="button">inner-last</button>
          </Modal>
        </>,
      );

      // The dialog also renders a dismiss button, so take the real last
      // focusable inside the topmost wrapper rather than assuming it is
      // the last child we passed in.
      const wrappers = Array.from(
        document.querySelectorAll<HTMLElement>('.mzn-modal__content-wrapper'),
      );
      const topmost = wrappers[wrappers.length - 1];
      const focusable = Array.from(
        topmost.querySelectorAll<HTMLButtonElement>('button'),
      );

      focusable[focusable.length - 1].focus();
      fireEvent.keyDown(document, { key: 'Tab' });

      expect(document.activeElement).toBe(focusable[0]);
      expect(document.activeElement?.textContent).toBe('inner-first');
    });

    it('should skip controls disabled by an ancestor fieldset on Tab', () => {
      render(
        <Modal
          modalType="standard"
          onClose={jest.fn()}
          open
          showDismissButton={false}
        >
          <fieldset disabled>
            <button type="button">inside-fieldset</button>
          </fieldset>
          <button type="button">outside-fieldset</button>
        </Modal>,
      );

      (document.activeElement as HTMLElement | null)?.blur();
      fireEvent.keyDown(document, { key: 'Tab' });

      expect(document.activeElement?.textContent).toBe('outside-fieldset');
    });

    it('should skip controls disabled by an ancestor fieldset on Shift+Tab', () => {
      render(
        <Modal
          modalType="standard"
          onClose={jest.fn()}
          open
          showDismissButton={false}
        >
          <button type="button">first</button>
          <button type="button">last-enabled</button>
          <fieldset disabled>
            <button type="button">inside-fieldset</button>
          </fieldset>
        </Modal>,
      );

      getButton('first').focus();
      fireEvent.keyDown(document, { key: 'Tab', shiftKey: true });

      expect(document.activeElement?.textContent).toBe('last-enabled');
    });

    it('should still reach a control inside the first legend of a disabled fieldset', () => {
      render(
        <Modal
          modalType="standard"
          onClose={jest.fn()}
          open
          showDismissButton={false}
        >
          <fieldset disabled>
            <legend>
              <button type="button">in-legend</button>
            </legend>
            <button type="button">inside-fieldset</button>
          </fieldset>
          <button type="button">outside-fieldset</button>
        </Modal>,
      );

      getButton('outside-fieldset').focus();
      fireEvent.keyDown(document, { key: 'Tab' });

      expect(document.activeElement?.textContent).toBe('in-legend');
    });
  });

  describe('accessible name (#497)', () => {
    it('should label the dialog by the title of a composed ModalHeader', () => {
      render(
        <Modal modalType="standard" onClose={() => {}} open>
          <ModalHeader title="Confirm" />
          <p>Body text.</p>
        </Modal>,
      );

      const modalElement = getModalElement()!;
      const titleId = modalElement.getAttribute('aria-labelledby');

      expect(titleId).toBeTruthy();
      expect(document.getElementById(titleId!)?.textContent).toBe('Confirm');
    });

    it('should label the dialog by the title when showModalHeader=true', () => {
      render(
        <Modal open modalType="standard" showModalHeader title="Test Title" />,
      );

      const modalElement = getModalElement()!;
      const titleId = modalElement.getAttribute('aria-labelledby');

      expect(document.getElementById(titleId!)?.textContent).toBe('Test Title');
    });

    it('should not set aria-labelledby without a title', () => {
      render(<Modal open modalType="standard" />);

      expect(getModalElement()!.hasAttribute('aria-labelledby')).toBe(false);
    });

    it('should let caller aria-label take precedence', () => {
      render(
        <Modal aria-label="Custom name" modalType="standard" open>
          <ModalHeader title="Confirm" />
        </Modal>,
      );

      const modalElement = getModalElement()!;

      expect(modalElement.getAttribute('aria-label')).toBe('Custom name');
      expect(modalElement.hasAttribute('aria-labelledby')).toBe(false);
    });

    it('should let caller aria-labelledby take precedence', () => {
      render(
        <Modal aria-labelledby="external" modalType="standard" open>
          <ModalHeader title="Confirm" />
        </Modal>,
      );

      expect(getModalElement()!.getAttribute('aria-labelledby')).toBe(
        'external',
      );
    });
  });

  describe('hydration', () => {
    it('should hydrate the server markup of an open modal without a mismatch', async () => {
      const App = () => (
        <div>
          <p>Hydration probe</p>
          <Modal
            modalType="standard"
            onClose={() => {}}
            open
            showModalHeader
            title="Hydrating dialog"
          >
            <p>Rendered on the first client pass</p>
          </Modal>
        </div>
      );
      const host = document.createElement('div');
      const onRecoverableError = jest.fn();

      // What renderToString produces in Node (#500): portaled content is
      // client-only, so the modal contributes no server markup.
      host.innerHTML = '<div><p>Hydration probe</p></div>';
      document.body.appendChild(host);

      await act(async () => {
        hydrateRoot(host, <App />, { onRecoverableError });
      });

      expect(onRecoverableError).not.toHaveBeenCalled();
      expect(document.body.querySelector('[role="dialog"]')).not.toBeNull();

      host.remove();
    });
  });
});
