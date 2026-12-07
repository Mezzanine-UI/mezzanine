import { listenPickerEscapeClose } from './picker-escape-close';

function pressKey(target: EventTarget, key: string): KeyboardEvent {
  const event = new KeyboardEvent('keydown', {
    bubbles: true,
    cancelable: true,
    key,
  });

  target.dispatchEvent(event);

  return event;
}

describe('listenPickerEscapeClose', () => {
  let cleanup: (() => void) | undefined;
  let documentKeyDown: jest.Mock;
  let input: HTMLInputElement;

  beforeEach(() => {
    documentKeyDown = jest.fn();
    input = document.createElement('input');
    document.body.appendChild(input);
  });

  afterEach(() => {
    cleanup?.();
    cleanup = undefined;
    document.removeEventListener('keydown', documentKeyDown);
    input.remove();
  });

  function listen(isOpen: boolean): jest.Mock {
    const onClose = jest.fn();

    cleanup = listenPickerEscapeClose({ isOpen: () => isOpen, onClose });
    // Registered after the helper, like a Modal opened around the picker.
    document.addEventListener('keydown', documentKeyDown);

    return onClose;
  }

  it('should close and keep Escape from reaching document while open', () => {
    const onClose = listen(true);
    const event = pressKey(input, 'Escape');

    expect(onClose).toHaveBeenCalledTimes(1);
    expect(event.defaultPrevented).toBe(true);
    expect(documentKeyDown).not.toHaveBeenCalled();
  });

  it('should handle Escape pressed while focus rests on body', () => {
    const onClose = listen(true);

    pressKey(document.body, 'Escape');

    expect(onClose).toHaveBeenCalledTimes(1);
    expect(documentKeyDown).not.toHaveBeenCalled();
  });

  it('should let Escape through while closed', () => {
    const onClose = listen(false);
    const event = pressKey(input, 'Escape');

    expect(onClose).not.toHaveBeenCalled();
    expect(event.defaultPrevented).toBe(false);
    expect(documentKeyDown).toHaveBeenCalledTimes(1);
  });

  it('should ignore other keys', () => {
    const onClose = listen(true);

    pressKey(input, 'Enter');

    expect(onClose).not.toHaveBeenCalled();
    expect(documentKeyDown).toHaveBeenCalledTimes(1);
  });

  it('should ignore Escape during IME composition', () => {
    const onClose = listen(true);

    input.dispatchEvent(
      new KeyboardEvent('keydown', {
        bubbles: true,
        isComposing: true,
        key: 'Escape',
      }),
    );

    expect(onClose).not.toHaveBeenCalled();
  });

  it('should close once for an Escape dispatched on document itself', () => {
    const onClose = listen(true);

    pressKey(document, 'Escape');

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('should stop listening after cleanup', () => {
    const onClose = listen(true);

    cleanup?.();
    pressKey(input, 'Escape');

    expect(onClose).not.toHaveBeenCalled();
    expect(documentKeyDown).toHaveBeenCalledTimes(1);
  });
});
