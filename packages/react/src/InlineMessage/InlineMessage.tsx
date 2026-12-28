'use client';

import { type RefAttributes, useCallback, useMemo, useState } from 'react';

import {
  inlineMessageClasses as classes,
  inlineMessageIcons,
  InlineMessageSeverity,
} from '@mezzanine-ui/core/inline-message';
import { IconDefinition } from '@mezzanine-ui/icons';
import { MOTION_DURATION, MOTION_EASING } from '@mezzanine-ui/system/motion';

import ClearActions from '../ClearActions';
import Icon from '../Icon';
import Fade from '../Transition/Fade';
import { cx } from '../utils/cx';
import { NativeElementPropsWithoutKeyAndRef } from '../utils/jsx-types';

export interface InlineMessageProps
  extends NativeElementPropsWithoutKeyAndRef<'div'> {
  /**
   * The content of the inline message value(only string is supported).
   */
  content: string;
  /**
   * The class name of the inline message element.
   */
  className?: string;
  /**
   * The icon of the inline message.
   */
  icon?: IconDefinition;
  /**
   * Whether the content wraps onto several lines when it is longer than the
   * space available. By default it stays on one line and is truncated with
   * an ellipsis.
   * @default false
   */
  multiline?: boolean;
  /**
   * Called when user clicks the close button.
   */
  onClose?: () => void;
  /**
   * The inline message severity (`'info' | 'warning' | 'error'`).
   */
  severity: InlineMessageSeverity;
}

/**
 * The react component for `mezzanine` inline message.
 *
 * Use `InlineMessage` directly in your layout to display contextual feedback,
 * and provide `onClose` callback when you need to react to dismiss events.
 *
 * Content stays on one line and is truncated with an ellipsis; pass
 * `multiline` to let it wrap, e.g. for server messages of unknown length.
 *
 * The root element defaults to `role="status"` with `aria-live="polite"` and
 * spreads any other DOM prop you pass. Both defaults are overridable — pass
 * `aria-live="assertive"` when a failure needs to interrupt rather than queue.
 *
 * @example
 * ```tsx
 * import InlineMessage from '@mezzanine-ui/react/InlineMessage';
 *
 * // 一般提示（排隊播報）
 * <InlineMessage content="已儲存草稿" severity="info" />
 *
 * // 長度未知的訊息，允許換行
 * <InlineMessage content={serverMessage} multiline severity="error" />
 *
 * // 破壞性操作失敗，需要插播
 * <InlineMessage
 *   aria-live="assertive"
 *   content="送出失敗"
 *   id="submit-error"
 *   severity="error"
 * />
 * ```
 */
function InlineMessage({
  ref,
  ...props
}: InlineMessageProps & RefAttributes<HTMLDivElement>) {
  const {
    content,
    className,
    icon,
    multiline = false,
    onClose,
    severity,
    ...rest
  } = props;
  const [visible, setVisible] = useState(true);

  const handleClose = useCallback(() => {
    setVisible(false);

    if (onClose) {
      onClose();
    }
  }, [onClose]);

  const iconNode = useMemo(() => {
    if (icon) {
      return <Icon className={classes.icon} icon={icon} />;
    }

    const severityIcon = inlineMessageIcons[severity];

    return <Icon className={classes.icon} icon={severityIcon} />;
  }, [icon, severity]);

  return (
    <Fade
      ref={ref}
      duration={{
        enter: MOTION_DURATION.fast,
        exit: MOTION_DURATION.fast,
      }}
      easing={{
        enter: MOTION_EASING.standard,
        exit: MOTION_EASING.standard,
      }}
      in={visible}
    >
      <div
        aria-live="polite"
        role="status"
        {...rest}
        className={cx(
          classes.host,
          classes.severity(severity),
          { [classes.multiline]: multiline },
          className,
        )}
      >
        <div className={classes.contentContainer}>
          {iconNode}
          <span className={classes.content}>{content}</span>
        </div>
        {severity === 'info' ? (
          <ClearActions onClick={handleClose} type="standard" variant="base" />
        ) : null}
      </div>
    </Fade>
  );
}

export default InlineMessage;
