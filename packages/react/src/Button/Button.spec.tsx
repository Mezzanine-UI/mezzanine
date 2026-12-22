import { createRef } from 'react';
import { PlusIcon, SearchIcon } from '@mezzanine-ui/icons';
import { ButtonSize, ButtonVariant } from '@mezzanine-ui/core/button';
import { tooltipClasses } from '@mezzanine-ui/core/tooltip';
import { act, cleanup, fireEvent, render } from '../../__test-utils__';
import {
  describeForwardRefToHTMLElement,
  describeHostElementClassNameAppendable,
} from '../../__test-utils__/common';
import Button from './Button';

jest.useFakeTimers();

describe('<Button />', () => {
  afterEach(cleanup);

  describeForwardRefToHTMLElement(HTMLButtonElement, (ref) =>
    render(<Button ref={ref} />),
  );

  describeHostElementClassNameAppendable('foo', (className) =>
    render(<Button className={className} />),
  );

  it('should render the text content', () => {
    const { getHostHTMLElement } = render(<Button>Hello</Button>);
    const element = getHostHTMLElement();

    expect(element.textContent).toBe('Hello');
  });

  it('should not render children if icon-only mode', () => {
    const { getHostHTMLElement } = render(
      <Button icon={PlusIcon} iconType="icon-only" />,
    );
    const element = getHostHTMLElement();

    expect(element.textContent).toBe('');
  });

  describe('prop: variant', () => {
    it('should render variant="base-primary" by default', () => {
      const { getHostHTMLElement } = render(<Button />);
      const element = getHostHTMLElement();

      expect(
        element.classList.contains('mzn-button--base-primary'),
      ).toBeTruthy();
    });

    const variants: ButtonVariant[] = [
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
    ];

    variants.forEach((variant) => {
      it(`should add class if variant="${variant}"`, () => {
        const { getHostHTMLElement } = render(<Button variant={variant} />);
        const element = getHostHTMLElement();

        expect(
          element.classList.contains(`mzn-button--${variant}`),
        ).toBeTruthy();
      });
    });
  });

  describe('prop: size', () => {
    it('should render size="main" by default', () => {
      const { getHostHTMLElement } = render(<Button />);
      const element = getHostHTMLElement();

      expect(element.classList.contains('mzn-button--main')).toBeTruthy();
    });

    const sizes: ButtonSize[] = ['main', 'sub', 'minor'];

    sizes.forEach((size) => {
      it(`should add class if size="${size}"`, () => {
        const { getHostHTMLElement } = render(<Button size={size} />);
        const element = getHostHTMLElement();

        expect(element.classList.contains(`mzn-button--${size}`)).toBeTruthy();
      });
    });
  });

  describe('prop: component', () => {
    it('should render by button tag as default', () => {
      const { getHostHTMLElement } = render(<Button />);
      const element = getHostHTMLElement();

      expect(element.tagName.toLowerCase()).toBe('button');
    });

    it('should render as anchor tag when component="a"', () => {
      const { getHostHTMLElement } = render(<Button component="a" />);
      const element = getHostHTMLElement();

      expect(element.tagName.toLowerCase()).toBe('a');
    });

    it('should render custom component', () => {
      const CustomComponent = (props: any) => <div {...props} data-custom />;
      const { getHostHTMLElement } = render(
        <Button component={CustomComponent} />,
      );
      const element = getHostHTMLElement();

      expect(element.tagName.toLowerCase()).toBe('div');
      expect(element.hasAttribute('data-custom')).toBeTruthy();
    });
  });

  describe('prop: disabled', () => {
    it('should has disabled and aria-disabled attributes', () => {
      [false, true].forEach((disabled) => {
        const { getHostHTMLElement } = render(<Button disabled={disabled} />);
        const element = getHostHTMLElement();

        expect(element.classList.contains('mzn-button--disabled')).toBe(
          disabled,
        );
        expect(element.hasAttribute('disabled')).toBe(disabled);
        expect(element.getAttribute('aria-disabled')).toBe(`${disabled}`);
      });
    });

    it('aria-disabled from props should not override', () => {
      const { getHostHTMLElement } = render(
        <Button aria-disabled={false} disabled />,
      );
      const element = getHostHTMLElement();

      expect(element.getAttribute('aria-disabled')).toBe('true');
    });
  });

  describe('prop: loading', () => {
    [false, true].forEach((loading) => {
      const message = loading
        ? 'should add class if loading=true'
        : 'should not add class if loading=false';

      it(message, () => {
        const { getHostHTMLElement } = render(<Button loading={loading} />);
        const element = getHostHTMLElement();

        expect(element.classList.contains('mzn-button--loading')).toBe(loading);
      });
    });

    it('should render Spin when loading=true', () => {
      const { getHostHTMLElement } = render(<Button loading>Hello</Button>);
      const element = getHostHTMLElement();

      expect(element.querySelector('.mzn-spin__spin')).not.toBeNull();
    });

    it('should replace icon with Spin when loading=true', () => {
      const { getHostHTMLElement } = render(
        <Button icon={PlusIcon} iconType="leading" loading>
          Hello
        </Button>,
      );
      const element = getHostHTMLElement();

      expect(element.querySelector('.mzn-spin__spin')).not.toBeNull();
      expect(element.querySelector('.mzn-icon')).toBeNull();
    });
  });

  describe('prop: icon', () => {
    describe('iconType: leading', () => {
      it('should render icon before text', () => {
        const { getHostHTMLElement } = render(
          <Button icon={PlusIcon} iconType="leading">
            Hello
          </Button>,
        );
        const element = getHostHTMLElement();

        expect(
          element.classList.contains('mzn-button--icon-leading'),
        ).toBeTruthy();
        expect(element.firstElementChild?.tagName.toLowerCase()).toBe('i');
        expect(element.firstElementChild?.getAttribute('data-icon-name')).toBe(
          PlusIcon.name,
        );
        expect(element.textContent).toBe('Hello');
      });
    });

    describe('iconType: trailing', () => {
      it('should render icon after text', () => {
        const { getHostHTMLElement } = render(
          <Button icon={SearchIcon} iconType="trailing">
            Hello
          </Button>,
        );
        const element = getHostHTMLElement();

        expect(
          element.classList.contains('mzn-button--icon-trailing'),
        ).toBeTruthy();
        expect(element.lastElementChild?.tagName.toLowerCase()).toBe('i');
        expect(element.lastElementChild?.getAttribute('data-icon-name')).toBe(
          SearchIcon.name,
        );
        expect(element.textContent).toBe('Hello');
      });
    });

    describe('iconOnly', () => {
      it('should render only icon without text', () => {
        const { getHostHTMLElement } = render(
          <Button icon={PlusIcon} iconType="icon-only" />,
        );
        const element = getHostHTMLElement();

        expect(
          element.classList.contains('mzn-button--icon-only'),
        ).toBeTruthy();
        expect(element.textContent).toBe('');
        expect(element.querySelector('i')?.getAttribute('data-icon-name')).toBe(
          PlusIcon.name,
        );
      });

      it('should not render children text when iconType is icon-only', () => {
        const { getHostHTMLElement } = render(
          <Button icon={PlusIcon} iconType="icon-only">
            Hidden Text
          </Button>,
        );
        const element = getHostHTMLElement();

        expect(element.textContent).toBe('');
      });
    });
  });

  describe('prop: tooltip (icon-only mode)', () => {
    it('should still forward the caller ref to the host element while the tooltip branch is active', () => {
      const ref = createRef<HTMLButtonElement>();

      render(
        <Button icon={PlusIcon} iconType="icon-only" ref={ref}>
          More actions
        </Button>,
      );

      expect(ref.current).toBeInstanceOf(HTMLButtonElement);
      expect(ref.current?.classList.contains('mzn-button')).toBeTruthy();
    });

    it('should forward the caller ref and still open the tooltip on hover', async () => {
      const ref = createRef<HTMLButtonElement>();

      render(
        <Button icon={PlusIcon} iconType="icon-only" ref={ref}>
          More actions
        </Button>,
      );

      await act(async () => {
        fireEvent.mouseEnter(ref.current!);
      });

      const tooltip = document.querySelector('[data-popper-placement]');

      expect(tooltip).not.toBeNull();
      expect(tooltip?.textContent).toBe('More actions');
    });

    it('should open the tooltip on keyboard focus and describe the button while open', async () => {
      const ref = createRef<HTMLButtonElement>();

      render(
        <Button icon={PlusIcon} iconType="icon-only" ref={ref}>
          Add new item
        </Button>,
      );

      expect(ref.current?.getAttribute('aria-describedby')).toBeNull();

      // Tooltip 以 `:focus-visible` 收斂 focus 觸發，所以要真的移動焦點，
      // 單純 dispatch focus 事件不會開啟提示。
      await act(async () => {
        ref.current!.focus();
      });

      const describedBy = ref.current?.getAttribute('aria-describedby');

      expect(describedBy).toBeTruthy();

      const tooltip = document.getElementById(describedBy!);

      expect(tooltip?.getAttribute('role')).toBe('tooltip');
      expect(tooltip?.textContent).toBe('Add new item');

      await act(async () => {
        ref.current!.blur();
      });

      expect(document.querySelector('[data-popper-placement]')).toBeNull();
    });

    it('should still call the caller onFocus/onBlur handlers in icon-only mode', async () => {
      const onBlur = jest.fn();
      const onFocus = jest.fn();
      const ref = createRef<HTMLButtonElement>();

      render(
        <Button
          icon={PlusIcon}
          iconType="icon-only"
          onBlur={onBlur}
          onFocus={onFocus}
          ref={ref}
        >
          Add new item
        </Button>,
      );

      await act(async () => {
        fireEvent.focus(ref.current!);
        fireEvent.blur(ref.current!);
      });

      expect(onFocus).toHaveBeenCalledTimes(1);
      expect(onBlur).toHaveBeenCalledTimes(1);
    });

    it('should show tooltip on hover when iconType is icon-only and children provided', async () => {
      const { getHostHTMLElement } = render(
        <Button icon={PlusIcon} iconType="icon-only">
          Add new item
        </Button>,
      );
      const element = getHostHTMLElement();

      await act(async () => {
        fireEvent.mouseEnter(element);
      });

      const tooltip = document.querySelector('[data-popper-placement]');

      expect(tooltip).not.toBeNull();
      expect(tooltip?.textContent).toBe('Add new item');
    });

    // A row of icon-only buttons is packed tighter than a tooltip is tall, so
    // the tooltip must not take the click meant for the next button (#569).
    it('should render a non-interactive tooltip so it cannot cover a neighbouring control', async () => {
      const { getHostHTMLElement } = render(
        <Button icon={PlusIcon} iconType="icon-only">
          Add new item
        </Button>,
      );

      await act(async () => {
        fireEvent.mouseEnter(getHostHTMLElement());
      });

      const tooltip = document.querySelector('[data-popper-placement]');

      expect(
        tooltip?.classList.contains(tooltipClasses.disableInteractive),
      ).toBe(true);
    });

    it('should portal the tooltip out of the button position so ancestor stacking contexts cannot cover it', async () => {
      const { container, getHostHTMLElement } = render(
        <Button icon={PlusIcon} iconType="icon-only">
          Add new item
        </Button>,
      );
      const element = getHostHTMLElement();

      await act(async () => {
        fireEvent.mouseEnter(element);
      });

      const tooltip = document.querySelector('[data-popper-placement]');

      expect(tooltip).not.toBeNull();
      expect(container.contains(tooltip)).toBe(false);
    });

    // A Dropdown marks its trigger with `aria-expanded` and `aria-haspopup`.
    // The tooltip must not cover the menu the button just opened.
    it('should not show the tooltip while the button reports an expanded popup', async () => {
      const { getHostHTMLElement } = render(
        <Button
          aria-expanded
          aria-haspopup="listbox"
          icon={PlusIcon}
          iconType="icon-only"
        >
          More actions
        </Button>,
      );
      const element = getHostHTMLElement();

      await act(async () => {
        fireEvent.mouseEnter(element);
      });

      expect(document.querySelector('[data-popper-placement]')).toBeNull();
      expect(element.getAttribute('aria-describedby')).toBeNull();
    });

    it('should hide an open tooltip once the popup expands, keeping the same button node', async () => {
      const { getHostHTMLElement, rerender } = render(
        <Button
          aria-expanded={false}
          aria-haspopup="listbox"
          icon={PlusIcon}
          iconType="icon-only"
        >
          More actions
        </Button>,
      );
      const element = getHostHTMLElement();

      await act(async () => {
        fireEvent.mouseEnter(element);
      });

      expect(document.querySelector('[data-popper-placement]')).not.toBeNull();

      rerender(
        <Button
          aria-expanded
          aria-haspopup="listbox"
          icon={PlusIcon}
          iconType="icon-only"
        >
          More actions
        </Button>,
      );

      expect(document.querySelector('[data-popper-placement]')).toBeNull();
      expect(getHostHTMLElement()).toBe(element);
    });

    // A disclosure (e.g. an expand/collapse toggle) reports `aria-expanded`
    // without a popup: nothing floats over the tooltip, so it stays.
    it.each([
      ['without aria-haspopup', {}],
      ['with aria-haspopup="false"', { 'aria-haspopup': 'false' as const }],
    ])(
      'should still show the tooltip on an expanded disclosure %s',
      async (_, popupProps) => {
        const { getHostHTMLElement } = render(
          <Button
            aria-expanded
            icon={PlusIcon}
            iconType="icon-only"
            {...popupProps}
          >
            Collapse
          </Button>,
        );
        const element = getHostHTMLElement();

        await act(async () => {
          fireEvent.mouseEnter(element);
        });

        expect(
          document.querySelector('[data-popper-placement]'),
        ).not.toBeNull();
      },
    );

    it('should not show tooltip when disabledTooltip is true', async () => {
      const { getHostHTMLElement } = render(
        <Button disabledTooltip icon={PlusIcon} iconType="icon-only">
          Add new item
        </Button>,
      );
      const element = getHostHTMLElement();

      await act(async () => {
        fireEvent.mouseEnter(element);
      });

      const tooltip = document.querySelector('[data-popper-placement]');

      expect(tooltip).toBeNull();
    });

    it('should not show tooltip when no children provided', async () => {
      const { getHostHTMLElement } = render(
        <Button icon={PlusIcon} iconType="icon-only" />,
      );
      const element = getHostHTMLElement();

      await act(async () => {
        fireEvent.mouseEnter(element);
      });

      const tooltip = document.querySelector('[data-popper-placement]');

      expect(tooltip).toBeNull();
    });

    it('should use tooltipPosition for placement', async () => {
      const { getHostHTMLElement } = render(
        <Button icon={PlusIcon} iconType="icon-only" tooltipPosition="top">
          Add new item
        </Button>,
      );
      const element = getHostHTMLElement();

      await act(async () => {
        fireEvent.mouseEnter(element);
      });

      const tooltip = document.querySelector('[data-popper-placement]');

      expect(tooltip).not.toBeNull();
      expect(tooltip?.getAttribute('data-popper-placement')).toBe('top');
    });

    it('should not show tooltip for non icon-only buttons', async () => {
      const { getHostHTMLElement } = render(
        <Button icon={PlusIcon} iconType="leading">
          Add new item
        </Button>,
      );
      const element = getHostHTMLElement();

      await act(async () => {
        fireEvent.mouseEnter(element);
      });

      const tooltip = document.querySelector('[data-popper-placement]');

      expect(tooltip).toBeNull();
    });
  });

  describe('prop: onClick', () => {
    it('should be fired on click event', () => {
      const onClick = jest.fn();
      const { getHostHTMLElement } = render(<Button onClick={onClick} />);
      const element = getHostHTMLElement();

      fireEvent.click(element);

      expect(onClick).toHaveBeenCalledTimes(1);
    });

    it('should not be fired if disabled=true', () => {
      const onClick = jest.fn();
      const { getHostHTMLElement } = render(
        <Button disabled onClick={onClick} />,
      );
      const element = getHostHTMLElement();

      fireEvent.click(element);

      expect(onClick).not.toHaveBeenCalled();
    });

    it('should not be fired if loading=true', () => {
      const onClick = jest.fn();
      const { getHostHTMLElement } = render(
        <Button loading onClick={onClick} />,
      );
      const element = getHostHTMLElement();

      fireEvent.click(element);

      expect(onClick).not.toHaveBeenCalled();
    });
  });

  describe('combinations', () => {
    it('should work with variant + size', () => {
      const { getHostHTMLElement } = render(
        <Button variant="destructive-primary" size="minor">
          Delete
        </Button>,
      );
      const element = getHostHTMLElement();

      expect(
        element.classList.contains('mzn-button--destructive-primary'),
      ).toBeTruthy();
      expect(element.classList.contains('mzn-button--minor')).toBeTruthy();
    });

    it('should work with variant + icon', () => {
      const { getHostHTMLElement } = render(
        <Button icon={PlusIcon} iconType="leading" variant="base-secondary">
          Add
        </Button>,
      );
      const element = getHostHTMLElement();

      expect(
        element.classList.contains('mzn-button--base-secondary'),
      ).toBeTruthy();
      expect(
        element.classList.contains('mzn-button--icon-leading'),
      ).toBeTruthy();
    });

    it('should work with all states', () => {
      const { getHostHTMLElement } = render(
        <Button
          disabled
          icon={SearchIcon}
          iconType="trailing"
          size="sub"
          variant="destructive-primary"
        >
          Complex
        </Button>,
      );
      const element = getHostHTMLElement();

      expect(
        element.classList.contains('mzn-button--destructive-primary'),
      ).toBeTruthy();
      expect(element.classList.contains('mzn-button--sub')).toBeTruthy();
      expect(element.classList.contains('mzn-button--disabled')).toBeTruthy();
      expect(
        element.classList.contains('mzn-button--icon-trailing'),
      ).toBeTruthy();
    });
  });
});
