import {
  computed,
  DestroyRef,
  Directive,
  effect,
  ElementRef,
  inject,
  input,
} from '@angular/core';
import {
  toTypographyCssVars,
  TypographyAlign,
  typographyClasses as classes,
  TypographyColor,
  TypographyDisplay,
} from '@mezzanine-ui/core/typography';
import { TypographySemanticType } from '@mezzanine-ui/system/typography';
import clsx from 'clsx';

/**
 * 文字排版 directive，提供一致的語意化文字樣式。
 *
 * 使用 attribute selector `[mznTypography]`，可套用於任意 HTML 元素，
 * 透過 `variant` 套用設計系統中定義的語意排版類型（如 `h1`、`body`、`caption` 等）。
 * 支援 `color`、`align`、`display` 等 CSS 變數控制，以及 `ellipsis` 單行截斷。
 * With `ellipsis`, the host gets a `title` equal to its text when its content
 * is plain text (React's `typeof children === 'string'`), so the full text
 * stays readable on hover; a consumer `title` takes precedence.
 *
 * @example
 * ```html
 * import { MznTypography } from '@mezzanine-ui/ng/typography';
 *
 * <h1 mznTypography variant="h1">頁面標題</h1>
 * <p mznTypography variant="body">這是一段說明文字。</p>
 * <span mznTypography variant="caption" color="text-secondary" [ellipsis]="true">截斷文字...</span>
 * ```
 */
@Directive({
  selector: '[mznTypography]',
  standalone: true,
  host: {
    '[class]': 'hostClasses()',
    '[style]': 'hostStyles()',
  },
})
export class MznTypography {
  private readonly hostElRef = inject(ElementRef<HTMLElement>);

  /** The `title` this directive last wrote, to tell it from a consumer's. */
  private appliedTitle: string | null = null;

  /**
   * 語意排版類型。
   * @default 'body'
   */
  readonly variant = input<TypographySemanticType>('body');

  /** CSS `text-align` 值。 */
  readonly align = input<TypographyAlign>();

  /** 文字語意色彩，對應 palette 調色盤。 */
  readonly color = input<TypographyColor>();

  /** CSS `display` 值。 */
  readonly display = input<TypographyDisplay>();

  /**
   * 啟用單行截斷省略號。需搭配 `block` 或 `inline-block` 容器。
   * @default false
   */
  readonly ellipsis = input(false);

  /**
   * 是否禁止文字換行。
   * @default false
   */
  readonly noWrap = input(false);

  constructor() {
    const destroyRef = inject(DestroyRef);
    let observer: MutationObserver | null = null;

    const stop = (): void => {
      observer?.disconnect();
      observer = null;
    };

    // React: `title = ellipsis && typeof children === 'string' ? children
    // : undefined`. The host's content is projected DOM here, so it is read
    // from the DOM and kept in sync with a MutationObserver while
    // `ellipsis` is on.
    effect(() => {
      const host = this.hostElRef.nativeElement;

      if (!this.ellipsis()) {
        stop();
        this.applyTitle(null);

        return;
      }

      const sync = (): void => this.applyTitle(readPlainText(host));

      sync();

      if (!observer && typeof MutationObserver !== 'undefined') {
        observer = new MutationObserver(sync);
        observer.observe(host, {
          characterData: true,
          childList: true,
          subtree: true,
        });
      }
    });

    destroyRef.onDestroy(stop);
  }

  /**
   * Writes the automatic `title`, unless the host carries a `title` this
   * directive did not write (a consumer's), which always wins.
   */
  private applyTitle(value: string | null): void {
    const host: HTMLElement = this.hostElRef.nativeElement;
    const current = host.getAttribute('title');

    if (current !== null && current !== this.appliedTitle) return;

    if (value === null) {
      if (current !== null) host.removeAttribute('title');
    } else if (current !== value) {
      host.setAttribute('title', value);
    }

    this.appliedTitle = value;
  }

  protected readonly hostClasses = computed((): string =>
    clsx(classes.type(this.variant()), {
      [classes.align]: this.align(),
      [classes.color]: this.color(),
      [classes.display]: this.display(),
      [classes.ellipsis]: this.ellipsis(),
      [classes.noWrap]: this.noWrap(),
    }),
  );

  protected readonly hostStyles = computed(
    (): Record<string, string | undefined> =>
      toTypographyCssVars({
        align: this.align(),
        color: this.color(),
        display: this.display(),
      }) as Record<string, string | undefined>,
  );
}

/**
 * Angular counterpart of React's `typeof children === 'string'`: the host's
 * text when every child node is text (template comments are ignored), or
 * `null` when it is empty or holds elements.
 */
function readPlainText(host: HTMLElement): string | null {
  const nodes = Array.from(host.childNodes).filter(
    (node) => node.nodeType !== Node.COMMENT_NODE,
  );

  if (!nodes.length || nodes.some((node) => node.nodeType !== Node.TEXT_NODE)) {
    return null;
  }

  return nodes
    .map((node) => node.textContent ?? '')
    .join('')
    .trim();
}
