import { flushPromises, mount } from '@vue/test-utils';
import { h } from 'vue';
import { backdropClasses } from '@mezzanine-ui/core/backdrop';
import { modalClasses as classes } from '@mezzanine-ui/core/modal';
import { resetPortals } from '../portal/portal-registry';
import MznModal from './modal.vue';
import MznModalHeader from './modal-header.vue';
import type { ModalProps } from './modal.types';

const host = (): HTMLElement | null =>
  document.body.querySelector(`.${classes.host}`);

const query = (selector: string): HTMLElement | null =>
  document.body.querySelector(selector);

const queryAll = (selector: string): HTMLElement[] =>
  Array.from(document.body.querySelectorAll(selector));

async function renderModal(
  props: Partial<ModalProps> = {},
  slots?: Record<string, () => unknown>,
) {
  const wrapper = mount(MznModal, {
    attachTo: document.body,
    props: { open: true, ...props } as ModalProps,
    slots,
  });

  await flushPromises();

  return wrapper;
}

describe('<MznModal />', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
    // See PORTING-PLAYBOOK P16: the registry caches its containers.
    resetPortals();
  });

  it('should render nothing while it has never been opened', async () => {
    await renderModal({ open: false });

    expect(host()).toBeNull();
  });

  it('should render a dialog with the status, size and close-icon classes', async () => {
    await renderModal({ modalStatusType: 'warning', size: 'wide' });

    const element = host();

    expect(element?.getAttribute('role')).toBe('dialog');
    expect(element?.getAttribute('aria-modal')).toBe('true');
    expect(
      element?.classList.contains(classes.modalStatusType('warning')),
    ).toBe(true);
    expect(element?.classList.contains(classes.size('wide'))).toBe(true);
    expect(element?.classList.contains(classes.withCloseIcon)).toBe(true);
  });

  it('should append fullScreen and drop the close icon when asked', async () => {
    await renderModal({ fullScreen: true, showDismissButton: false });

    expect(host()?.classList.contains(classes.fullScreen)).toBe(true);
    expect(host()?.classList.contains(classes.withCloseIcon)).toBe(false);
    expect(query(`.${classes.closeIcon}`)).toBeNull();
  });

  it('should emit close from the dismiss button', async () => {
    const wrapper = await renderModal();

    query(`.${classes.closeIcon}`)?.click();

    expect(wrapper.emitted('close')).toHaveLength(1);
  });

  describe('header', () => {
    it('should stay out of the DOM until showModalHeader', async () => {
      await renderModal({ title: 'Title' });

      expect(query(`.${classes.modalHeader}`)).toBeNull();
    });

    it('should print the title and the supporting text', async () => {
      await renderModal({
        showModalHeader: true,
        supportingText: 'Supporting',
        title: 'Title',
      });

      expect(query(`.${classes.modalHeaderTitle}`)?.textContent).toBe('Title');
      expect(query(`.${classes.modalHeaderTitle}`)?.getAttribute('title')).toBe(
        'Title',
      );
      expect(query(`.${classes.modalHeaderSupportingText}`)?.textContent).toBe(
        'Supporting',
      );
    });

    it('should carry the layout and alignment classes', async () => {
      await renderModal({
        showModalHeader: true,
        showStatusTypeIcon: true,
        statusTypeIconLayout: 'horizontal',
        supportingTextAlign: 'center',
        title: 'Title',
        titleAlign: 'center',
      });

      const header = query(`.${classes.modalHeader}`);

      expect(
        header?.classList.contains(`${classes.modalHeader}--horizontal`),
      ).toBe(true);
      expect(
        header?.classList.contains(
          `${classes.modalHeader}--title-align-center`,
        ),
      ).toBe(true);
      expect(
        header?.classList.contains(
          `${classes.modalHeader}--show-modal-status-type-icon`,
        ),
      ).toBe(true);
      expect(
        query(`.${classes.modalHeaderSupportingText}`)?.classList.contains(
          `${classes.modalHeaderSupportingText}--align-center`,
        ),
      ).toBe(true);
      expect(query(`.${classes.modalHeaderStatusTypeIcon}`)).not.toBeNull();
    });

    it('should draw the icon the status type asks for', async () => {
      await renderModal({
        modalStatusType: 'delete',
        showModalHeader: true,
        showStatusTypeIcon: true,
        title: 'Title',
      });

      expect(
        query(`.${classes.modalHeaderStatusTypeIcon} .mzn-icon`)?.getAttribute(
          'data-icon-name',
        ),
      ).toBe('trash');
    });
  });

  describe('footer', () => {
    it('should stay out of the DOM until showModalFooter', async () => {
      await renderModal({ confirmText: 'OK' });

      expect(query(`.${classes.modalFooter}`)).toBeNull();
    });

    it('should render the cancel and confirm buttons', async () => {
      await renderModal({
        cancelText: 'Cancel',
        confirmText: 'Confirm',
        showModalFooter: true,
      });

      const buttons = queryAll(`.${classes.modalFooterActionsButton}`);

      expect(buttons.map((button) => button.textContent?.trim())).toEqual([
        'Cancel',
        'Confirm',
      ]);
    });

    it('should drop the cancel button when showCancelButton is false', async () => {
      await renderModal({
        confirmText: 'Confirm',
        showCancelButton: false,
        showModalFooter: true,
      });

      const buttons = queryAll(`.${classes.modalFooterActionsButton}`);

      expect(buttons).toHaveLength(1);
      expect(buttons[0].textContent?.trim()).toBe('Confirm');
    });

    it('should disable the cancel button while loading', async () => {
      await renderModal({
        cancelText: 'Cancel',
        confirmText: 'Confirm',
        loading: true,
        showModalFooter: true,
      });

      const [cancel] = queryAll(`.${classes.modalFooterActionsButton}`);

      expect(cancel.hasAttribute('disabled')).toBe(true);
    });

    it('should emit cancel and confirm from the two buttons', async () => {
      const wrapper = await renderModal({
        cancelText: 'Cancel',
        confirmText: 'Confirm',
        showModalFooter: true,
      });

      const [cancel, confirm] = queryAll(
        `.${classes.modalFooterActionsButton}`,
      );

      cancel.click();
      confirm.click();

      expect(wrapper.emitted('cancel')).toHaveLength(1);
      expect(wrapper.emitted('confirm')).toHaveLength(1);
    });

    it('should fill the action buttons only without auxiliary content', async () => {
      await renderModal({
        actionsButtonLayout: 'fill',
        confirmText: 'Confirm',
        showModalFooter: true,
      });

      expect(
        query(
          `.${classes.modalFooterActionsButtonContainer}`,
        )?.classList.contains(
          `${classes.modalFooterActionsButtonContainer}--fill-layout`,
        ),
      ).toBe(true);

      document.body.innerHTML = '';
      resetPortals();

      await renderModal({
        actionsButtonLayout: 'fill',
        auxiliaryContentType: 'annotation',
        confirmText: 'Confirm',
        showModalFooter: true,
      });

      expect(
        query(
          `.${classes.modalFooterActionsButtonContainer}`,
        )?.classList.contains(
          `${classes.modalFooterActionsButtonContainer}--fill-layout`,
        ),
      ).toBe(false);
    });

    it('should report the auxiliary checkbox state through the prop handler', async () => {
      const auxiliaryContentOnChange = vi.fn();

      await renderModal({
        auxiliaryContentLabel: 'Do not show again',
        auxiliaryContentOnChange,
        auxiliaryContentType: 'checkbox',
        confirmText: 'Confirm',
        showModalFooter: true,
      });

      const checkbox = query(
        `.${classes.modalFooterAuxiliaryContentContainer} input`,
      ) as HTMLInputElement;

      checkbox.checked = true;
      checkbox.dispatchEvent(new Event('change'));

      expect(auxiliaryContentOnChange).toHaveBeenCalledWith(true);
    });

    it('should switch the footer into password mode', async () => {
      await renderModal({
        auxiliaryContentType: 'password',
        confirmText: 'Login',
        passwordCheckedLabel: 'Remember me',
        showModalFooter: true,
      });

      expect(
        query(`.${classes.modalFooter}`)?.classList.contains(
          `${classes.modalFooter}--password-mode`,
        ),
      ).toBe(true);
      expect(query(`.${classes.modalFooterPasswordContainer}`)).not.toBeNull();
      expect(
        query(`.${classes.modalFooterAuxiliaryContentContainer}`),
      ).toBeNull();
    });
  });

  describe('body', () => {
    it('should skip the body container without children', async () => {
      await renderModal();

      expect(query(`.${classes.modalBodyContainer}`)).toBeNull();
    });

    it('should wrap the children in the body container', async () => {
      await renderModal({}, { default: () => h('p', 'body') });

      expect(query(`.${classes.modalBodyContainer}`)?.textContent).toBe('body');
    });

    it('should always show both separators for the extended type', async () => {
      await renderModal(
        { modalType: 'extended' },
        { default: () => h('p', 'body') },
      );

      const container = query(`.${classes.modalBodyContainer}`);

      expect(
        container?.classList.contains(
          classes.modalBodyContainerWithTopSeparator,
        ),
      ).toBe(true);
      expect(
        container?.classList.contains(
          classes.modalBodyContainerWithBottomSeparator,
        ),
      ).toBe(true);
    });
  });

  describe('modalType: extendedSplit', () => {
    it('should render both sides with the footer inside the left column', async () => {
      await renderModal({
        confirmText: 'Confirm',
        extendedSplitLeftSideContent: h('span', 'left'),
        extendedSplitRightSideContent: h('span', 'right'),
        modalType: 'extendedSplit',
        showModalFooter: true,
        size: 'wide',
      });

      expect(
        query(`.${classes.modalBodyContainerExtendedSplitRight}`)?.textContent,
      ).toBe('right');
      expect(
        query(`.${classes.modalBodyContainerExtendedSplitLeftSideContent}`)
          ?.textContent,
      ).toBe('left');
      expect(
        query(
          `.${classes.modalBodyContainerExtendedSplitLeft} > .${classes.modalFooter}`,
        ),
      ).not.toBeNull();
    });

    it('should move the sidebar with extendedSplitSidebarPosition', async () => {
      await renderModal({
        extendedSplitLeftSideContent: h('span', 'left'),
        extendedSplitRightSideContent: h('span', 'right'),
        extendedSplitSidebarPosition: 'left',
        modalType: 'extendedSplit',
        size: 'wide',
      });

      expect(
        query(
          `.${classes.modalBodyContainerExtendedSplit}`,
        )?.classList.contains(
          classes.modalBodyContainerExtendedSplitSidebarLeft,
        ),
      ).toBe(true);
    });
  });

  describe('focus model', () => {
    it('should skip controls disabled by an ancestor fieldset on Tab', async () => {
      await renderModal(
        { showDismissButton: false },
        {
          default: () => [
            h('fieldset', { disabled: true }, [
              h('button', { type: 'button' }, 'inside-fieldset'),
            ]),
            h('button', { type: 'button' }, 'outside-fieldset'),
          ],
        },
      );

      (document.activeElement as HTMLElement | null)?.blur();
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab' }));

      expect(document.activeElement?.textContent).toBe('outside-fieldset');
    });
  });

  describe('closing', () => {
    it('should close on Escape', async () => {
      const wrapper = await renderModal();

      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));

      expect(wrapper.emitted('close')).toHaveLength(1);
    });

    it('should keep Escape from closing when disabled', async () => {
      const wrapper = await renderModal({
        disableCloseOnEscapeKeyDown: true,
      });

      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));

      expect(wrapper.emitted('close')).toBeUndefined();
    });

    it('should close on a backdrop click and report the click either way', async () => {
      const wrapper = await renderModal();

      query(`.${backdropClasses.backdrop}`)?.click();

      expect(wrapper.emitted('close')).toHaveLength(1);
      expect(wrapper.emitted('backdropClick')).toHaveLength(1);
    });

    it('should report the backdrop click without closing when disabled', async () => {
      const wrapper = await renderModal({
        disableCloseOnBackdropClick: true,
      });

      query(`.${backdropClasses.backdrop}`)?.click();

      expect(wrapper.emitted('close')).toBeUndefined();
      expect(wrapper.emitted('backdropClick')).toHaveLength(1);
    });
  });

  describe('focus model', () => {
    it('should keep focus that moved inside the dialog during the enter transition', async () => {
      const wrapper = mount(MznModal, {
        attachTo: document.body,
        props: { open: false } as ModalProps,
        slots: {
          default: () => [
            h('button', { type: 'button' }, 'first'),
            h('input', { 'aria-label': 'Name' }),
          ],
        },
      });

      await wrapper.setProps({ open: true });
      await flushPromises();

      expect(document.activeElement?.textContent).toBe('first');

      const input = query('input[aria-label="Name"]')!;

      input.focus();

      // Let the enter transition finish so `entered` runs.
      await new Promise((resolve) => setTimeout(resolve, 500));
      await flushPromises();

      expect(document.activeElement).toBe(input);
    });

    describe('without scrolling the page (#534)', () => {
      /**
       * jsdom never scrolls, so the contract is pinned on the call itself: every
       * focus the trap moves must pass `preventScroll`. The spy is installed
       * after test setup so only the trap's own calls are recorded.
       */
      const spyOnFocus = () => vi.spyOn(HTMLElement.prototype, 'focus');

      const expectEveryFocusToPreventScroll = (
        spy: ReturnType<typeof spyOnFocus>,
      ): void => {
        expect(spy).toHaveBeenCalled();
        spy.mock.calls.forEach(([options]) => {
          expect(options).toEqual({ preventScroll: true });
        });
      };

      const twoButtons = () => [
        h('button', { type: 'button' }, 'first'),
        h('button', { type: 'button' }, 'second'),
      ];

      afterEach(() => {
        vi.restoreAllMocks();
      });

      it('should move focus in on open and restore it on close with preventScroll', async () => {
        const trigger = document.createElement('button');

        trigger.textContent = 'trigger';
        document.body.appendChild(trigger);
        trigger.focus();

        const wrapper = mount(MznModal, {
          attachTo: document.body,
          props: { open: false, showDismissButton: false } as ModalProps,
          slots: { default: twoButtons },
        });

        const openSpy = spyOnFocus();

        await wrapper.setProps({ open: true });
        await flushPromises();

        expect(document.activeElement?.textContent).toBe('first');
        expectEveryFocusToPreventScroll(openSpy);
        openSpy.mockRestore();

        const closeSpy = spyOnFocus();

        await wrapper.setProps({ open: false });
        await flushPromises();

        expect(document.activeElement).toBe(trigger);
        expectEveryFocusToPreventScroll(closeSpy);

        wrapper.unmount();
        trigger.remove();
      });

      it('should wrap Tab and Shift+Tab with preventScroll', async () => {
        await renderModal(
          { showDismissButton: false },
          { default: twoButtons },
        );

        const buttons = queryAll(`.${classes.host} button`);

        buttons[buttons.length - 1].focus();

        const tabSpy = spyOnFocus();

        document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab' }));

        expect(document.activeElement).toBe(buttons[0]);
        expectEveryFocusToPreventScroll(tabSpy);
        tabSpy.mockRestore();

        const shiftTabSpy = spyOnFocus();

        document.dispatchEvent(
          new KeyboardEvent('keydown', { key: 'Tab', shiftKey: true }),
        );

        expect(document.activeElement).toBe(buttons[buttons.length - 1]);
        expectEveryFocusToPreventScroll(shiftTabSpy);
      });

      it('should pin focus on an empty dialog with preventScroll', async () => {
        await renderModal(
          { showDismissButton: false },
          { default: () => 'content' },
        );

        const spy = spyOnFocus();

        document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab' }));

        expectEveryFocusToPreventScroll(spy);
      });
    });
  });

  describe('disableScrollLock', () => {
    it('should lock body scroll by default', async () => {
      const wrapper = await renderModal();

      expect(document.body.style.overflow).toBe('hidden');

      wrapper.unmount();
    });

    it('should forward disableScrollLock to the backdrop instead of the dialog', async () => {
      const wrapper = await renderModal({ disableScrollLock: true });

      expect(document.body.style.overflow).not.toBe('hidden');
      expect(host()?.hasAttribute('disable-scroll-lock')).toBe(false);

      wrapper.unmount();
    });
  });

  describe('accessible name (#497)', () => {
    const labelledTitle = (): string | null | undefined => {
      const titleId = host()?.getAttribute('aria-labelledby');

      return titleId ? document.getElementById(titleId)?.textContent : null;
    };

    it('should label the dialog by a composed MznModalHeader title', async () => {
      await renderModal(
        {},
        { default: () => [h(MznModalHeader, { title: 'Confirm' })] },
      );

      expect(labelledTitle()?.trim()).toBe('Confirm');
    });

    it('should label the dialog by the title when showModalHeader', async () => {
      await renderModal({ showModalHeader: true, title: 'Test Title' });

      expect(labelledTitle()?.trim()).toBe('Test Title');
    });

    it('should not set aria-labelledby without a title', async () => {
      await renderModal();

      expect(host()?.hasAttribute('aria-labelledby')).toBe(false);
    });

    it('should let a caller aria-label take precedence', async () => {
      const wrapper = mount(MznModal, {
        attachTo: document.body,
        attrs: { 'aria-label': 'Custom name' },
        props: { open: true } as ModalProps,
        slots: { default: () => [h(MznModalHeader, { title: 'Confirm' })] },
      });

      await flushPromises();

      expect(host()?.getAttribute('aria-label')).toBe('Custom name');
      expect(host()?.hasAttribute('aria-labelledby')).toBe(false);

      wrapper.unmount();
    });
  });
});
