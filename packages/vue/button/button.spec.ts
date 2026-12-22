import { flushPromises, mount } from '@vue/test-utils';
import { defineComponent, h } from 'vue';
import type { ComponentPublicInstance } from 'vue';
import { resolveElement } from '../_internal/resolve-element';
import { PlusIcon } from '@mezzanine-ui/icons';
import { buttonClasses as classes } from '@mezzanine-ui/core/button';
import { iconClasses as spinClasses } from '@mezzanine-ui/core/spin';
import { tooltipClasses } from '@mezzanine-ui/core/tooltip';
import { resetPortals } from '../portal/portal-registry';
import MznButton from './button.vue';
import type { ButtonProps } from './button.types';

const variants = [
  'base-primary',
  'base-secondary',
  'base-tertiary',
  'base-ghost',
  'base-dashed',
  'base-text-link',
  'destructive-primary',
  'destructive-secondary',
  'destructive-ghost',
  'destructive-text-link',
  'inverse',
  'inverse-ghost',
] as const;

const renderButton = (
  props: ButtonProps = {},
  options: { attrs?: Record<string, unknown>; text?: string } = {},
) =>
  mount(MznButton, {
    attachTo: document.body,
    attrs: options.attrs,
    props,
    slots: { default: () => options.text ?? 'label' },
  });

describe('MznButton', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
    // See PORTING-PLAYBOOK P16.
    resetPortals();
  });

  it('should render the text content', () => {
    const wrapper = renderButton();

    expect(wrapper.element.tagName.toLowerCase()).toBe('button');
    expect(wrapper.text()).toBe('label');
    expect(wrapper.classes()).toContain(classes.host);
  });

  it('should not render children in icon-only mode', () => {
    // The tooltip branch renders the popper alongside the trigger, so the
    // component has no single root and the button has to be looked up.
    const button = renderButton({
      icon: PlusIcon,
      iconType: 'icon-only',
    }).get('button');

    expect(button.text()).not.toContain('label');
    expect(button.classes()).toContain(classes.iconOnly);
  });

  describe('prop: variant', () => {
    it('should render base-primary by default', () => {
      expect(renderButton().classes()).toContain(
        classes.variant('base-primary'),
      );
    });

    it.each(variants)('should add the class for %s', (variant) => {
      expect(renderButton({ variant }).classes()).toContain(
        classes.variant(variant),
      );
    });
  });

  describe('prop: size', () => {
    it('should render main by default', () => {
      expect(renderButton().classes()).toContain(classes.size('main'));
    });

    it.each(['main', 'sub', 'minor'] as const)(
      'should add the class for %s',
      (size) => {
        expect(renderButton({ size }).classes()).toContain(classes.size(size));
      },
    );
  });

  describe('prop: disabled', () => {
    it('should set disabled and aria-disabled', () => {
      const wrapper = renderButton({ disabled: true });

      expect(wrapper.classes()).toContain(classes.disabled);
      expect(wrapper.attributes('disabled')).toBe('');
      expect(wrapper.attributes('aria-disabled')).toBe('true');
    });

    it('should render aria-disabled false when enabled', () => {
      expect(renderButton().attributes('aria-disabled')).toBe('false');
    });

    it('should swallow clicks while disabled', async () => {
      const onClick = vi.fn();
      const wrapper = renderButton({ disabled: true }, { attrs: { onClick } });

      await wrapper.trigger('click');

      expect(onClick).not.toHaveBeenCalled();
    });

    it('should forward clicks while enabled', async () => {
      const onClick = vi.fn();
      const wrapper = renderButton({}, { attrs: { onClick } });

      await wrapper.trigger('click');

      expect(onClick).toHaveBeenCalledTimes(1);
    });
  });

  describe('prop: loading', () => {
    it('should add the loading class and render a spinner', () => {
      const wrapper = renderButton({ loading: true });

      expect(wrapper.classes()).toContain(classes.loading);
      expect(wrapper.find(`.${spinClasses.spin}`).exists()).toBe(true);
    });

    it('should replace the icon with the spinner', () => {
      const wrapper = renderButton({
        icon: PlusIcon,
        iconType: 'leading',
        loading: true,
      });

      expect(wrapper.find(`.${spinClasses.spin}`).exists()).toBe(true);
      expect(wrapper.find('.mzn-icon').exists()).toBe(false);
      expect(wrapper.text()).not.toContain('label');
    });

    it('should swallow clicks while loading', async () => {
      const onClick = vi.fn();
      const wrapper = renderButton({ loading: true }, { attrs: { onClick } });

      await wrapper.trigger('click');

      expect(onClick).not.toHaveBeenCalled();
    });
  });

  describe('prop: icon', () => {
    it('should render the icon before the text when leading', () => {
      const wrapper = renderButton({ icon: PlusIcon, iconType: 'leading' });

      expect(wrapper.classes()).toContain(classes.iconLeading);
      expect(
        wrapper.element.firstElementChild?.classList.contains('mzn-icon'),
      ).toBe(true);
      expect(wrapper.text()).toContain('label');
    });

    it('should render the icon after the text when trailing', () => {
      const wrapper = renderButton({ icon: PlusIcon, iconType: 'trailing' });

      expect(wrapper.classes()).toContain(classes.iconTrailing);
      expect(
        wrapper.element.lastElementChild?.classList.contains('mzn-icon'),
      ).toBe(true);
      expect(wrapper.text()).toContain('label');
    });

    it('should render no icon without one', () => {
      expect(renderButton().find('.mzn-icon').exists()).toBe(false);
    });
  });

  describe('tooltip in icon-only mode', () => {
    it('should show the children as a tooltip on hover', async () => {
      const wrapper = renderButton(
        { icon: PlusIcon, iconType: 'icon-only' },
        { text: 'add item' },
      );

      await wrapper.get('button').trigger('mouseenter');
      await flushPromises();

      const tooltip = document.body.querySelector(`.${tooltipClasses.host}`);

      expect(tooltip?.textContent).toBe('add item');
      expect(wrapper.get('button').attributes('aria-describedby')).toBe(
        tooltip?.id,
      );
    });

    // A row of icon-only buttons is packed tighter than a tooltip is tall, so
    // the tooltip must not take the click meant for the next button (#569).
    it('should render a non-interactive tooltip so it cannot cover a neighbouring control', async () => {
      const wrapper = renderButton(
        { icon: PlusIcon, iconType: 'icon-only' },
        { text: 'add item' },
      );

      await wrapper.get('button').trigger('mouseenter');
      await flushPromises();

      expect(
        document.body.querySelector(`.${tooltipClasses.host}`)?.classList,
      ).toContain(tooltipClasses.disableInteractive);
    });

    // In place, the tooltip lives in the button's own stacking context, so a
    // pinned Table cell of the next row paints over it (#527).
    it('should portal the tooltip out of the button position', async () => {
      const wrapper = renderButton(
        { icon: PlusIcon, iconType: 'icon-only' },
        { text: 'add item' },
      );
      const button = wrapper.get('button');

      await button.trigger('mouseenter');
      await flushPromises();

      const tooltip = document.body.querySelector(`.${tooltipClasses.host}`);

      expect(tooltip).not.toBeNull();
      expect(tooltip?.parentElement).not.toBe(button.element.parentElement);
    });

    // A Dropdown marks its trigger with `aria-expanded` and `aria-haspopup`.
    // The tooltip must not cover the menu the button just opened.
    it('should not show the tooltip while the button reports an expanded popup', async () => {
      const wrapper = renderButton(
        { icon: PlusIcon, iconType: 'icon-only' },
        {
          attrs: { 'aria-expanded': true, 'aria-haspopup': 'listbox' },
          text: 'more actions',
        },
      );
      const button = wrapper.get('button');

      await button.trigger('mouseenter');
      await flushPromises();

      expect(document.body.querySelector(`.${tooltipClasses.host}`)).toBeNull();
      expect(button.attributes('aria-describedby')).toBeUndefined();
    });

    it('should hide an open tooltip once the popup expands, keeping the same button node', async () => {
      const wrapper = renderButton(
        { icon: PlusIcon, iconType: 'icon-only' },
        {
          attrs: { 'aria-expanded': false, 'aria-haspopup': 'listbox' },
          text: 'more actions',
        },
      );
      const button = wrapper.get('button').element;

      await wrapper.get('button').trigger('mouseenter');
      await flushPromises();

      expect(
        document.body.querySelector(`.${tooltipClasses.host}`),
      ).not.toBeNull();

      await wrapper.setProps({ 'aria-expanded': true } as never);
      await flushPromises();

      expect(document.body.querySelector(`.${tooltipClasses.host}`)).toBeNull();
      expect(wrapper.get('button').element).toBe(button);
    });

    // A disclosure (e.g. an expand/collapse toggle) reports `aria-expanded`
    // without a popup: nothing floats over the tooltip, so it stays.
    it.each([
      ['without aria-haspopup', {}],
      ['with aria-haspopup="false"', { 'aria-haspopup': 'false' }],
    ])(
      'should still show the tooltip on an expanded disclosure %s',
      async (_, popupAttrs) => {
        const wrapper = renderButton(
          { icon: PlusIcon, iconType: 'icon-only' },
          { attrs: { 'aria-expanded': true, ...popupAttrs }, text: 'collapse' },
        );

        await wrapper.get('button').trigger('mouseenter');
        await flushPromises();

        expect(
          document.body.querySelector(`.${tooltipClasses.host}`),
        ).not.toBeNull();
      },
    );

    it('should not show a tooltip when disabledTooltip is set', async () => {
      const wrapper = renderButton({
        disabledTooltip: true,
        icon: PlusIcon,
        iconType: 'icon-only',
      });

      await wrapper.get('button').trigger('mouseenter');
      await flushPromises();

      expect(document.body.querySelector(`.${tooltipClasses.host}`)).toBeNull();
    });

    it('should keep a consumer aria-describedby alongside the tooltip id', async () => {
      const wrapper = renderButton(
        { icon: PlusIcon, iconType: 'icon-only' },
        { attrs: { 'aria-describedby': 'hint' } },
      );

      await wrapper.get('button').trigger('mouseenter');
      await flushPromises();

      const tooltip = document.body.querySelector(`.${tooltipClasses.host}`);

      expect(wrapper.get('button').attributes('aria-describedby')).toBe(
        `hint ${tooltip?.id}`,
      );
    });

    it('should still call a consumer focus handler', async () => {
      const onFocus = vi.fn();
      const wrapper = renderButton(
        { icon: PlusIcon, iconType: 'icon-only' },
        { attrs: { onFocus } },
      );

      await wrapper.get('button').trigger('focus');

      expect(onFocus).toHaveBeenCalledTimes(1);
    });
  });

  describe('ref forwarding', () => {
    /** Mount the button under a parent that keeps whatever the ref hands it. */
    const renderWithRef = (props: Partial<ButtonProps> = {}) => {
      let captured: HTMLElement | null = null;

      const wrapper = mount(
        defineComponent({
          setup() {
            return () =>
              h(
                MznButton,
                {
                  ...props,
                  ref: (value: Element | ComponentPublicInstance | null) => {
                    captured = resolveElement(value);
                  },
                },
                { default: () => 'Add' },
              );
          },
        }),
        { attachTo: document.body },
      );

      return { captured: () => captured, wrapper };
    };

    it('should hand a consumer the rendered element', () => {
      const { captured, wrapper } = renderWithRef();

      expect(captured()).toBe(wrapper.get('button').element);
    });

    // The tooltip branch renders the popper alongside the button, so the
    // component's own root is a fragment and `$el` is its anchor node. A
    // consumer that positions against the button — Dropdown does — needs the
    // button itself, and the tooltip still needs the same element for its own
    // target, so the two refs compose rather than replace one another.
    it('should hand a consumer the button even behind the tooltip', () => {
      const { captured, wrapper } = renderWithRef({
        icon: PlusIcon,
        iconType: 'icon-only',
      });

      expect(wrapper.find(`.${tooltipClasses.host}`).exists()).toBe(false);
      expect(captured()).toBe(wrapper.get('button').element);
    });

    it('should still show the tooltip on hover', async () => {
      const { wrapper } = renderWithRef({
        icon: PlusIcon,
        iconType: 'icon-only',
      });

      await wrapper.get('button').trigger('mouseenter');
      await flushPromises();

      expect(document.querySelector(`.${tooltipClasses.host}`)).not.toBeNull();
    });
  });

  describe('attributes', () => {
    it('should append a consumer class', () => {
      expect(renderButton({}, { attrs: { class: 'foo' } }).classes()).toContain(
        'foo',
      );
    });

    it('should forward unknown attributes', () => {
      const wrapper = renderButton({}, { attrs: { 'data-testid': 'x' } });

      expect(wrapper.attributes('data-testid')).toBe('x');
    });
  });
});
