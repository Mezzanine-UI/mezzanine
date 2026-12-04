import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  output,
} from '@angular/core';
import { inputActionButtonClasses as classes } from '@mezzanine-ui/core/input';
import { CopyIcon } from '@mezzanine-ui/icons';
import type { IconDefinition } from '@mezzanine-ui/icons';
import clsx from 'clsx';
import { MznIcon } from '@mezzanine-ui/ng/icon';

/**
 * 動作按鈕元件，常搭配 Input 使用（如複製、自訂動作）。
 *
 * 預設顯示 CopyIcon 與 "Copy" 文字，可透過 `icon` 與 `label` 自訂。
 * Hosted on the `<button>` element itself, mirroring React's ActionButton, so
 * core's `.mzn-input--with-*-external-action > .mzn-input__action-button`
 * rules apply when it is a direct child of the input.
 *
 * @example
 * ```html
 * import { MznInputActionButton } from '@mezzanine-ui/ng/input';
 *
 * <button mznInputActionButton (clicked)="copy()"></button>
 * <button mznInputActionButton [icon]="CustomIcon" label="Download"></button>
 * ```
 *
 * @see MznInput
 */
@Component({
  selector: 'button[mznInputActionButton]',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MznIcon],
  host: {
    type: 'button',
    '[attr.icon]': 'null',
    '[attr.label]': 'null',
    '[attr.size]': 'null',
    '[attr.title]': 'label()',
    '[class]': 'hostClasses()',
    '[disabled]': 'disabled()',
    '(click)': 'clicked.emit()',
  },
  template: `
    <i mznIcon [class]="iconClass" [icon]="resolvedIcon()" [size]="16"></i>
    <span [class]="textClass">{{ label() }}</span>
  `,
})
export class MznInputActionButton {
  protected readonly iconClass = classes.icon;
  protected readonly textClass = classes.text;

  /**
   * 是否停用。
   * @default false
   */
  readonly disabled = input(false);

  /**
   * 按鈕圖示。
   * @default CopyIcon
   */
  readonly icon = input<IconDefinition>();

  /**
   * 按鈕標籤文字。
   * @default 'Copy'
   */
  readonly label = input('Copy');

  /**
   * 按鈕尺寸。
   * @default 'main'
   */
  readonly size = input<'main' | 'sub'>('main');

  /** 點擊事件。 */
  readonly clicked = output<void>();

  protected readonly resolvedIcon = computed(
    (): IconDefinition => this.icon() ?? CopyIcon,
  );

  protected readonly hostClasses = computed((): string =>
    clsx(
      classes.host,
      this.disabled() && classes.disabled,
      this.size() === 'main' ? classes.main : classes.sub,
    ),
  );
}
