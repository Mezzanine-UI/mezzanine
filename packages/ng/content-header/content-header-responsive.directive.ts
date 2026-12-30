import { computed, Directive, input } from '@angular/core';
import {
  contentHeaderClasses as classes,
  ResponsiveBreakpoint,
} from '@mezzanine-ui/core/content-header';

export type { ResponsiveBreakpoint };

/**
 * Shows or hides a child of `MznContentHeader` by viewport width.
 *
 * The counterpart of React's `ContentHeaderResponsive`. Put it on the child
 * itself, for example on the same element as `mznButton` or `mznInput`: it adds
 * the breakpoint class to that element and renders nothing of its own.
 *
 * @experimental The API may still change frequently.
 *
 * @example
 * ```html
 * import { MznContentHeaderResponsive } from '@mezzanine-ui/ng/content-header';
 *
 * <header mznContentHeader title="標題">
 *   <div mznButtonGroup contentHeaderActions>
 *     <!-- Shown from 1080px up only -->
 *     <button
 *       mznButton
 *       mznContentHeaderResponsive
 *       breakpoint="above1080px"
 *       variant="destructive-secondary"
 *       >批次刪除</button
 *     >
 *     <button mznButton variant="base-primary">查詢</button>
 *   </div>
 * </header>
 * ```
 *
 * @see MznContentHeader
 */
@Directive({
  selector: '[mznContentHeaderResponsive]',
  standalone: true,
  host: {
    '[class]': 'hostClass()',
    '[attr.breakpoint]': 'null',
  },
})
export class MznContentHeaderResponsive {
  /**
   * 斷點控制。套用對應的 CSS class 以決定此區塊的顯示條件。
   *
   * - `'above1080px'` — 僅在 1080px 以上顯示
   * - `'above680px'` — 僅在 680px 以上顯示
   * - `'below1080px'` — 僅在 1080px 以下顯示
   * - `'below680px'` — 僅在 680px 以下顯示
   * - `'between680and1080px'` — 僅在 680px 至 1080px 之間顯示
   */
  readonly breakpoint = input.required<ResponsiveBreakpoint>();

  protected readonly hostClass = computed((): string =>
    classes.breakpoint(this.breakpoint()),
  );
}
