import {
  inlineMessageGroupClasses,
  inlineMessageGroupPrefix,
} from '@mezzanine-ui/core/inline-message';
import InlineMessage, { InlineMessageGroup } from '.';
import { cleanup, fireEvent, render } from '../../__test-utils__';
import {
  describeForwardRefToHTMLElement,
  describeHostElementClassNameAppendable,
} from '../../__test-utils__/common';

describe('<InlineMessageGroup />', () => {
  afterEach(cleanup);

  describeForwardRefToHTMLElement(HTMLDivElement, (ref) =>
    render(<InlineMessageGroup ref={ref} />),
  );

  describeHostElementClassNameAppendable(
    inlineMessageGroupPrefix,
    (className) => render(<InlineMessageGroup className={className} />),
  );

  it('should render items via props', () => {
    const message = '這是一則測試訊息';

    const { getByText } = render(
      <InlineMessageGroup
        items={[
          {
            key: 'info',
            severity: 'info',
            content: message,
          },
        ]}
      />,
    );

    expect(getByText(message)).toBeInstanceOf(HTMLElement);
  });

  it('should forward multiline to each item', () => {
    const { getHostHTMLElement } = render(
      <InlineMessageGroup
        items={[
          { key: 'a', severity: 'info', content: 'A', multiline: true },
          { key: 'b', severity: 'warning', content: 'B' },
        ]}
      />,
    );
    const messages = Array.from(
      getHostHTMLElement().querySelectorAll('.mzn-inline-message'),
    );

    expect(
      messages.map((el) =>
        el.classList.contains('mzn-inline-message--multiline'),
      ),
    ).toEqual([true, false]);
  });

  it('should trigger onItemClose when message closes', () => {
    const onItemClose = jest.fn();
    const onClose = jest.fn();

    const { getByRole } = render(
      <InlineMessageGroup
        onItemClose={onItemClose}
        items={[
          {
            key: 'info',
            severity: 'info',
            content: '資訊訊息',
            onClose,
          },
        ]}
      />,
    );

    fireEvent.click(getByRole('button', { name: 'Close' }));

    expect(onClose).toHaveBeenCalledTimes(1);
    expect(onItemClose).toHaveBeenCalledTimes(1);
    expect(onItemClose).toHaveBeenCalledWith('info');
  });

  it('should accept custom children', () => {
    const { getHostHTMLElement } = render(
      <InlineMessageGroup>
        <InlineMessage content="自訂訊息" severity="warning" />
      </InlineMessageGroup>,
    );

    expect(
      getHostHTMLElement().classList.contains(inlineMessageGroupClasses.host),
    ).toBeTruthy();
  });
});
