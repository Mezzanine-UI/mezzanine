import { useRef } from 'react';
import { act, cleanup, fireEvent, render } from '../../__test-utils__';
import { usePickerDocumentEventClose } from '..';

const wait = () =>
  act(async () => {
    await new Promise((resolve) => {
      setTimeout(resolve, 10);
    });
  });

function CustomPicker({ onChangeClose }: { onChangeClose: VoidFunction }) {
  const anchorRef = useRef<HTMLInputElement>(null);
  const popperRef = useRef<HTMLDivElement>(null);

  usePickerDocumentEventClose({
    anchorRef,
    lastElementRefInFlow: anchorRef,
    onChangeClose,
    onClose: onChangeClose,
    open: true,
    popperRef,
  });

  return (
    <>
      <input data-testid="anchor" ref={anchorRef} />
      <div ref={popperRef}>
        <button
          data-testid="inside"
          onClick={(event) => event.stopPropagation()}
          type="button"
        />
      </div>
      <button
        data-testid="outside"
        onClick={(event) => event.stopPropagation()}
        type="button"
      />
    </>
  );
}

describe('usePickerDocumentEventClose', () => {
  afterEach(cleanup);

  it.each([
    ['anchor', 0],
    ['inside', 0],
    ['outside', 1],
  ])(
    'should handle a click on the %s element, also when it is stopped',
    async (testId, calls) => {
      const onChangeClose = jest.fn();
      const { getByTestId } = render(
        <CustomPicker onChangeClose={onChangeClose} />,
      );

      await wait();
      fireEvent.click(getByTestId(testId));
      await wait();

      expect(onChangeClose).toHaveBeenCalledTimes(calls);
    },
  );
});
