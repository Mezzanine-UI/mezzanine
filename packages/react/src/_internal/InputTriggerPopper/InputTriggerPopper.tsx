import { inputTriggerPopperClasses as classes } from '@mezzanine-ui/core/_internal/input-trigger-popper';
import { flip, offset, size } from '@floating-ui/react-dom';
import { type RefAttributes, useEffect, useState } from 'react';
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
 * The popper inside its portal, mounted from opening until the fade-out ends.
 *
 * A portal replaces its children once it has found its container, and a fade
 * that already runs would be left on the replaced node. So the fade is mounted
 * after the portal has its container, and starts to run after that.
 */
function PortalledPopper({
  ref,
  ...props
}: InputTriggerPopperProps & {
  /** Whether the popper was open when `InputTriggerPopper` first rendered. */
  appearing: boolean;
} & RefAttributes<HTMLDivElement>) {
  const {
    anchor,
    appearing,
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
  const [step, setStep] = useState<'portal' | 'fade' | 'run'>(
    disablePortal ? 'fade' : 'portal',
  );

  useEffect(() => {
    if (step !== 'run') setStep(step === 'portal' ? 'fade' : 'run');
  }, [step]);

  const { middleware = [], ...restPopperOptions } = options || {};

  return (
    <Portal container={container} disablePortal={disablePortal}>
      {step !== 'portal' && (
        <Fade
          {...fadeProps}
          in={open && (appearing || step === 'run')}
          ref={ref}
        >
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
      )}
    </Portal>
  );
}

/**
 * The react component for `mezzanine` input popper.
 *
 * While closed it mounts no portal, so it neither creates the portal container
 * nor keeps a place in it. While fading out the popper is `inert`, so a second
 * click on a date cannot start a new selection.
 */
function InputTriggerPopper(
  props: InputTriggerPopperProps & RefAttributes<HTMLDivElement>,
) {
  const { fadeProps, open } = props;
  const { keepMount = false, lazyMount = true, onExited } = fadeProps ?? {};
  const [presence, setPresence] = useState<'appearing' | 'mounted' | 'none'>(
    open ? 'appearing' : 'none',
  );

  if (open && presence === 'none') setPresence('mounted');

  if (!open && presence === 'none' && (!keepMount || lazyMount)) return null;

  return (
    <PortalledPopper
      {...props}
      appearing={presence === 'appearing'}
      fadeProps={{
        ...fadeProps,
        onExited: (node) => {
          if (!keepMount) setPresence('none');

          onExited?.(node);
        },
      }}
    />
  );
}

export default InputTriggerPopper;
