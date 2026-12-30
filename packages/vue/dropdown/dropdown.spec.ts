import { h, nextTick } from 'vue';
import { flushPromises, mount } from '@vue/test-utils';
import type { VueWrapper } from '@vue/test-utils';
import { dropdownClasses } from '@mezzanine-ui/core/dropdown/dropdown';
import type { DropdownOption } from '@mezzanine-ui/core/dropdown/dropdown';
import MznButton from '../button/button.vue';
import MznTextField from '../text-field/text-field.vue';
import { initializePortals, resetPortals } from '../portal/portal-registry';
import MznDropdown from './dropdown.vue';
import type { DropdownTriggerProps } from './dropdown.types';
import MznDropdownAction from './dropdown-action.vue';
import MznDropdownItemCard from './dropdown-item-card.vue';
import MznDropdownStatus from './dropdown-status.vue';

const options: DropdownOption[] = [
  { id: '1', name: 'Option 1' },
  { id: '2', name: 'Option 2' },
  { id: '3', name: 'Option 3' },
];

function mountDropdown(props: Record<string, unknown> = {}): VueWrapper {
  return mount(MznDropdown, {
    attachTo: document.body,
    props: { options, ...props },
    slots: {
      default: (triggerProps: DropdownTriggerProps) =>
        h(MznButton, triggerProps, () => 'Trigger'),
    },
  });
}

const listbox = () => document.body.querySelector(`.${dropdownClasses.list}`);
const items = () =>
  Array.from(
    document.body.querySelectorAll(`.${dropdownClasses.card}`),
  ) as HTMLElement[];

describe('<MznDropdown />', () => {
  beforeEach(() => {
    resetPortals();
    document.body.innerHTML = '';
    initializePortals();
  });

  afterEach(() => {
    resetPortals();
    document.body.innerHTML = '';
  });

  it('should keep button semantics on a native button trigger (#503)', () => {
    const wrapper = mount(MznDropdown, {
      attachTo: document.body,
      props: { options },
      slots: {
        default: (triggerProps: DropdownTriggerProps) =>
          h('button', {
            ...triggerProps,
            'aria-label': 'More',
            type: 'button',
          }),
      },
    });
    const trigger = wrapper.get('button');

    expect(trigger.attributes('role')).toBeUndefined();
    expect(trigger.attributes('aria-autocomplete')).toBeUndefined();
    expect(trigger.attributes('aria-haspopup')).toBe('listbox');
    expect(trigger.attributes('aria-controls')).toBeTruthy();
  });

  it('should render the trigger and keep the list closed', () => {
    const wrapper = mountDropdown();

    expect(wrapper.get('button').text()).toBe('Trigger');
    expect(listbox()).toBeNull();
  });

  it('should open on a trigger click and report the change', async () => {
    const wrapper = mountDropdown();

    await wrapper.get('button').trigger('click');
    await nextTick();

    expect(listbox()).not.toBeNull();
    expect(items()).toHaveLength(3);
    expect(wrapper.emitted('visibilityChange')?.[0]).toEqual([true]);
    expect(wrapper.emitted('open')).toHaveLength(1);
  });

  it('should disable every option when disabled', async () => {
    const wrapper = mountDropdown({ disabled: true });

    await wrapper.get('button').trigger('click');
    await nextTick();

    // `disabled` reaches the list, not the trigger: the dropdown still opens.
    expect(listbox()).not.toBeNull();
    expect(
      items().every((item) =>
        item.classList.contains(`${dropdownClasses.cardDisabled}`),
      ),
    ).toBe(true);
  });

  it('should stay where the `open` prop puts it', async () => {
    const wrapper = mountDropdown({ open: true });

    await nextTick();
    await nextTick();
    expect(listbox()).not.toBeNull();

    await wrapper.get('button').trigger('click');
    await nextTick();

    // Controlled: the click only reports, it does not close the list.
    expect(wrapper.emitted('visibilityChange')?.[0]).toEqual([false]);
    expect(listbox()).not.toBeNull();
  });

  it('should emit the option a click picks and close the list', async () => {
    const wrapper = mountDropdown();

    await wrapper.get('button').trigger('click');
    await nextTick();
    items()[1].click();
    await nextTick();

    expect(wrapper.emitted('select')?.[0]).toEqual([options[1]]);
    expect(wrapper.emitted('visibilityChange')?.at(-1)).toEqual([false]);
    expect(wrapper.emitted('close')).toHaveLength(1);
  });

  it('should stay open after a click pick in multiple mode', async () => {
    const wrapper = mountDropdown({ mode: 'multiple', value: [] });

    await wrapper.get('button').trigger('click');
    await nextTick();
    items()[1].click();
    await nextTick();

    expect(wrapper.emitted('select')).toHaveLength(1);
    expect(wrapper.emitted('visibilityChange')?.at(-1)).toEqual([true]);
    expect(listbox()).not.toBeNull();
  });

  it('should leave closing to the caller after a click pick when controlled', async () => {
    const wrapper = mountDropdown({ open: true });

    await nextTick();
    await nextTick();
    items()[1].click();
    await nextTick();

    expect(wrapper.emitted('select')?.[0]).toEqual([options[1]]);
    expect(wrapper.emitted('visibilityChange')).toBeUndefined();
    expect(listbox()).not.toBeNull();
  });

  it('should stay open after a keyboard pick in multiple mode', async () => {
    const wrapper = mountDropdown({ mode: 'multiple', open: true, value: [] });
    const trigger = wrapper.get('button');

    await trigger.trigger('keydown', { key: 'ArrowDown' });
    await trigger.trigger('keydown', { key: 'Enter' });

    expect(wrapper.emitted('select')).toHaveLength(1);
    expect(wrapper.emitted('visibilityChange')).toBeUndefined();
  });

  describe('keyboard', () => {
    it('should open on ArrowDown', async () => {
      const wrapper = mountDropdown();

      await wrapper.get('button').trigger('keydown', { key: 'ArrowDown' });
      await nextTick();

      expect(listbox()).not.toBeNull();
    });

    it('should walk the options and wrap around', async () => {
      const wrapper = mountDropdown({ open: true });
      const trigger = wrapper.get('button');

      // No option is active yet, so ArrowDown lands on the first and ArrowUp
      // wraps past it to the last.
      await trigger.trigger('keydown', { key: 'ArrowDown' });
      await trigger.trigger('keydown', { key: 'ArrowUp' });
      await trigger.trigger('keydown', { key: 'Enter' });

      expect(wrapper.emitted('select')?.[0]).toEqual([options[2]]);
      expect(wrapper.emitted('visibilityChange')?.at(-1)).toEqual([false]);
    });

    it('should close on Escape', async () => {
      const wrapper = mountDropdown();

      await wrapper.get('button').trigger('click');
      await wrapper.get('button').trigger('keydown', { key: 'Escape' });

      expect(wrapper.emitted('visibilityChange')?.at(-1)).toEqual([false]);
    });

    it('should keep Escape from reaching document while a list with no options is open (#550)', async () => {
      const wrapper = mountDropdown({ options: [] });
      const documentKeyDown = vi.fn();

      await wrapper.get('button').trigger('click');

      expect(wrapper.emitted('visibilityChange')?.at(-1)).toEqual([true]);

      document.addEventListener('keydown', documentKeyDown);

      try {
        await wrapper.get('button').trigger('keydown', { key: 'Escape' });
      } finally {
        document.removeEventListener('keydown', documentKeyDown);
      }

      expect(wrapper.emitted('visibilityChange')?.at(-1)).toEqual([false]);
      expect(documentKeyDown).not.toHaveBeenCalled();
    });

    it('should keep Escape from reaching document while the list is open (#533)', async () => {
      const wrapper = mountDropdown();
      const documentKeyDown = vi.fn();

      await wrapper.get('button').trigger('click');

      document.addEventListener('keydown', documentKeyDown);

      try {
        await wrapper.get('button').trigger('keydown', { key: 'Escape' });
      } finally {
        document.removeEventListener('keydown', documentKeyDown);
      }

      expect(wrapper.emitted('visibilityChange')?.at(-1)).toEqual([false]);
      expect(documentKeyDown).not.toHaveBeenCalled();
    });

    it('should let Escape reach document while the list is closed', async () => {
      const wrapper = mountDropdown();
      const documentKeyDown = vi.fn();

      document.addEventListener('keydown', documentKeyDown);

      try {
        await wrapper.get('button').trigger('keydown', { key: 'Escape' });
      } finally {
        document.removeEventListener('keydown', documentKeyDown);
      }

      expect(documentKeyDown).toHaveBeenCalledTimes(1);
    });

    it('should leave navigation alone while activeIndex is controlled', async () => {
      const wrapper = mountDropdown({ activeIndex: 0, open: true });
      const trigger = wrapper.get('button');

      await trigger.trigger('keydown', { key: 'ArrowDown' });
      await trigger.trigger('keydown', { key: 'Enter' });

      expect(wrapper.emitted('select')).toBeUndefined();
    });
  });

  it('should show the loading status when there is nothing to list', async () => {
    const wrapper = mountDropdown({
      loadingText: 'Loading…',
      options: [],
      status: 'loading',
    });

    await wrapper.get('button').trigger('click');
    await nextTick();

    expect(items()).toHaveLength(0);
    expect(listbox()?.textContent).toContain('Loading…');
  });

  describe('focus of an inline trigger', () => {
    const active = () =>
      document.querySelector('.mzn-dropdown-item-card--keyboard-active')
        ?.textContent;

    const press = async (key: string): Promise<void> => {
      document.activeElement!.dispatchEvent(
        new KeyboardEvent('keydown', { bubbles: true, cancelable: true, key }),
      );
      await flushPromises();
    };

    const focus = async (wrapper: VueWrapper, tag: string): Promise<void> => {
      (wrapper.get(tag).element as HTMLElement).focus();
      await flushPromises();
    };

    /** The trigger that stays once the leaving one is gone. */
    const settledTrigger = async (
      wrapper: VueWrapper,
      tag: string,
    ): Promise<Element> => {
      await vi.waitFor(() => expect(wrapper.findAll(tag)).toHaveLength(1));

      return wrapper.get(tag).element;
    };

    const mountTextField = (): VueWrapper =>
      mount(MznDropdown, {
        attachTo: document.body,
        props: { inputPosition: 'inside', options },
        slots: {
          default: (triggerProps: DropdownTriggerProps) =>
            h(MznTextField, triggerProps, () =>
              h('input', { placeholder: 'Search' }),
            ),
        },
      });

    it('should close a text field when the focus leaves it', async () => {
      const outside = document.createElement('button');

      document.body.appendChild(outside);

      const wrapper = mountTextField();

      await focus(wrapper, 'input');
      await settledTrigger(wrapper, 'input');
      outside.focus();

      await vi.waitFor(() => expect(listbox()).toBeNull());
      expect(wrapper.emitted('visibilityChange')).toEqual([[true], [false]]);
    });

    it('should not open when a button trigger is only focused', async () => {
      const wrapper = mountDropdown({ inputPosition: 'inside' });

      await focus(wrapper, 'button');

      expect(document.activeElement).toBe(wrapper.get('button').element);
      expect(listbox()).toBeNull();
    });

    it.each(['ArrowDown', 'ArrowUp'])(
      'should open on %s and keep the focus on the button',
      async (key) => {
        const wrapper = mountDropdown({ inputPosition: 'inside' });

        await focus(wrapper, 'button');
        await press(key);

        const trigger = await settledTrigger(wrapper, 'button');

        expect(listbox()!.contains(trigger)).toBe(true);
        expect(document.activeElement).toBe(trigger);

        await press('ArrowDown');

        expect(active()).toBe('Option 1');
      },
    );

    it('should keep the focus on the button after Escape', async () => {
      const wrapper = mountDropdown({ inputPosition: 'inside' });

      await focus(wrapper, 'button');
      await wrapper.get('button').trigger('click');
      await settledTrigger(wrapper, 'button');
      await press('Escape');

      const trigger = await settledTrigger(wrapper, 'button');

      expect(listbox()).toBeNull();
      expect(document.activeElement).toBe(trigger);
    });

    it('should move the focus to the text field in the list', async () => {
      const wrapper = mountTextField();

      await focus(wrapper, 'input');

      const field = await settledTrigger(wrapper, 'input');

      expect(listbox()!.contains(field)).toBe(true);
      expect(document.activeElement).toBe(field);
      expect(wrapper.emitted('visibilityChange')).toEqual([[true]]);
    });

    it('should not reopen a text field that Escape closed', async () => {
      const wrapper = mountTextField();

      await focus(wrapper, 'input');
      await settledTrigger(wrapper, 'input');
      await press('Escape');

      await vi.waitFor(() => expect(listbox()).toBeNull());
    });

    it('should not take the focus when the parent opens it', async () => {
      const wrapper = mountDropdown({ inputPosition: 'inside', open: false });

      await wrapper.setProps({ open: true });
      await flushPromises();

      expect(listbox()).not.toBeNull();
      expect(document.activeElement).toBe(document.body);
    });
  });

  describe('prop: shift', () => {
    const VIEWPORT_WIDTH = 1024;
    const MENU_WIDTH = 200;
    const MENU_HEIGHT = 100;
    /** anchor sits near the right edge — the menu would run past it */
    const ANCHOR_X = 880;

    const isPopper = (element: Element) =>
      element.hasAttribute('data-popper-placement');

    let offsetWidthDescriptor: PropertyDescriptor | undefined;
    let offsetHeightDescriptor: PropertyDescriptor | undefined;

    function domRect(x: number, y: number, width: number, height: number) {
      return {
        x,
        y,
        width,
        height,
        top: y,
        left: x,
        right: x + width,
        bottom: y + height,
        toJSON: () => {},
      } as DOMRect;
    }

    beforeEach(() => {
      // jsdom has no layout, so give floating-ui the geometry it needs:
      // a fixed viewport, an anchor near its right edge and a sized menu.
      Object.defineProperty(document.documentElement, 'clientWidth', {
        configurable: true,
        value: VIEWPORT_WIDTH,
      });
      Object.defineProperty(document.documentElement, 'clientHeight', {
        configurable: true,
        value: 768,
      });

      vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(
        function mockRect(this: Element) {
          if (this.tagName === 'BUTTON') return domRect(ANCHOR_X, 200, 32, 32);
          if (isPopper(this)) return domRect(0, 0, MENU_WIDTH, MENU_HEIGHT);

          return domRect(0, 0, 0, 0);
        },
      );

      offsetWidthDescriptor = Object.getOwnPropertyDescriptor(
        HTMLElement.prototype,
        'offsetWidth',
      );
      offsetHeightDescriptor = Object.getOwnPropertyDescriptor(
        HTMLElement.prototype,
        'offsetHeight',
      );

      Object.defineProperty(HTMLElement.prototype, 'offsetWidth', {
        configurable: true,
        get(this: HTMLElement) {
          return isPopper(this) ? MENU_WIDTH : 0;
        },
      });
      Object.defineProperty(HTMLElement.prototype, 'offsetHeight', {
        configurable: true,
        get(this: HTMLElement) {
          return isPopper(this) ? MENU_HEIGHT : 0;
        },
      });
    });

    afterEach(() => {
      vi.restoreAllMocks();

      if (offsetWidthDescriptor) {
        Object.defineProperty(
          HTMLElement.prototype,
          'offsetWidth',
          offsetWidthDescriptor,
        );
      }

      if (offsetHeightDescriptor) {
        Object.defineProperty(
          HTMLElement.prototype,
          'offsetHeight',
          offsetHeightDescriptor,
        );
      }
    });

    // `undefined` leaves the prop unset so the component default applies.
    async function openAndReadMenuLeft(shift?: boolean): Promise<number> {
      const wrapper = mountDropdown({
        placement: 'bottom-start',
        ...(shift === undefined ? {} : { shift }),
      });

      await wrapper.get('button').trigger('click');
      await flushPromises();

      const popper = document.body.querySelector<HTMLElement>(
        '[data-popper-placement]',
      );

      expect(popper).not.toBeNull();

      const [, x] = /translate\((-?[\d.]+)px/.exec(popper!.style.transform)!;

      return Number(x);
    }

    it('should keep the menu inside the viewport by default', async () => {
      const left = await openAndReadMenuLeft();

      expect(left + MENU_WIDTH).toBeLessThanOrEqual(VIEWPORT_WIDTH);
    });

    it('should keep the menu inside the viewport when shift is enabled', async () => {
      const left = await openAndReadMenuLeft(true);

      expect(left + MENU_WIDTH).toBeLessThanOrEqual(VIEWPORT_WIDTH);
    });

    it('should leave placement untouched when shift is explicitly disabled', async () => {
      const left = await openAndReadMenuLeft(false);

      expect(left).toBe(ANCHOR_X);
      expect(left + MENU_WIDTH).toBeGreaterThan(VIEWPORT_WIDTH);
    });
  });
});

describe('<MznDropdownStatus />', () => {
  it('should render the loading text', () => {
    const wrapper = mount(MznDropdownStatus, {
      props: { loadingText: 'Searching…', status: 'loading' },
    });

    expect(wrapper.text()).toContain('Searching…');
  });

  it('should render the empty text', () => {
    const wrapper = mount(MznDropdownStatus, {
      props: { emptyText: 'Nothing here', status: 'empty' },
    });

    expect(wrapper.text()).toContain('Nothing here');
  });
});

describe('<MznDropdownAction />', () => {
  it('should render nothing while no action is listened for', () => {
    const wrapper = mount(MznDropdownAction, { props: { showActions: true } });

    expect(wrapper.find(`.${dropdownClasses.action}`).exists()).toBe(false);
  });

  it('should render nothing while `showActions` is false', () => {
    const wrapper = mount(MznDropdownAction, {
      props: { onCancel: () => {}, onConfirm: () => {} },
    });

    expect(wrapper.find(`.${dropdownClasses.action}`).exists()).toBe(false);
  });

  it('should render cancel and confirm in the default mode', async () => {
    const onCancel = vi.fn();
    const onConfirm = vi.fn();
    const wrapper = mount(MznDropdownAction, {
      props: { onCancel, onConfirm, showActions: true },
    });

    const buttons = wrapper.findAll('button');

    expect(buttons.map((button) => button.text())).toEqual([
      'Cancel',
      'Confirm',
    ]);

    await buttons[0].trigger('click');
    await buttons[1].trigger('click');

    expect(onCancel).toHaveBeenCalledTimes(1);
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });

  it('should render only the clear button when clear is the one listener', () => {
    const wrapper = mount(MznDropdownAction, {
      props: { onClear: () => {}, showActions: true },
    });

    expect(wrapper.findAll('button')).toHaveLength(1);
    expect(wrapper.get('button').text()).toBe('Clear Options');
  });

  it('should render only the custom action when click is the one listener', () => {
    const wrapper = mount(MznDropdownAction, {
      props: { actionText: 'Do it', onClick: () => {}, showActions: true },
    });

    expect(wrapper.findAll('button')).toHaveLength(1);
    expect(wrapper.get('button').text()).toBe('Do it');
  });

  it('should not submit a surrounding form from any action', () => {
    const types = (props: Record<string, unknown>) =>
      mount(MznDropdownAction, { props: { showActions: true, ...props } })
        .findAll('button')
        .map((button) => button.attributes('type'));

    expect(types({ onCancel: () => {}, onConfirm: () => {} })).toEqual([
      'button',
      'button',
    ]);
    expect(types({ onClick: () => {} })).toEqual(['button']);
    expect(types({ onClear: () => {} })).toEqual(['button']);
  });

  it('should set aria-disabled on an option card only when disabled', () => {
    const card = (disabled: boolean) =>
      mount(MznDropdownItemCard, {
        props: { disabled, label: 'Option', mode: 'single' },
      }).get('[role="option"]');

    expect(card(true).attributes('aria-disabled')).toBe('true');
    expect(card(false).attributes()).not.toHaveProperty('aria-disabled');
  });
});
