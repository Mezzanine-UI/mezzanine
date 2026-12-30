import { act, cleanup, render } from '../../../__test-utils__';
import { describeForwardRefToHTMLElement } from '../../../__test-utils__/common';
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
  });
});
