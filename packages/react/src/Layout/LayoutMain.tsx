'use client';

import { use } from 'react';
import { cx } from '../utils/cx';
import { layoutClasses as classes } from '@mezzanine-ui/core/layout';
import { LayoutContext } from './LayoutContext';
import Scrollbar, { ScrollbarProps } from '../Scrollbar';

export interface LayoutMainProps {
  /** The content rendered inside the main area. */
  children?: React.ReactNode;
  /**
   * Additional class name applied to the main element.
   */
  className?: string;
  /**
   * Props passed to the internal `Scrollbar` component. If not provided, the main area will still be scrollable but without the custom scrollbar styling and behavior.
   *
   * Pass `{ maxHeight: '100dvh' }` to scroll the main area within the viewport, which keeps
   * its horizontal scrollbar at the bottom of the window on narrow screens.
   * To let the content shrink below its default minimum width instead, set the
   * `--mzn-layout-main-content-min-inline-size` CSS variable (e.g. `0`) on an ancestor.
   */
  scrollbarProps?: Omit<ScrollbarProps, 'children'>;
}

export function LayoutMain(props: LayoutMainProps) {
  const { children, className, scrollbarProps = {} } = props;
  const context = use(LayoutContext);

  return (
    <div
      ref={context?.registerMain ?? null}
      className={cx(classes.main, className)}
    >
      <Scrollbar {...scrollbarProps}>
        <div className={classes.mainContent}>{children}</div>
      </Scrollbar>
    </div>
  );
}

LayoutMain.displayName = 'Layout.Main';
