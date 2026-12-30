import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  input,
  output,
  signal,
  TemplateRef,
  untracked,
  viewChild,
  ViewContainerRef,
} from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { overflowTooltipClasses as classes } from '@mezzanine-ui/core/overflow-tooltip';
import { tagClasses, TagSize } from '@mezzanine-ui/core/tag';
import { PlusIcon } from '@mezzanine-ui/icons';
import { type Placement } from '@floating-ui/dom';
import { MznIcon } from '@mezzanine-ui/ng/icon';
import { ClickAwayService } from '@mezzanine-ui/ng/services';
import clsx from 'clsx';
import { MznOverflowTooltip } from './overflow-tooltip.component';

/**
 * 溢出計數標籤元件，整合觸發按鈕與浮動標籤面板。
 *
 * 點擊計數標籤後展開 `MznOverflowTooltip`，點擊外部自動關閉。
 * 支援 disabled 與 readOnly 狀態控制。
 *
 * On its own it goes on a `<button>`, which is the counter tag. Inside `[mznTagGroup]` it
 * goes on a `<span>`: the plain wrapper the group has around every tag, with the button
 * drawn inside, as for `MznTag`.
 *
 * @example
 * ```html
 * import { MznOverflowCounterTag } from '@mezzanine-ui/ng/overflow-tooltip';
 * import { MznTag, MznTagGroup } from '@mezzanine-ui/ng/tag';
 *
 * <button mznOverflowCounterTag
 *   [tags]="overflowTags"
 *   placement="top-start"
 *   (tagDismiss)="onDismiss($event)"
 * ></button>
 *
 * <div mznTagGroup>
 *   <span mznTag label="Tag 1"></span>
 *   <span mznOverflowCounterTag [tags]="overflowTags"></span>
 * </div>
 * ```
 *
 * @see MznOverflowTooltip
 * @see MznTagGroup
 */
@Component({
  selector: '[mznOverflowCounterTag]',
  standalone: true,
  imports: [NgTemplateOutlet, MznIcon, MznOverflowTooltip],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class]': 'hostIsButton ? buttonClasses() : ""',
    '[attr.type]': 'hostIsButton ? "button" : null',
    '[attr.className]': 'null',
    '[attr.disabled]': 'hostIsButton && disabled() ? "" : null',
    '[attr.placement]': 'null',
    '[attr.readOnly]': 'null',
    '[attr.tagSize]': 'null',
    '[attr.tags]': 'null',
    '(click)': 'onHostClick()',
  },
  template: `
    @if (hostIsButton) {
      <ng-container [ngTemplateOutlet]="content" />
    } @else {
      <button
        #innerButton
        type="button"
        [class]="buttonClasses()"
        [disabled]="disabled()"
        (click)="toggle()"
      >
        <ng-container [ngTemplateOutlet]="content" />
      </button>
      <ng-container [ngTemplateOutlet]="tooltip" />
    }

    <ng-template #content>
      <i mznIcon [class]="iconClass" [icon]="plusIcon" [size]="16"></i>
      <span [class]="labelClass">{{ tags().length }}</span>
    </ng-template>

    <ng-template #tooltip>
      <div
        mznOverflowTooltip
        style="display: contents"
        [anchor]="triggerElement()!"
        [className]="className()"
        [open]="open()"
        [placement]="placement()"
        [readOnly]="readOnly()"
        [tagSize]="tagSize()"
        [tags]="tags()"
        (tagDismiss)="tagDismiss.emit($event)"
      ></div>
    </ng-template>
  `,
})
export class MznOverflowCounterTag {
  private readonly clickAway = inject(ClickAwayService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly hostElRef = inject(ElementRef<HTMLElement>);

  private readonly viewContainerRef = inject(ViewContainerRef);

  private readonly innerButtonRef =
    viewChild<ElementRef<HTMLButtonElement>>('innerButton');

  private readonly tooltipTemplate =
    viewChild.required<TemplateRef<unknown>>('tooltip');

  /** Whether the host is the counter itself, not the span around it. */
  protected readonly hostIsButton =
    this.hostElRef.nativeElement.tagName === 'BUTTON';

  protected readonly iconClass = tagClasses.icon;
  protected readonly labelClass = tagClasses.label;
  protected readonly plusIcon = PlusIcon;

  private readonly tooltipRef = viewChild(MznOverflowTooltip);

  /**
   * The portalled tooltip element (React's `tooltipRef`). Components that
   * contain this tag and listen for outside clicks should treat clicks in it
   * as inside.
   */
  readonly tooltipElement = computed(
    (): HTMLElement | undefined =>
      this.tooltipRef()?.popperElement()?.nativeElement,
  );

  /**
   * 額外 CSS class（透傳給 MznOverflowTooltip）。
   */
  readonly className = input<string>();

  /**
   * 是否禁用。
   * @default false
   */
  readonly disabled = input(false);

  /**
   * Popper 定位方向。
   * @default 'top-start'
   */
  readonly placement = input<Placement>('top-start');

  /**
   * 是否唯讀。
   * @default false
   */
  readonly readOnly = input(false);

  /**
   * 標籤尺寸。
   * @default 'main'
   */
  readonly tagSize = input<TagSize>('main');

  /**
   * 標籤清單。
   */
  readonly tags = input.required<string[]>();

  /** 標籤關閉事件，回傳被移除標籤的索引。 */
  readonly tagDismiss = output<number>();

  readonly open = signal(false);

  /** 供 MznOverflowTooltip 使用的觸發元素。 */
  protected readonly triggerElement = computed((): HTMLElement | undefined =>
    this.hostIsButton
      ? this.hostElRef.nativeElement
      : this.innerButtonRef()?.nativeElement,
  );

  protected readonly buttonClasses = computed((): string =>
    clsx(
      tagClasses.host,
      tagClasses.size(this.tagSize()),
      tagClasses.type('overflow-counter'),
      {
        [tagClasses.disabled]: this.disabled(),
        [tagClasses.readOnly]: this.readOnly(),
      },
      classes.counterTagHost,
      {
        [classes.counterTagDisabled]: this.disabled(),
        [classes.counterTagReadOnly]: this.readOnly(),
      },
    ),
  );

  constructor() {
    // A button host holds nothing but the tag, so its tooltip goes next to it,
    // as in React.
    if (this.hostIsButton) {
      effect(() => {
        const template = this.tooltipTemplate();

        untracked(() => {
          this.viewContainerRef.clear();
          this.viewContainerRef.createEmbeddedView(template);
        });
      });
    }

    // Register click-away listener when open. The tooltip is portalled, so
    // clicks inside it (for example a tag's dismiss button) are not inside
    // the host; watch both, as React does with `triggerRef` + `tooltipRef`.
    effect((onCleanup) => {
      const isOpen = this.open();
      const tooltipEl = this.tooltipElement();

      if (isOpen) {
        const cleanup = this.clickAway.listen(
          [this.hostElRef.nativeElement, tooltipEl],
          () => this.open.set(false),
          this.destroyRef,
        );

        onCleanup(() => cleanup());
      }
    });

    // Close when disabled, readOnly, or tagSize changes
    effect(
      () => {
        this.disabled();
        this.readOnly();
        this.tagSize();

        this.open.set(false);
      },
      { allowSignalWrites: true },
    );
  }

  protected onHostClick(): void {
    if (this.hostIsButton) this.toggle();
  }

  toggle(): void {
    if (this.disabled()) return;
    this.open.update((v) => !v);
  }
}
