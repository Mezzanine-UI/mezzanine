import { MOTION_DURATION, MOTION_EASING } from '@mezzanine-ui/system/motion';

/** React's `fadeProps` in `TagGroup.tsx`. */
const FADE_TRANSITION = `opacity ${MOTION_DURATION.fast}ms ${MOTION_EASING.standard}`;

/** How long to wait for a `transitionend` past the transition's own length. */
const END_TIMEOUT_MARGIN = 50;

/**
 * Fades the children of a tag group in and out, as React's `TagGroup` does with
 * a `TransitionGroup`. Angular takes a removed child out of the DOM at once, so
 * the child is put back where it was until its fade ends. A child that only
 * moves is left alone.
 *
 * @returns Stops watching and drops the children still fading out.
 */
export function fadeTagGroupItems(host: HTMLElement): () => void {
  const items = new Set<HTMLElement>();
  const leaving = new Map<HTMLElement, () => void>();

  const enter = (item: HTMLElement): void => {
    items.add(item);
    // Without a transition here, or an item that was already painted would
    // first animate towards 0.
    item.style.transition = 'none';
    item.style.opacity = '0';
    item.getBoundingClientRect();
    item.style.transition = FADE_TRANSITION;
    item.style.opacity = '1';
  };

  const leave = (
    item: HTMLElement,
    { nextSibling, previousSibling }: MutationRecord,
  ): void => {
    items.delete(item);

    if (nextSibling?.parentNode === host) {
      host.insertBefore(item, nextSibling);
    } else if (previousSibling?.parentNode === host) {
      host.insertBefore(item, previousSibling.nextSibling);
    } else {
      host.append(item);
    }

    const finish = (): void => {
      clearTimeout(timer);
      item.removeEventListener('transitionend', onEnd);
      leaving.delete(item);
      item.remove();
    };
    const onEnd = (event: Event): void => {
      if (event.target === item) finish();
    };
    const timer = setTimeout(finish, MOTION_DURATION.fast + END_TIMEOUT_MARGIN);

    item.addEventListener('transitionend', onEnd);
    leaving.set(item, finish);
    item.getBoundingClientRect();
    item.style.opacity = '0';
  };

  const observer = new MutationObserver((records) => {
    // Last removal first, so that neighbours removed together keep their order.
    for (const record of [...records].reverse()) {
      for (const node of Array.from(record.removedNodes)) {
        if (
          node instanceof HTMLElement &&
          items.has(node) &&
          node.parentNode !== host
        ) {
          leave(node, record);
        }
      }
    }

    for (const child of Array.from(host.children)) {
      if (
        child instanceof HTMLElement &&
        !items.has(child) &&
        !leaving.has(child)
      ) {
        enter(child);
      }
    }

    // Drop the records of the children put back above.
    observer.takeRecords();
  });

  for (const child of Array.from(host.children)) {
    if (child instanceof HTMLElement) enter(child);
  }

  observer.observe(host, { childList: true });

  return (): void => {
    observer.disconnect();
    leaving.forEach((finish) => finish());
    items.forEach((item) => {
      item.style.transition = '';
      item.style.opacity = '';
    });
  };
}
