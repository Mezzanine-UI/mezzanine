import { useEffect } from 'react';
import { act, cleanup, render } from '../../../__test-utils__';
import { describeForwardRefToHTMLElement } from '../../../__test-utils__/common';
import { initializePortals, resetPortals } from '../../Portal/portalRegistry';
import InputTriggerPopper from '.';

describe('<InputTriggerPopper />', () => {
  afterEach(cleanup);

  describeForwardRefToHTMLElement(HTMLDivElement, (ref) =>
    render(<InputTriggerPopper ref={ref} open />),
  );

  it('should bind host class', () => {
    render(<InputTriggerPopper open />);

    const element = document.querySelector('.mzn-input-trigger-popper');

    expect(element).toBeInstanceOf(HTMLDivElement);
  });

  it('should render children', () => {
    render(<InputTriggerPopper open>foo</InputTriggerPopper>);

    const element = document.querySelector('.mzn-input-trigger-popper');

    expect(element?.textContent).toBe('foo');
  });

  describe('fade', () => {
    const getPopper = () =>
      document.querySelector<HTMLElement>('.mzn-input-trigger-popper');

    beforeEach(() => {
      jest.useFakeTimers();
    });

    afterEach(() => {
      jest.useRealTimers();
    });

    it('should run the enter transition on the element that ends up in the portal', () => {
      const { rerender } = render(
        <InputTriggerPopper open={false}>foo</InputTriggerPopper>,
      );

      expect(getPopper()).toBeNull();

      rerender(<InputTriggerPopper open>foo</InputTriggerPopper>);

      expect(getPopper()?.closest('#mzn-portal-container')).not.toBeNull();
      expect(getPopper()?.style.transition).toContain('opacity');
    });

    it('should be inert while fading out and unmount afterwards', () => {
      const { rerender } = render(
        <InputTriggerPopper open>foo</InputTriggerPopper>,
      );

      act(() => {
        jest.runAllTimers();
      });

      expect(getPopper()?.hasAttribute('inert')).toBe(false);

      rerender(<InputTriggerPopper open={false}>foo</InputTriggerPopper>);

      expect(getPopper()?.hasAttribute('inert')).toBe(true);

      act(() => {
        jest.runAllTimers();
      });

      expect(getPopper()).toBeNull();
    });

    it('should call each fade callback once per run', () => {
      const onEnter = jest.fn();
      const onEntered = jest.fn();
      const fadeProps = { onEnter, onEntered };
      const { rerender } = render(
        <InputTriggerPopper fadeProps={fadeProps} open={false} />,
      );

      rerender(<InputTriggerPopper fadeProps={fadeProps} open />);

      act(() => {
        jest.runAllTimers();
      });

      expect(onEnter).toHaveBeenCalledTimes(1);
      expect(onEntered).toHaveBeenCalledTimes(1);
    });

    it('should stay in place with `disablePortal`', () => {
      const { container } = render(<InputTriggerPopper disablePortal open />);

      expect(
        container.querySelector('.mzn-input-trigger-popper'),
      ).not.toBeNull();
    });

    it('should only treat the first render as appearing', () => {
      const onEnter = jest.fn();
      const fadeProps = { appear: false, onEnter };
      const { rerender } = render(
        <InputTriggerPopper fadeProps={fadeProps} open />,
      );

      expect(getPopper()).not.toBeNull();
      expect(onEnter).not.toHaveBeenCalled();

      rerender(<InputTriggerPopper fadeProps={fadeProps} open={false} />);
      act(() => {
        jest.runAllTimers();
      });
      rerender(<InputTriggerPopper fadeProps={fadeProps} open />);

      expect(onEnter).toHaveBeenCalledTimes(1);
      expect(onEnter).toHaveBeenCalledWith(getPopper(), false);
    });

    it('should mount the children once per opening', () => {
      const onMount = jest.fn();
      const Child = () => {
        useEffect(() => onMount(), []);

        return null;
      };
      const { rerender } = render(
        <InputTriggerPopper open={false}>
          <Child />
        </InputTriggerPopper>,
      );

      rerender(
        <InputTriggerPopper open>
          <Child />
        </InputTriggerPopper>,
      );

      expect(onMount).toHaveBeenCalledTimes(1);
    });

    it('should mount the children and enter once when open from the start', () => {
      const onEnter = jest.fn();
      const onMount = jest.fn();
      const Child = () => {
        useEffect(() => onMount(), []);

        return null;
      };

      render(
        <InputTriggerPopper fadeProps={{ onEnter }} open>
          <Child />
        </InputTriggerPopper>,
      );

      expect(onMount).toHaveBeenCalledTimes(1);
      expect(onEnter).toHaveBeenCalledTimes(1);
      expect(onEnter).toHaveBeenCalledWith(getPopper(), true);
    });

    it('should follow `keepMount` and `lazyMount`', () => {
      const fadeProps = { keepMount: true, lazyMount: false };
      const { rerender } = render(
        <InputTriggerPopper fadeProps={fadeProps} open={false} />,
      );
      const popper = getPopper();

      expect(popper?.style.opacity).toBe('0');
      expect(popper?.hasAttribute('inert')).toBe(true);

      rerender(<InputTriggerPopper fadeProps={fadeProps} open />);
      act(() => {
        jest.runAllTimers();
      });
      rerender(<InputTriggerPopper fadeProps={fadeProps} open={false} />);
      act(() => {
        jest.runAllTimers();
      });

      expect(getPopper()).toBe(popper);
    });
  });

  describe('portal container', () => {
    const removeContainers = () => {
      document.getElementById('mzn-portal-container')?.remove();
      document.getElementById('mzn-alert-container')?.remove();
      resetPortals();
    };

    beforeEach(removeContainers);
    afterEach(removeContainers);

    it('should not create the container while closed', () => {
      render(<InputTriggerPopper open={false} />);

      expect(document.getElementById('mzn-portal-container')).toBeNull();
    });

    it('should leave the root to an app that sets it in an effect', () => {
      const App = ({ open }: { open: boolean }) => {
        useEffect(() => initializePortals('#app'), []);

        return (
          <div id="app">
            <InputTriggerPopper open={open} />
          </div>
        );
      };
      const { rerender } = render(<App open={false} />);

      rerender(<App open />);

      expect(
        document.querySelector(
          '#app > #mzn-portal-container > .mzn-input-trigger-popper',
        ),
      ).not.toBeNull();
    });

    it('should look up the container again on every opening', () => {
      jest.useFakeTimers();

      const { rerender } = render(<InputTriggerPopper open />);

      rerender(<InputTriggerPopper open={false} />);
      act(() => {
        jest.runAllTimers();
      });
      removeContainers();
      rerender(<InputTriggerPopper open />);

      expect(
        document.querySelector(
          '#mzn-portal-container > .mzn-input-trigger-popper',
        ),
      ).not.toBeNull();

      jest.useRealTimers();
    });

    it('should put the popper opened last on top', () => {
      const App = ({ first, second }: { first: boolean; second: boolean }) => (
        <>
          <InputTriggerPopper open={first}>first</InputTriggerPopper>
          <InputTriggerPopper open={second}>second</InputTriggerPopper>
        </>
      );
      const { rerender } = render(<App first={false} second={false} />);

      rerender(<App first={false} second />);
      rerender(<App first second />);

      expect(
        document.getElementById('mzn-portal-container')?.lastElementChild
          ?.textContent,
      ).toBe('first');
    });
  });
});
