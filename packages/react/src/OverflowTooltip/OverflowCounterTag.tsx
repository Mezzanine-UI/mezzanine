'use client';

import { type RefAttributes, useEffect, useRef, useState } from 'react';
import OverflowTooltip, { OverflowTooltipProps } from './OverflowTooltip';
import Tag from '../Tag';
import { useComposeRefs } from '../hooks/useComposeRefs';
import { useOverlayClickAway } from '../_internal/useOverlayClickAway';
import { NativeElementPropsWithoutKeyAndRef } from '../utils/jsx-types';
import { cx } from '../utils/cx';
import { overflowTooltipClasses as classes } from '@mezzanine-ui/core/overflow-tooltip';

export type OverflowCounterTagProps =
  NativeElementPropsWithoutKeyAndRef<'span'> &
    Pick<
      OverflowTooltipProps,
      | 'className'
      | 'onTagDismiss'
      | 'placement'
      | 'tags'
      | 'tagSize'
      | 'readOnly'
    > & {
      disabled?: boolean;
    };

/**
 * Compound component for OverflowTooltip and Tag with overflow-counter type.
 */
function OverflowCounterTag({
  ref,
  ...props
}: OverflowCounterTagProps & RefAttributes<HTMLSpanElement>) {
  const {
    disabled,
    onTagDismiss,
    tags = [],
    placement,
    readOnly,
    tagSize,
    ...restTagProps
  } = props;

  const [open, setOpen] = useState(false);

  const triggerRef = useRef<HTMLSpanElement>(null);
  const composedTriggerRef = useComposeRefs([ref, triggerRef]);
  const tooltipRef = useRef<HTMLDivElement>(null);

  useOverlayClickAway({
    enabled: open,
    isInside: (target) =>
      Boolean(
        triggerRef.current?.contains(target) ||
          tooltipRef.current?.contains(target),
      ),
    onClickAway: () => setOpen(false),
  });

  useEffect(() => setOpen(false), [disabled, readOnly, tagSize]);

  return (
    <>
      <Tag
        {...restTagProps}
        className={cx(
          classes.counterTagHost,
          {
            [classes.counterTagDisabled]: disabled,
            [classes.counterTagReadOnly]: readOnly,
          },
          restTagProps.className,
        )}
        count={tags.length}
        onClick={(e) => {
          setOpen((prevOpen) => !prevOpen);
          restTagProps.onClick?.(e);
        }}
        ref={composedTriggerRef}
        type="overflow-counter"
        size={tagSize}
        disabled={disabled}
        readOnly={readOnly}
      />

      <OverflowTooltip
        anchor={triggerRef}
        onTagDismiss={onTagDismiss}
        open={open}
        placement={placement}
        ref={tooltipRef}
        tags={tags}
        tagSize={tagSize}
        readOnly={readOnly}
      />
    </>
  );
}

export default OverflowCounterTag;
