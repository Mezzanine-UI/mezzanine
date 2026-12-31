import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  input,
  OnInit,
  output,
  signal,
  viewChild,
} from '@angular/core';
import {
  notificationClasses as classes,
  notificationIcons,
  NotificationSeverity,
  NotificationType,
} from '@mezzanine-ui/core/notification-center';
import type { DropdownOption } from '@mezzanine-ui/core/dropdown';
import { MOTION_DURATION, MOTION_EASING } from '@mezzanine-ui/system/motion';
import { CloseIcon, DotHorizontalIcon } from '@mezzanine-ui/icons';
import clsx from 'clsx';
import { MznIcon } from '@mezzanine-ui/ng/icon';
import { MznBadge } from '@mezzanine-ui/ng/badge';
import {
  type ButtonProps,
  MznButton,
  MznButtonGroup,
} from '@mezzanine-ui/ng/button';
import { MznDropdown } from '@mezzanine-ui/ng/dropdown';
import { MznPopper } from '@mezzanine-ui/ng/popper';
import { MznTypography } from '@mezzanine-ui/ng/typography';
import {
  buildTransitionString,
  reflow,
  type TransitionEasing,
} from '@mezzanine-ui/ng/transition';

/**
 * Refresh interval of the relative time stamp on drawer items.
 * Relative values are rounded, so 30s is the longest interval that still
 * crosses each minute boundary on time.
 */
const NOTIFICATION_TIMESTAMP_REFRESH_INTERVAL = 30 * 1000;

function getStartOfDay(date: Date): number {
  return new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate(),
  ).getTime();
}

/**
 * 單項通知元件，對齊 React `<NotificationCenter />` 的 per-item render。
 *
 * 支援 `type='notification'`（浮動提示，附滑入／淡出動畫）與 `type='drawer'`
 * （抽屜列表項，附時間戳記 hover popper 與 Dropdown 操作）。元件只負責
 * 單一通知的渲染；批次顯示請搭配 `MznNotificationCenterDrawer` 或自行
 * 迭代 `*ngFor`。
 *
 * @example
 * ```html
 * import { MznNotificationCenter } from '@mezzanine-ui/ng/notification-center';
 *
 * <div mznNotificationCenter
 *   type="notification"
 *   severity="success"
 *   title="Deployment succeeded"
 *   description="Build #42 is live."
 *   confirmButtonText="View"
 *   [showConfirmButton]="true"
 *   (confirm)="viewBuild()"
 *   (close)="dismiss($event)"
 * ></div>
 * ```
 */
@Component({
  selector: '[mznNotificationCenter]',
  standalone: true,
  imports: [
    MznIcon,
    MznBadge,
    MznButton,
    MznButtonGroup,
    MznDropdown,
    MznPopper,
    MznTypography,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class]': 'hostClasses()',
    '[style.opacity]': 'opacityStyle()',
    '[style.transform]': 'transformStyle()',
    '[style.visibility]': 'visibilityStyle()',
    '(mouseenter)': 'onMouseEnter()',
    '(mouseleave)': 'onMouseLeave()',
    '[attr.appendTips]': 'null',
    '[attr.cancelButtonProps]': 'null',
    '[attr.cancelButtonText]': 'null',
    '[attr.confirmButtonProps]': 'null',
    '[attr.confirmButtonText]': 'null',
    '[attr.description]': 'null',
    '[attr.duration]': 'null',
    '[attr.easing]': 'null',
    '[attr.from]': 'null',
    '[attr.options]': 'null',
    '[attr.prependTips]': 'null',
    '[attr.reference]': 'null',
    '[attr.severity]': 'null',
    '[attr.showBadge]': 'null',
    '[attr.timeStamp]': 'null',
    '[attr.timeStampLocale]': 'null',
    '[attr.title]': 'null',
    '[attr.type]': 'null',
  },
  template: `
    @if (resolvedIcon(); as icon) {
      <div [class]="iconContainerClass">
        <i mznIcon [class]="severityIconClass" [icon]="icon" [size]="32"></i>
      </div>
    }

    <div [class]="bodyClass">
      <div [class]="bodyContentClass">
        <h4 [class]="titleClass">{{ title() }}</h4>
        <p mznTypography [class]="contentClass" style="margin: 0;">{{
          description()
        }}</p>
      </div>

      @if (showActions()) {
        <div mznButtonGroup [class]="actionClass">
          @if (showCancelButton() && cancelButtonText()) {
            <button
              mznButton
              [attr.type]="cancelButtonProps()?.type ?? 'button'"
              [disabled]="cancelButtonProps()?.disabled"
              [iconType]="cancelButtonProps()?.iconType"
              [loading]="!!cancelButtonProps()?.loading"
              [size]="cancelButtonProps()?.size ?? 'minor'"
              [tooltipText]="cancelButtonText()"
              [variant]="cancelButtonProps()?.variant ?? 'base-secondary'"
              (click)="onCancelButtonClick($event)"
            >
              @if (cancelButtonProps()?.icon; as icon) {
                @if (
                  cancelButtonProps()?.iconType === 'leading' ||
                  cancelButtonProps()?.iconType === 'icon-only'
                ) {
                  <i mznIcon [icon]="icon" [size]="16"></i>
                }
              }
              @if (cancelButtonProps()?.iconType !== 'icon-only') {
                {{ cancelButtonText() }}
              }
              @if (cancelButtonProps()?.icon; as icon) {
                @if (cancelButtonProps()?.iconType === 'trailing') {
                  <i mznIcon [icon]="icon" [size]="16"></i>
                }
              }
            </button>
          }
          @if (showConfirmButton() && confirmButtonText()) {
            <button
              mznButton
              [attr.type]="confirmButtonProps()?.type ?? 'button'"
              [disabled]="confirmButtonProps()?.disabled"
              [iconType]="confirmButtonProps()?.iconType"
              [loading]="!!confirmButtonProps()?.loading"
              [size]="confirmButtonProps()?.size ?? 'minor'"
              [tooltipText]="confirmButtonText()"
              [variant]="confirmButtonProps()?.variant"
              (click)="onConfirmButtonClick($event)"
            >
              @if (confirmButtonProps()?.icon; as icon) {
                @if (
                  confirmButtonProps()?.iconType === 'leading' ||
                  confirmButtonProps()?.iconType === 'icon-only'
                ) {
                  <i mznIcon [icon]="icon" [size]="16"></i>
                }
              }
              @if (confirmButtonProps()?.iconType !== 'icon-only') {
                {{ confirmButtonText() }}
              }
              @if (confirmButtonProps()?.icon; as icon) {
                @if (confirmButtonProps()?.iconType === 'trailing') {
                  <i mznIcon [icon]="icon" [size]="16"></i>
                }
              }
            </button>
          }
        </div>
      }

      @if (type() === 'drawer') {
        <span
          #timeStampRef
          mznTypography
          variant="label-secondary"
          [class]="timeStampClass"
          >{{ formattedTimeStamp() }}</span
        >
        @if (isToday() && timeStampAnchor()) {
          <div
            mznPopper
            [anchor]="timeStampAnchor()"
            [open]="true"
            placement="bottom"
            [offsetOptions]="timeStampOffsetOptions"
            [arrowOptions]="timeStampArrowOptions"
            [class]="timeStampPopperClass"
            [style.z-index]="'var(--mzn-z-index-popover)'"
          >
            <span mznTypography [class]="timeStampTextClass">{{
              rawTimeStamp()
            }}</span>
          </div>
        }
      }
    </div>

    @if (type() === 'drawer') {
      <div
        mznDropdown
        [anchor]="dotTrigger"
        [open]="openDropdown()"
        [options]="options()"
        placement="bottom-end"
        zIndex="var(--mzn-z-index-popover)"
        (select)="onBadgeSelect($event)"
        (close)="openDropdown.set(false)"
        (visibilityChange)="openDropdown.set($event)"
      >
        <button
          #dotTrigger
          mznButton
          type="button"
          variant="base-ghost"
          [class]="dotIconButtonClass"
          (click)="onDotButtonClick()"
        >
          @if (showBadge()) {
            <div mznBadge variant="dot-error"></div>
          }
          <i
            mznIcon
            [class]="closeIconClass"
            [clickable]="true"
            [icon]="dotHorizontalIcon"
            [size]="16"
            (click)="onBadgeClick($event)"
          ></i>
        </button>
      </div>
    } @else {
      <i
        mznIcon
        [class]="closeIconClass"
        [clickable]="true"
        [icon]="closeIcon"
        [size]="16"
        (click)="onCloseClick()"
      ></i>
    }
  `,
})
export class MznNotificationCenter implements OnInit {
  private readonly hostRef = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly destroyRef = inject(DestroyRef);

  /** 附加在項目底部的備註（僅 drawer 模式）。 */
  readonly appendTips = input<string>();

  /**
   * Settings of the cancel button (notification mode only), defaulting to
   * `variant: 'base-secondary'` and `size: 'minor'`. `children` is ignored in favour of
   * `cancelButtonText`, and `onClick` replaces the whole click handling: the
   * `cancel` output does not fire and the notification stays open.
   */
  readonly cancelButtonProps = input<ButtonProps>();

  /** 取消按鈕文字（僅 notification 模式）。@default 'Cancel' */
  readonly cancelButtonText = input<string>('Cancel');

  /**
   * Settings of the confirm button (notification mode only), defaulting to
   * `size: 'minor'`. `children` is ignored in favour of
   * `confirmButtonText`, and `onClick` replaces the whole click handling: the
   * `confirm` output does not fire and the notification stays open.
   */
  readonly confirmButtonProps = input<ButtonProps>();

  /** 確認按鈕文字（僅 notification 模式）。@default 'Confirm' */
  readonly confirmButtonText = input<string>('Confirm');

  /**
   * 是否顯示確認按鈕。對應 React `onConfirm` 存在時才顯示的語意 —
   * Angular 的 `output()` 無法從內部 introspect 是否有 subscriber，
   * 所以改以 explicit input 控制。
   * @default false
   */
  readonly showConfirmButton = input(false);

  /**
   * 是否顯示取消按鈕。對應 React `(onCancel || onClose)` 語意的顯式開關。
   * @default false
   */
  readonly showCancelButton = input(false);

  /** 描述內容。 */
  readonly description = input<string>('');

  /**
   * 自動關閉時間（毫秒）。設為 `false` 或省略時不自動關閉。
   * @default false
   */
  readonly duration = input<number | false>(false);

  /**
   * Easing of the slide/fade transition (`type='notification'` only).
   * Accepts one timing function for both directions or an `{ enter, exit }`
   * pair. Mirrors React `easing`.
   * @default { enter: MOTION_EASING.standard, exit: MOTION_EASING.exit }
   */
  readonly easing = input<TransitionEasing | undefined>(undefined);

  /**
   * 進場方向（僅 notification 模式）。
   * @default 'top'
   */
  readonly from = input<'right' | 'top'>('top');

  /** drawer mode 右上角 Dropdown 選項。 */
  readonly options = input<ReadonlyArray<DropdownOption>>([]);

  /** 附加在項目頂部的時間分組標籤（僅 drawer 模式）。 */
  readonly prependTips = input<string>();

  /** 通知唯一識別（供 `closed` 事件回傳）。 */
  readonly reference = input<string | number>();

  /** 嚴重程度。@default 'info' */
  readonly severity = input<NotificationSeverity>('info');

  /** drawer mode 點點按鈕上的紅點徽章。@default false */
  readonly showBadge = input(false);

  /** 時間戳記。@default `new Date()` */
  readonly timeStamp = input<string | number | Date>(new Date());

  /** 時間戳記地區。@default 'zh-TW' */
  readonly timeStampLocale = input<string>('zh-TW');

  /** 標題。 */
  readonly title = input<string>('');

  /** 通知類型。@default 'notification' */
  readonly type = input<NotificationType>('notification');

  /**
   * Emitted when the drawer-mode dot button icon is clicked.
   * Mirrors React `onBadgeClick`.
   */
  readonly badgeClick = output<void>();

  /**
   * drawer mode 點點按鈕被點擊。
   * @deprecated Use `(badgeClick)` instead.
   */
  readonly badgeClicked = output<void>();

  /**
   * Emitted when a drawer-mode dropdown option is selected.
   * Mirrors React `onBadgeSelect`.
   */
  readonly badgeSelect = output<DropdownOption>();

  /**
   * drawer mode Dropdown 選項被選中。
   * @deprecated Use `(badgeSelect)` instead.
   */
  readonly badgeSelected = output<DropdownOption>();

  /**
   * Emitted when the cancel button is clicked. Mirrors React `onCancel`.
   */
  readonly cancel = output<void>();

  /**
   * 取消按鈕被點擊（沒傳時點 close 也會退回此事件）。
   * @deprecated Use `(cancel)` instead.
   */
  readonly cancelled = output<void>();

  /**
   * Emitted when the close icon (notification mode) or the dot button
   * (drawer mode) is clicked; the payload is `reference`. Mirrors React
   * `onClose`.
   */
  readonly close = output<string | number | undefined>();

  /**
   * 關閉（X 或 badge 點擊）時發出，payload 為 `reference`。
   * @deprecated Use `(close)` instead.
   */
  readonly closed = output<string | number | undefined>();

  /**
   * Emitted when the confirm button is clicked. Mirrors React `onConfirm`.
   */
  readonly confirm = output<void>();

  /**
   * 確認按鈕被點擊。
   * @deprecated Use `(confirm)` instead.
   */
  readonly confirmed = output<void>();

  /**
   * Emitted when the enter transition starts (`type='notification'` only);
   * the payload is the host element. Mirrors React `onEnter`.
   */
  readonly enter = output<HTMLElement>();

  /**
   * Emitted when the enter transition has finished (`type='notification'`
   * only); the payload is the host element. Mirrors React `onEntered`.
   */
  readonly entered = output<HTMLElement>();

  /**
   * Emitted when the exit transition starts (`type='notification'` only);
   * the payload is the host element. Mirrors React `onExit`.
   */
  readonly exit = output<HTMLElement>();

  /**
   * Emitted when the exit transition has finished (`type='notification'`
   * only); the payload is the host element. Mirrors React `onExited`.
   */
  readonly exited = output<HTMLElement>();

  protected readonly closeIcon = CloseIcon;
  protected readonly dotHorizontalIcon = DotHorizontalIcon;
  protected readonly iconContainerClass = classes.iconContainer;
  protected readonly severityIconClass = classes.severityIcon;
  protected readonly bodyClass = classes.body;
  protected readonly timeStampPopperClass = classes.timeStampPopper;
  protected readonly timeStampTextClass = classes.timeStampText;
  protected readonly timeStampOffsetOptions = { mainAxis: 8 };
  protected readonly timeStampArrowOptions = {
    className: classes.timeStampPopperArrow,
    enabled: true,
    padding: 0,
  };

  private readonly timeStampEl =
    viewChild<ElementRef<HTMLElement>>('timeStampRef');
  protected readonly timeStampAnchor = signal<HTMLElement | null>(null);
  protected readonly bodyContentClass = classes.bodyContent;
  protected readonly titleClass = classes.title;
  protected readonly contentClass = classes.content;
  protected readonly actionClass = classes.action;
  protected readonly closeIconClass = classes.closeIcon;
  protected readonly dotIconButtonClass = classes.dotIconButton;
  protected readonly timeStampClass = classes.timeStamp;

  protected readonly hostClasses = computed((): string =>
    clsx(
      classes.host,
      classes.severity(this.severity()),
      classes.type(this.type()),
    ),
  );

  protected readonly resolvedIcon = computed(
    () => notificationIcons[this.severity()],
  );

  protected readonly showActions = computed(
    (): boolean =>
      this.type() === 'notification' &&
      ((this.showConfirmButton() && !!this.confirmButtonText()) ||
        (this.showCancelButton() && !!this.cancelButtonText())),
  );

  private parsedTimeStamp = computed((): Date | null => {
    const ts = this.timeStamp();
    const d = ts instanceof Date ? ts : new Date(ts);
    return Number.isNaN(d.getTime()) ? null : d;
  });

  // Ticks so relative time stamps (and the "today" check) stay current without input changes
  private readonly now = signal(Date.now());

  constructor() {
    effect((onCleanup) => {
      if (this.type() !== 'drawer' || !this.parsedTimeStamp()) return;

      this.now.set(Date.now());

      const timer = setInterval(
        () => this.now.set(Date.now()),
        NOTIFICATION_TIMESTAMP_REFRESH_INTERVAL,
      );
      onCleanup(() => clearInterval(timer));
    });
  }

  protected readonly isToday = computed((): boolean => {
    const d = this.parsedTimeStamp();
    if (!d) return false;
    return getStartOfDay(d) === getStartOfDay(new Date(this.now()));
  });

  protected readonly rawTimeStamp = computed((): string => {
    const ts = this.timeStamp();
    if (ts instanceof Date) return ts.toLocaleString(this.timeStampLocale());
    return String(ts);
  });

  protected readonly formattedTimeStamp = computed((): string => {
    const d = this.parsedTimeStamp();
    const tsRaw = this.timeStamp();
    const tsText =
      typeof tsRaw === 'string'
        ? tsRaw
        : String(tsRaw instanceof Date ? '' : tsRaw);

    if (!d) return tsText;

    if (this.isToday()) {
      const diffInMs = d.getTime() - this.now();
      const diffInSeconds = Math.round(diffInMs / 1000);
      const rtf = new Intl.RelativeTimeFormat(this.timeStampLocale(), {
        numeric: 'always',
      });
      const units: Array<{
        unit: Intl.RelativeTimeFormatUnit;
        seconds: number;
      }> = [
        { unit: 'hour', seconds: 3600 },
        { unit: 'minute', seconds: 60 },
      ];
      for (const { unit, seconds } of units) {
        const value = Math.round(diffInSeconds / seconds);
        if (Math.abs(value) >= 1) return rtf.format(value, unit);
      }
      // Under one minute: let the locale decide (e.g. 'now' / '現在')
      return new Intl.RelativeTimeFormat(this.timeStampLocale(), {
        numeric: 'auto',
      }).format(0, 'second');
    }

    const hasTimeComponent =
      tsText && (/:\d{2}/.test(tsText) || tsText.includes('T'));
    if (hasTimeComponent) {
      const fmt = new Intl.DateTimeFormat(this.timeStampLocale(), {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
      });
      return fmt.format(d).replace(/\//g, '-');
    }
    const fmt = new Intl.DateTimeFormat(this.timeStampLocale(), {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    });
    return fmt.format(d).replace(/\//g, '-');
  });

  // ─── Slide-fade transition state (type='notification') ──────────────
  private readonly state = signal<
    'entering' | 'entered' | 'exiting' | 'exited'
  >('exited');

  protected readonly opacityStyle = computed(() => {
    if (this.type() !== 'notification') return undefined;
    const s = this.state();
    return s === 'entering' || s === 'entered' ? 1 : 0;
  });

  protected readonly transformStyle = computed(() => {
    if (this.type() !== 'notification') return undefined;
    const s = this.state();
    if (s === 'entering' || s === 'entered' || s === 'exiting') {
      return 'translate3d(0, 0, 0)';
    }
    const from = this.from();
    return from === 'top'
      ? 'translate3d(0, -100%, 0)'
      : 'translate3d(100%, 0, 0)';
  });

  protected readonly visibilityStyle = computed(() => {
    if (this.type() !== 'notification') return undefined;
    const s = this.state();
    return s === 'exited' ? 'hidden' : undefined;
  });

  // ─── Dropdown state placeholder ─────────────────────────────────────
  // TODO: wire to MznDropdown + MznPopper for full React parity (drawer mode
  // dot button opens an options dropdown, and timestamp hover reveals a raw
  // timestamp popper).
  protected readonly openDropdown = signal(false);

  ngOnInit(): void {
    if (this.type() === 'notification') {
      // Trigger enter transition after first render so the browser commits
      // the initial exited paint before we flip to entering (matches React
      // Transition's slide+fade behaviour via useSetNodeTransition).
      queueMicrotask(() => this.triggerEnter());
    } else {
      this.state.set('entered');
    }

    const duration = this.duration();
    if (
      this.type() === 'notification' &&
      typeof duration === 'number' &&
      duration > 0
    ) {
      const timer = setTimeout(() => this.startExit(), duration);
      this.destroyRef.onDestroy(() => clearTimeout(timer));
    }
  }

  protected onMouseEnter(): void {
    if (this.type() !== 'drawer' || !this.isToday()) return;
    // Defer anchor pickup so the Popper reads a laid-out DOM element.
    queueMicrotask(() => {
      const el = this.timeStampEl()?.nativeElement ?? null;
      this.timeStampAnchor.set(el);
    });
  }

  protected onMouseLeave(): void {
    if (this.type() !== 'drawer') return;
    this.timeStampAnchor.set(null);
  }

  protected onCancelButtonClick(event: MouseEvent): void {
    const onClick = this.cancelButtonProps()?.onClick;

    if (onClick) {
      onClick(event);
    } else {
      this.onCancelClick();
    }
  }

  protected onConfirmButtonClick(event: MouseEvent): void {
    const onClick = this.confirmButtonProps()?.onClick;

    if (onClick) {
      onClick(event);
    } else {
      this.onConfirmClick();
    }
  }

  protected onConfirmClick(): void {
    this.confirm.emit();
    this.confirmed.emit();
    this.startExit();
  }

  protected onCancelClick(): void {
    this.cancel.emit();
    this.cancelled.emit();
    this.startExit();
  }

  protected onCloseClick(): void {
    this.close.emit(this.reference());
    this.closed.emit(this.reference());
    this.startExit();
  }

  protected onDotButtonClick(): void {
    this.close.emit(this.reference());
    this.closed.emit(this.reference());
  }

  protected onBadgeClick(event: Event): void {
    event.stopPropagation();
    this.badgeClick.emit();
    this.badgeClicked.emit();
    if (this.options().length > 0) {
      this.openDropdown.set(true);
    }
  }

  protected onBadgeSelect(option: DropdownOption): void {
    this.badgeSelect.emit(option);
    this.badgeSelected.emit(option);
    this.openDropdown.set(false);
  }

  private triggerEnter(): void {
    const node = this.hostRef.nativeElement;
    node.style.transition = buildTransitionString('enter', ['transform'], {
      delay: 0,
      duration: {
        enter: MOTION_DURATION.slow,
        exit: MOTION_DURATION.moderate,
      },
      easing: this.resolvedEasing(),
    });
    reflow(node);
    this.enter.emit(node);

    // Double rAF — let browser paint the exited state before flipping so the
    // transition actually animates (same guard MznTranslate/MznFade use).
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        this.state.set('entering');
        const handler = (): void => {
          node.removeEventListener('transitionend', handler);
          this.state.set('entered');
          node.style.transition = '';
          this.entered.emit(node);
        };
        node.addEventListener('transitionend', handler);
      });
    });
  }

  /** `easing` input, falling back to the default slide/fade easing like React. */
  private resolvedEasing(): TransitionEasing {
    return (
      this.easing() ?? {
        enter: MOTION_EASING.standard,
        exit: MOTION_EASING.exit,
      }
    );
  }

  private startExit(): void {
    if (this.type() !== 'notification') return;
    const node = this.hostRef.nativeElement;
    node.style.transition = buildTransitionString('exit', ['opacity'], {
      delay: 0,
      duration: {
        enter: MOTION_DURATION.slow,
        exit: MOTION_DURATION.moderate,
      },
      easing: this.resolvedEasing(),
    });
    this.state.set('exiting');
    this.exit.emit(node);
    const handler = (): void => {
      node.removeEventListener('transitionend', handler);
      this.state.set('exited');
      node.style.transition = '';
      this.exited.emit(node);
    };
    node.addEventListener('transitionend', handler);
  }
}
