import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  output,
  signal,
} from '@angular/core';
import {
  inlineMessageClasses as classes,
  inlineMessageIcons,
  InlineMessageSeverity,
} from '@mezzanine-ui/core/inline-message';
import { IconDefinition } from '@mezzanine-ui/icons';
import clsx from 'clsx';
import { MznIcon } from '@mezzanine-ui/ng/icon';
import { MznClearActions } from '@mezzanine-ui/ng/clear-actions';

/**
 * 行內訊息元件。
 *
 * 用於表單欄位旁的即時回饋，支援 info / warning / error 三種語意。
 * info 模式可附帶關閉按鈕。
 *
 * @example
 * ```html
 * import { MznInlineMessage } from '@mezzanine-ui/ng/inline-message';
 *
 * <div mznInlineMessage
 *   severity="error"
 *   content="此欄位為必填"
 * ></div>
 * ```
 */
@Component({
  selector: '[mznInlineMessage]',
  standalone: true,
  imports: [MznIcon, MznClearActions],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class]': 'hostClasses()',
    '[attr.role]': 'role()',
    '[attr.aria-live]': 'ariaLive()',
    '[attr.severity]': 'null',
    '[attr.content]': 'null',
    '[attr.icon]': 'null',
    '[attr.multiline]': 'null',
  },
  template: `
    @if (visible()) {
      <div [class]="contentContainerClass">
        <i mznIcon [icon]="resolvedIcon()" [class]="iconClass"></i>
        <span [class]="contentClass">{{ content() }}</span>
      </div>
      @if (severity() === 'info') {
        <button
          mznClearActions
          type="standard"
          variant="base"
          (clicked)="handleClose()"
        ></button>
      }
    }
  `,
})
export class MznInlineMessage {
  /** 嚴重程度（必填）。 */
  readonly severity = input.required<InlineMessageSeverity>();

  /** 訊息文字（必填）。 */
  readonly content = input.required<string>();

  /** 自訂圖示（預設依 severity 自動選擇）。 */
  readonly icon = input<IconDefinition>();

  /**
   * Whether the content wraps onto several lines when it is longer than the
   * space available. By default it stays on one line and is truncated with
   * an ellipsis. Mirrors React `multiline`.
   * @default false
   */
  readonly multiline = input(false);

  /**
   * 根元素的 ARIA role。
   * 對齊 React `InlineMessage`：`role` 是可覆寫的預設值，而非寫死。
   * @default 'status'
   */
  readonly role = input('status');

  /**
   * live region 的播報方式。`role="status"` 搭 `polite` 會排隊等待播報，
   * 破壞性操作的失敗訊息需要插播時傳 `assertive`。
   * 對齊 React `InlineMessage` 可覆寫的 `aria-live`。
   * @default 'polite'
   */
  readonly ariaLive = input<'polite' | 'assertive' | 'off'>('polite', {
    alias: 'aria-live',
  });

  /**
   * Emitted when the close button (info severity only) is clicked.
   * Mirrors React `onClose`.
   */
  readonly close = output<void>();

  /**
   * 關閉事件。
   * @deprecated Use `(close)` instead.
   */
  readonly closed = output<void>();

  readonly visible = signal(true);

  protected readonly resolvedIcon = computed(
    (): IconDefinition => this.icon() ?? inlineMessageIcons[this.severity()],
  );

  protected readonly hostClasses = computed((): string =>
    clsx(classes.host, classes.severity(this.severity()), {
      [classes.multiline]: this.multiline(),
    }),
  );

  protected readonly contentContainerClass = classes.contentContainer;
  protected readonly iconClass = classes.icon;
  protected readonly contentClass = classes.content;

  protected handleClose(): void {
    this.visible.set(false);
    this.close.emit();
    this.closed.emit();
  }
}
