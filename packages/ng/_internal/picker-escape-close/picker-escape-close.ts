import { DestroyRef } from '@angular/core';
import { isImeComposing } from '@mezzanine-ui/core/utils';

/** Options of {@link listenPickerEscapeClose}. */
export interface PickerEscapeCloseOptions {
  /** Stops listening when it fires. */
  readonly destroyRef?: DestroyRef;
  /** Whether the picker's popper is open right now. */
  readonly isOpen: () => boolean;
  /** Closes the popper, discarding any pending change. */
  readonly onClose: () => void;
}

/**
 * Closes a picker's popper on Escape, as React `usePickerDocumentEventClose`.
 *
 * Escape is consumed by closing the popper, so it must not also close a
 * surrounding Modal / Drawer. Those listen on `document`, and listeners on
 * the same node cannot stop each other, so the event is handled one level
 * below, on `document.body`, and stopped there. Every keyboard event passes
 * through body wherever focus is (the input, the portalled popper or body
 * itself). While the popper is closed the event is left alone.
 *
 * @example
 * ```ts
 * import { listenPickerEscapeClose } from '@mezzanine-ui/ng/_internal';
 *
 * constructor() {
 *   listenPickerEscapeClose({
 *     destroyRef: this.destroyRef,
 *     isOpen: () => this.isOpen(),
 *     onClose: () => this.onCancel(),
 *   });
 * }
 * ```
 *
 * @returns A cleanup function to stop listening manually.
 */
export function listenPickerEscapeClose({
  destroyRef,
  isOpen,
  onClose,
}: PickerEscapeCloseOptions): () => void {
  const shouldClose = (event: KeyboardEvent): boolean =>
    event.key === 'Escape' && !isImeComposing(event) && isOpen();

  const onBodyKeyDown = (event: KeyboardEvent): void => {
    if (!shouldClose(event)) return;

    event.preventDefault();
    event.stopPropagation();
    onClose();
  };

  // Fallback for an Escape dispatched on `document` itself, which never
  // passes through body. A real key press always does.
  const onDocumentKeyDown = (event: KeyboardEvent): void => {
    if (!shouldClose(event)) return;

    event.preventDefault();
    onClose();
  };

  document.body.addEventListener('keydown', onBodyKeyDown);
  document.addEventListener('keydown', onDocumentKeyDown);

  const cleanup = (): void => {
    document.body.removeEventListener('keydown', onBodyKeyDown);
    document.removeEventListener('keydown', onDocumentKeyDown);
  };

  destroyRef?.onDestroy(cleanup);

  return cleanup;
}
