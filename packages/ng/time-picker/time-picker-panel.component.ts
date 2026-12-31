import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  input,
  output,
} from '@angular/core';
import { DateType } from '@mezzanine-ui/core/calendar';
import { MznPickerPopper } from '@mezzanine-ui/ng/_internal';
import type {
  PopperOffsetOptions,
  PopperPlacement,
} from '@mezzanine-ui/ng/popper';
import { MznTimePanel } from '@mezzanine-ui/ng/time-panel';
import { type FadeProps } from '@mezzanine-ui/ng/transition';

/**
 * 時間選擇面板元件，將 `MznTimePanel` 包裹在 `MznPopper` 浮動層中。
 *
 * 可獨立使用，也可由 `MznTimePicker` 內部使用。
 * 面板的開關、錨點元素、顯示值與步長均透過 inputs 控制。
 *
 * @example
 * ```html
 * import { MznTimePickerPanel } from '@mezzanine-ui/ng/time-picker';
 *
 * <button #anchor>Open</button>
 * <div mznTimePickerPanel
 *   [anchor]="anchor"
 *   [open]="isOpen"
 *   [value]="pendingTime"
 *   (timeChanged)="onTimeChange($event)"
 *   (confirmed)="onConfirm()"
 *   (cancelled)="onCancel()"
 * ></div>
 * ```
 *
 * @see {@link MznTimePicker} 時間選擇器元件
 * @see {@link MznTimePanel} 時間面板元件
 */
@Component({
  selector: '[mznTimePickerPanel]',
  host: {
    '[attr.anchor]': 'null',
    '[attr.fadeProps]': 'null',
    '[attr.hideHour]': 'null',
    '[attr.hideMinute]': 'null',
    '[attr.hideSecond]': 'null',
    '[attr.hourStep]': 'null',
    '[attr.minuteStep]': 'null',
    '[attr.open]': 'null',
    '[attr.secondStep]': 'null',
    '[attr.value]': 'null',
  },
  standalone: true,
  imports: [MznPickerPopper, MznTimePanel],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      mznPickerPopper
      [anchor]="anchor()"
      [fadeProps]="fadeProps()"
      [open]="open()"
      [placement]="popperPlacement()"
      [offsetOptions]="popperOffsetOptions()"
    >
      <div
        mznTimePanel
        [value]="value()"
        [hideHour]="hideHour()"
        [hideMinute]="hideMinute()"
        [hideSecond]="hideSecond()"
        [hourStep]="hourStep()"
        [minuteStep]="minuteStep()"
        [secondStep]="secondStep()"
        (timeChanged)="timeChanged.emit($event)"
        (confirmed)="confirmed.emit()"
        (cancelled)="cancelled.emit()"
      ></div>
    </div>
  `,
})
export class MznTimePickerPanel {
  /**
   * 錨定（觸發）元素，Popper 將定位於此元素附近。
   * @default null
   */
  readonly anchor = input<HTMLElement | ElementRef<HTMLElement> | null>(null);

  /**
   * 是否隱藏小時欄。
   * @default false
   */
  readonly hideHour = input(false);

  /**
   * 是否隱藏分鐘欄。
   * @default false
   */
  readonly hideMinute = input(false);

  /**
   * 是否隱藏秒鐘欄。
   * @default false
   */
  readonly hideSecond = input(false);

  /**
   * 小時步長。
   * @default 1
   */
  readonly hourStep = input(1);

  /**
   * 分鐘步長。
   * @default 1
   */
  readonly minuteStep = input(1);

  /**
   * Fade settings of the panel, mirroring React `fadeProps`. Hoist them to a
   * class field or signal: an object written inline in the template is a new
   * one on every change detection.
   *
   * @example
   * ```ts
   * readonly fadeProps: FadeProps = { duration: { enter: 100, exit: 100 } };
   * ```
   * ```html
   * <div mznTimePickerPanel [fadeProps]="fadeProps"></div>
   * ```
   */
  readonly fadeProps = input<FadeProps | undefined>(undefined);

  /**
   * 是否顯示面板。
   * @default false
   */
  readonly open = input(false);

  /**
   * Popper 位移設定。
   * @default { mainAxis: 4 }
   */
  readonly popperOffsetOptions = input<PopperOffsetOptions>({ mainAxis: 4 });

  /**
   * Popper 定位方向。
   * @default 'bottom-start'
   */
  readonly popperPlacement = input<PopperPlacement>('bottom-start');

  /**
   * 秒鐘步長。
   * @default 1
   */
  readonly secondStep = input(1);

  /**
   * 面板顯示的時間值。
   */
  readonly value = input<DateType | undefined>(undefined);

  /** 使用者取消選擇時發出。 */
  readonly cancelled = output<void>();

  /** 使用者確認選擇時發出。 */
  readonly confirmed = output<void>();

  /** 面板中時間變更時發出，攜帶新的 `DateType` 值。 */
  readonly timeChanged = output<DateType>();
}
