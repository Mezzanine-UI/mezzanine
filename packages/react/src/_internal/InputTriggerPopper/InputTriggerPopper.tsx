import { inputTriggerPopperClasses as classes } from '@mezzanine-ui/core/_internal/input-trigger-popper';
import { flip, offset, size } from '@floating-ui/react-dom';
import { type RefAttributes } from 'react';
import Popper, { PopperProps } from '../../Popper';
import Portal from '../../Portal';
import { Fade, FadeProps } from '../../Transition';
import { cx } from '../../utils/cx';

export interface InputTriggerPopperProps extends PopperProps {
  /**
   * Other fade props you may provide to `Fade`.
   */
  fadeProps?: Omit<FadeProps, 'children' | 'in'>;
  /**
   * Whether to set the same width as its reference.
   */
  sameWidth?: boolean;
}

// Middleware to make the popper have the same min-width as the reference element
const sameWidthMiddleware = size({
  apply({ rects, elements }) {
    Object.assign(elements.floating.style, {
      minWidth: `${rects.reference.width}px`,
    });
  },
});

/**
 * The react component for `mezzanine` input popper.
 *
 * The portal wraps the fade and stays mounted while closed: a portal replaces
 * its children once it has found its container, and a fade that already runs
 * would be left on the replaced node. While fading out the popper is `inert`,
 * so a second click on a date cannot start a new selection.
 */
function InputTriggerPopper({
  ref,
  ...props
}: InputTriggerPopperProps & RefAttributes<HTMLDivElement>) {
  const {
    anchor,
    children,
    className,
    container,
    disablePortal,
    fadeProps,
    open,
    options,
    sameWidth,
    ...restPopperProps
  } = props;
  const { middleware = [], ...restPopperOptions } = options || {};

  return (
    <Portal container={container} disablePortal={disablePortal}>
      <Fade {...fadeProps} in={open} ref={ref}>
        <Popper
          {...restPopperProps}
          open
          anchor={anchor}
          className={cx(classes.host, className)}
          disablePortal
          inert={!open}
          /** Prevent event bubble (Because popper may use portal, then click away function would be buggy) */
          onClick={(e) => e.stopPropagation()}
          onTouchStart={(e) => e.stopPropagation()}
          onTouchMove={(e) => e.stopPropagation()}
          onTouchEnd={(e) => e.stopPropagation()}
          options={{
            placement: 'bottom-start',
            ...restPopperOptions,
            middleware: [
              offset({ mainAxis: 4 }),
              flip({ fallbackAxisSideDirection: 'end', padding: 8 }),
              ...(sameWidth ? [sameWidthMiddleware] : []),
              ...middleware,
            ],
          }}
        >
          {children}
        </Popper>
      </Fade>
    </Portal>
  );
}

export default InputTriggerPopper;
