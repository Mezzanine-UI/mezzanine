import { NgTemplateOutlet } from '@angular/common';
import {
  afterRenderEffect,
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  EventEmitter,
  inject,
  input,
  linkedSignal,
  Output,
  signal,
  viewChild,
} from '@angular/core';
import { navigationHeaderClasses as classes } from '@mezzanine-ui/core/navigation';
import { SiderIcon } from '@mezzanine-ui/icons';
import clsx from 'clsx';
import { MznIcon } from '@mezzanine-ui/ng/icon';
import { MznFade } from '@mezzanine-ui/ng/transition';
import {
  MZN_NAVIGATION_ACTIVATED,
  NavigationActivatedState,
} from './navigation-context';

/**
 * 導覽列標頭元件，含收合/展開切換按鈕與品牌區域。
 *
 * 透過 `title` 顯示導覽列名稱（收合時僅顯示第一個字元）。
 * 子內容（如 logo 圖示）透過 `<ng-content>` 插入品牌圖示區域。
 * 綁定 `(brandClick)` 時品牌區域是可用鍵盤操作的 `<button>`，未綁定時是 `<span>`。
 *
 * @example
 * ```html
 * <header mznNavigationHeader title="My App">
 *   <img src="logo.svg" alt="Logo" />
 * </header>
 * ```
 *
 * @see MznNavigation
 */
@Component({
  selector: '[mznNavigationHeader]',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MznFade, MznIcon, NgTemplateOutlet],
  host: {
    '[class]': 'hostClasses()',
    '[attr.title]': 'null',
  },
  template: `
    <button
      type="button"
      [class]="iconButtonClass"
      [attr.aria-label]="collapseToggleLabel()"
      [attr.aria-expanded]="!isCollapsed()"
      (click)="onToggleCollapse()"
    >
      <i mznIcon [icon]="siderIcon" [size]="16"></i>
    </button>
    <!-- Declared once: <ng-content> cannot be repeated in both branches. -->
    <ng-template #brand>
      @if (hasChildren()) {
        <span #childrenWrapper [class]="childrenWrapperClass">
          <ng-content />
        </span>
      }
      @if (titleMounted()) {
        <span
          mznFade
          [class]="titleClass"
          [in]="titleVisible()"
          (onExited)="titleMounted.set(false)"
          >{{ displayTitle() }}</span
        >
      }
    </ng-template>
    @if (brandClick.observed) {
      <button type="button" [class]="contentClass" (click)="brandClick.emit()">
        <ng-container [ngTemplateOutlet]="brand" />
      </button>
    } @else {
      <span [class]="contentClass">
        <ng-container [ngTemplateOutlet]="brand" />
      </span>
    }
  `,
})
export class MznNavigationHeader {
  private readonly navState = inject<NavigationActivatedState>(
    MZN_NAVIGATION_ACTIVATED,
    { optional: true },
  );

  protected readonly siderIcon = SiderIcon;
  protected readonly contentClass = classes.content;
  protected readonly childrenWrapperClass = classes.childrenWrapper;
  protected readonly titleClass = classes.title;
  protected readonly iconButtonClass = 'mzn-navigation-icon-button';

  /**
   * 導覽列標題文字。收合時僅顯示第一個字元。
   */
  readonly title = input<string>();

  /**
   * 收合／展開切換鍵的可及名稱。該鍵只畫一個圖示，這是螢幕閱讀器唯一唸得到的
   * 內容，請與介面其餘文案一起翻譯。
   * 對齊 React `NavigationHeader` 的 `collapseToggleLabel` prop。
   * @default 'Toggle navigation'
   */
  readonly collapseToggleLabel = input('Toggle navigation');

  /**
   * Emits when the brand area (logo and title) is clicked. The brand area is a
   * `<button>` while this output is bound, and a plain `<span>` otherwise.
   *
   * An `EventEmitter` instead of `output()`, because only the former tells
   * whether it has a listener. It is read while rendering, so bind it in the
   * template; a later `subscribe()` does not turn the span into a button.
   */
  @Output() readonly brandClick = new EventEmitter<void>();

  private readonly childrenWrapperRef = viewChild('childrenWrapper', {
    read: ElementRef<HTMLElement>,
  });

  /**
   * Whether anything is projected as the logo, detected after render. Content
   * inside an `@if` counts even while its condition is false.
   */
  protected readonly hasChildren = signal(true);

  protected readonly isCollapsed = computed(
    (): boolean => this.navState?.collapsed ?? false,
  );

  /** A collapsed header shows its logo, or the first character without one. */
  protected readonly titleVisible = computed(
    (): boolean => !this.isCollapsed() || !this.hasChildren(),
  );

  /** Keeps the title mounted until it has faded out. */
  protected readonly titleMounted = linkedSignal<boolean, boolean>({
    source: this.titleVisible,
    computation: (visible, previous) => visible || (previous?.value ?? false),
  });

  protected readonly displayTitle = computed((): string => {
    const t = this.title() ?? '';
    return this.isCollapsed() ? (t[0] ?? '') : t;
  });

  protected readonly hostClasses = computed((): string =>
    clsx(classes.host, {
      [classes.collapsed]: this.isCollapsed(),
      [classes.hasChildren]: this.hasChildren(),
    }),
  );

  constructor() {
    afterRenderEffect(() => {
      const wrapper = this.childrenWrapperRef()?.nativeElement;

      if (wrapper && wrapper.childNodes.length === 0) {
        this.hasChildren.set(false);
      }
    });
  }

  protected onToggleCollapse(): void {
    if (this.navState) {
      this.navState.handleCollapseChange(!this.navState.collapsed);
    }
  }
}
