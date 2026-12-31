import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  input,
  linkedSignal,
  output,
  signal,
  viewChild,
} from '@angular/core';
import {
  cascaderClasses as classes,
  CascaderSize,
} from '@mezzanine-ui/core/cascader';
import clsx from 'clsx';

import {
  MznInputTriggerPopper,
  injectResolvedSize,
} from '@mezzanine-ui/ng/_internal';
import { MznSelectTrigger } from '@mezzanine-ui/ng/select';
import { ClickAwayService } from '@mezzanine-ui/ng/services';
import { MznTranslate } from '@mezzanine-ui/ng/transition';
import { MznCascaderPanel } from './cascader-panel.component';
import { CascaderOption } from './cascader-option';

interface PanelDescriptor {
  readonly activeId: string | undefined;
  readonly options: CascaderOption[];
}

/**
 * 串接式選單元件，可逐層展開樹狀選項供使用者選取。
 *
 * 點擊觸發區域開啟下拉面板，每選取一個非葉節點選項就展開下一層面板，
 * 直到選取葉節點後關閉下拉並發出 `change` 事件。
 * 支援 `clearable`、`disabled`、`fullWidth`、`error` 等常見表單控制項狀態。
 *
 * @example
 * ```html
 * import { MznCascader } from '@mezzanine-ui/ng/cascader';
 *
 * <div mznCascader
 *   [options]="options"
 *   [value]="selectedPath"
 *   (change)="onValueChange($event)"
 *   placeholder="請選擇"
 * ></div>
 * ```
 *
 * @see MznCascaderPanel
 */
@Component({
  selector: '[mznCascader]',
  standalone: true,
  imports: [
    MznCascaderPanel,
    MznInputTriggerPopper,
    MznSelectTrigger,
    MznTranslate,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class]': 'hostClasses()',
    '[attr.clearable]': 'null',
    '[attr.defaultValue]': 'null',
    '[attr.disabled]': 'null',
    '[attr.error]': 'null',
    '[attr.fullWidth]': 'null',
    '[attr.menuMaxHeight]': 'null',
    '[attr.options]': 'null',
    '[attr.placeholder]': 'null',
    '[attr.readOnly]': 'null',
    '[attr.size]': 'null',
    '[attr.value]': 'null',
    '[attr.required]': 'null',
    '[attr.dropdownZIndex]': 'null',
  },
  template: `
    <span
      #measureEl
      aria-hidden="true"
      style="position: absolute; visibility: hidden; white-space: nowrap; pointer-events: none;"
      >{{ fullDisplayValue() }}</span
    >
    <div
      mznSelectTrigger
      [class.mzn-cascader-trigger--partial]="isPartial()"
      [active]="isOpen()"
      [disabled]="disabled()"
      [displayText]="collapsedDisplayValue()"
      [error]="error()"
      [hasValue]="hasValue()"
      [isForceClearable]="
        clearable() && !disabled() && !readOnly() && hasValue()
      "
      [mode]="'single'"
      [placeholder]="placeholder() ?? ''"
      [readOnly]="readOnly()"
      [size]="resolvedSize()"
      (change)="$event.stopPropagation()"
      (cleared)="clear($event)"
      (triggerClicked)="toggleOpen()"
    ></div>
    <ng-template
      mznInputTriggerPopper
      [anchor]="triggerElRef()!"
      [open]="isOpen()"
    >
      <div mznTranslate [in]="isOpen()" from="top">
        <div [class]="panelsClass" [style.max-height.px]="menuMaxHeight()">
          @for (panel of visiblePanels(); track $index) {
            <div
              mznCascaderPanel
              [options]="panel.options"
              [activeOptionId]="panel.activeId"
              [selectedOptionId]="selectedLeafId()"
              (optionSelect)="onOptionSelect($event, $index)"
            ></div>
          }
        </div>
      </div>
    </ng-template>
  `,
})
export class MznCascader implements AfterViewInit {
  private readonly clickAway = inject(ClickAwayService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly hostElRef = inject(ElementRef<HTMLElement>);
  private resizeObserver: ResizeObserver | null = null;

  protected readonly triggerElRef = viewChild(MznSelectTrigger, {
    read: ElementRef<HTMLElement>,
  });

  private readonly panelPopperRef = viewChild(MznInputTriggerPopper);

  private readonly measureElRef =
    viewChild<ElementRef<HTMLElement>>('measureEl');

  /**
   * 是否顯示清除按鈕。
   * @default false
   */
  readonly clearable = input(false);

  /**
   * Uncontrolled initial path, used only while `value` is unset. Selecting or
   * clearing then updates the internal path. Mirrors React `defaultValue`.
   */
  readonly defaultValue = input<CascaderOption[] | undefined>(undefined);

  /**
   * 是否禁用元件。
   * @default false
   */
  readonly disabled = input(false);

  /**
   * 是否呈現錯誤狀態。
   * @default false
   */
  readonly error = input(false);

  /**
   * 是否撐滿父容器寬度。
   * @default false
   */
  readonly fullWidth = input(false);

  /**
   * 是否將下拉面板渲染至全域 Portal（body 層級），避免被父容器 overflow 截斷。
   * @default true
   */
  readonly globalPortal = input<boolean>();

  /** 下拉面板最大高度。 */
  readonly menuMaxHeight = input<string | number>();

  /** 選項樹狀資料。 */
  readonly options = input.required<CascaderOption[]>();

  /** 無選取值時顯示的佔位文字。 */
  readonly placeholder = input<string>();

  /**
   * 是否為唯讀狀態。
   * @default false
   */
  readonly readOnly = input(false);

  /**
   * 元件尺寸。
   * @default 'main'
   */
  readonly size = input<CascaderSize>();

  private readonly sizeFromParent = injectResolvedSize(() => this.size());

  protected readonly resolvedSize = computed(
    (): CascaderSize => this.sizeFromParent() ?? 'main',
  );

  /** 目前選取的路徑（從根到葉的 CascaderOption 陣列）。 */
  readonly value = input<CascaderOption[]>();

  /**
   * 是否為必填欄位。
   * @default false
   */
  readonly required = input(false);

  /** 下拉面板的 z-index。 */
  readonly dropdownZIndex = input<number | string | undefined>(undefined);

  /**
   * Emitted when the panel closes (leaf selected, toggled closed, cleared
   * while open, or a click elsewhere). Mirrors React `onBlur`.
   */
  readonly blur = output<void>();

  /**
   * 當元件失焦時發出。
   * @deprecated Use `(blur)` instead.
   */
  readonly cascaderBlur = output<void>();

  /**
   * 當元件聚焦時發出。
   * @deprecated Use `(focus)` instead.
   */
  readonly cascaderFocus = output<void>();

  /**
   * Emitted with the new path when a leaf is selected, or `[]` when cleared.
   * Mirrors React `onChange`. The native `change` of the inner read-only
   * `<input>` is stopped inside the component, so it never reaches this output.
   */
  readonly change = output<CascaderOption[]>();

  /**
   * Emitted when the panel opens. Mirrors React `onFocus`.
   */
  readonly focus = output<void>();

  /**
   * 當選取路徑改變時發出。
   * @deprecated Use `(change)` instead.
   */
  readonly valueChange = output<CascaderOption[]>();

  /** Internal path for uncontrolled usage (`defaultValue`). */
  private readonly internalValue = linkedSignal(
    (): CascaderOption[] | undefined => this.defaultValue(),
  );

  /** Resolved path: `value` > internal (`defaultValue`) > undefined. */
  private readonly resolvedValue = computed(
    (): CascaderOption[] | undefined => this.value() ?? this.internalValue(),
  );

  /** 下拉是否展開。 */
  readonly isOpen = signal(false);

  /** 目前展開路徑（使用者逐層點選的選項）。 */
  readonly activePath = signal<CascaderOption[]>([]);

  protected readonly panelsClass = classes.dropdownPanels;
  protected readonly triggerPartialClass = classes.triggerPartial;

  protected readonly hostClasses = computed((): string =>
    clsx(classes.host, {
      [classes.hostFullWidth]: this.fullWidth(),
    }),
  );

  /** 是否因寬度不足需折疊中間路徑。 */
  private readonly isOverflowing = signal(false);

  protected readonly fullDisplayValue = computed((): string => {
    const val = this.resolvedValue();

    if (val?.length) {
      return val.map((o) => o.name).join(' / ');
    }

    return '';
  });

  protected readonly collapsedDisplayValue = computed((): string => {
    const val = this.resolvedValue();
    const full = this.fullDisplayValue();

    if (!this.isOpen() && val && val.length >= 3 && this.isOverflowing()) {
      return `${val[0].name} / ... / ${val[val.length - 1].name}`;
    }

    return full;
  });

  /** Whether the shown path is collapsed (`A / ... / C`), as React's `shouldCollapse`. */
  private readonly isCollapsed = computed(
    (): boolean => this.collapsedDisplayValue() !== this.fullDisplayValue(),
  );

  protected readonly hasValue = computed((): boolean => {
    const val = this.resolvedValue();

    return !!val?.length;
  });

  protected readonly selectedLeafId = computed((): string | undefined => {
    const val = this.resolvedValue();

    if (!val?.length) {
      return undefined;
    }

    const last = val[val.length - 1];

    return last?.children?.length ? undefined : last?.id;
  });

  protected readonly isPartial = computed((): boolean => {
    const path = this.activePath();

    return (
      this.isOpen() &&
      path.length > 0 &&
      !!path[path.length - 1]?.children?.length
    );
  });

  protected readonly visiblePanels = computed(
    (): readonly PanelDescriptor[] => {
      const rootOptions = this.options();
      const path = this.activePath();

      const panels: PanelDescriptor[] = [
        {
          activeId: path[0]?.id,
          options: rootOptions,
        },
      ];

      for (let i = 0; i < path.length; i++) {
        const current = path[i];

        if (current.children?.length) {
          panels.push({
            activeId: path[i + 1]?.id,
            options: current.children,
          });
        }
      }

      return panels;
    },
  );

  constructor() {
    effect((onCleanup) => {
      if (!this.isOpen()) return;

      const stopListening = this.clickAway.listen(
        this.hostElRef.nativeElement,
        ({ target }) => {
          // The panels are portalled out of the host.
          const popperEl = this.panelPopperRef()?.popperElRef;

          if (popperEl?.contains(target as Node)) return;

          this.isOpen.set(false);
          this.emitBlur();
        },
        this.destroyRef,
      );

      onCleanup(stopListening);
    });

    effect(() => {
      const isOpen = this.isOpen();
      const display = this.fullDisplayValue();
      const val = this.resolvedValue();

      if (isOpen || !val || val.length < 3) {
        this.isOverflowing.set(false);
        return;
      }

      // Need to read display to track it as dependency
      void display;
      queueMicrotask(() => this.checkOverflow());
    });

    // React sets `title` on the trigger input to the full path while it is
    // collapsed, so the whole value stays readable on hover.
    effect(() => {
      const inputEl =
        this.triggerElRef()?.nativeElement.querySelector('input') ?? null;
      const title = this.isCollapsed() ? this.fullDisplayValue() : null;

      if (!inputEl) return;

      if (title === null) {
        inputEl.removeAttribute('title');
      } else {
        inputEl.setAttribute('title', title);
      }
    });
  }

  ngAfterViewInit(): void {
    this.resizeObserver = new ResizeObserver(() => this.checkOverflow());
    this.resizeObserver.observe(this.hostElRef.nativeElement);

    this.destroyRef.onDestroy(() => {
      this.resizeObserver?.disconnect();
      this.resizeObserver = null;
    });
  }

  private checkOverflow(): void {
    const val = this.resolvedValue();

    // Measure only when the path could collapse, as React does: otherwise
    // the measurer keeps its inherited font and nothing can overflow.
    if (this.isOpen() || !val || val.length < 3) {
      this.isOverflowing.set(false);
      return;
    }

    const measureEl = this.measureElRef()?.nativeElement;
    const triggerEl = this.triggerElRef()?.nativeElement;
    const inputEl = triggerEl?.querySelector('input');

    if (!measureEl || !inputEl) return;

    measureEl.style.font = getComputedStyle(inputEl).font;
    this.isOverflowing.set(measureEl.offsetWidth > inputEl.clientWidth);
  }

  toggleOpen(): void {
    if (this.disabled() || this.readOnly()) {
      return;
    }

    const opening = !this.isOpen();

    this.isOpen.set(opening);

    if (opening) {
      this.initializeActivePath();
      this.emitFocus();
    } else {
      this.emitBlur();
    }
  }

  clear(event: MouseEvent): void {
    // Mirrors React's handleClear: clear the value and close an open panel.
    event.stopPropagation();
    this.activePath.set([]);
    this.emitChange([]);

    if (this.isOpen()) {
      this.isOpen.set(false);
      this.emitBlur();
    }
  }

  onOptionSelect(option: CascaderOption, panelIndex: number): void {
    const currentPath = this.activePath();
    const newPath = [...currentPath.slice(0, panelIndex), option];

    this.activePath.set(newPath);

    if (!option.children?.length) {
      this.emitChange(newPath);
      this.isOpen.set(false);
      this.emitBlur();
    }
  }

  private emitBlur(): void {
    this.blur.emit();
    this.cascaderBlur.emit();
  }

  private emitChange(path: CascaderOption[]): void {
    if (this.value() === undefined && this.defaultValue() !== undefined) {
      this.internalValue.set(path);
    }

    this.change.emit(path);
    this.valueChange.emit(path);
  }

  private emitFocus(): void {
    this.focus.emit();
    this.cascaderFocus.emit();
  }

  private initializeActivePath(): void {
    const val = this.resolvedValue();

    if (val?.length) {
      this.activePath.set([...val]);
    } else {
      this.activePath.set([]);
    }
  }
}
