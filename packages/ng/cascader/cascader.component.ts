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
  output,
  signal,
  viewChild,
} from '@angular/core';
import {
  cascaderClasses as classes,
  CascaderSize,
} from '@mezzanine-ui/core/cascader';
import clsx from 'clsx';

import { MznInputTriggerPopper } from '@mezzanine-ui/ng/_internal';
import { MznSelectTrigger } from '@mezzanine-ui/ng/select';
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
 * 直到選取葉節點後關閉下拉並發出 `valueChange` 事件。
 * 支援 `clearable`、`disabled`、`fullWidth`、`error` 等常見表單控制項狀態。
 *
 * @example
 * ```html
 * import { MznCascader } from '@mezzanine-ui/ng/cascader';
 *
 * <div mznCascader
 *   [options]="options"
 *   [value]="selectedPath"
 *   (valueChange)="onValueChange($event)"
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
      [size]="size()"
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
  private readonly destroyRef = inject(DestroyRef);
  private readonly hostElRef = inject(ElementRef<HTMLElement>);
  private resizeObserver: ResizeObserver | null = null;

  protected readonly triggerElRef = viewChild(MznSelectTrigger, {
    read: ElementRef<HTMLElement>,
  });

  private readonly measureElRef =
    viewChild<ElementRef<HTMLElement>>('measureEl');

  /**
   * 是否顯示清除按鈕。
   * @default false
   */
  readonly clearable = input(false);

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
  readonly size = input<CascaderSize>('main');

  /** 目前選取的路徑（從根到葉的 CascaderOption 陣列）。 */
  readonly value = input<CascaderOption[]>();

  /**
   * 是否為必填欄位。
   * @default false
   */
  readonly required = input(false);

  /** 下拉面板的 z-index。 */
  readonly dropdownZIndex = input<number | string | undefined>(undefined);

  /** 當選取路徑改變時發出。 */
  readonly valueChange = output<CascaderOption[]>();

  /** 當元件失焦時發出。 */
  readonly cascaderBlur = output<void>();

  /** 當元件聚焦時發出。 */
  readonly cascaderFocus = output<void>();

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
    const val = this.value();

    if (val?.length) {
      return val.map((o) => o.name).join(' / ');
    }

    return '';
  });

  protected readonly collapsedDisplayValue = computed((): string => {
    const val = this.value();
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
    const val = this.value();

    return !!val?.length;
  });

  protected readonly selectedLeafId = computed((): string | undefined => {
    const val = this.value();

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
    effect(() => {
      const isOpen = this.isOpen();
      const display = this.fullDisplayValue();
      const val = this.value();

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
    const val = this.value();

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
      this.cascaderFocus.emit();
    } else {
      this.cascaderBlur.emit();
    }
  }

  clear(event: MouseEvent): void {
    // Mirrors React's handleClear: clear the value and close an open panel.
    event.stopPropagation();
    this.activePath.set([]);
    this.valueChange.emit([]);

    if (this.isOpen()) {
      this.isOpen.set(false);
      this.cascaderBlur.emit();
    }
  }

  onOptionSelect(option: CascaderOption, panelIndex: number): void {
    const currentPath = this.activePath();
    const newPath = [...currentPath.slice(0, panelIndex), option];

    this.activePath.set(newPath);

    if (!option.children?.length) {
      this.valueChange.emit(newPath);
      this.isOpen.set(false);
      this.cascaderBlur.emit();
    }
  }

  private initializeActivePath(): void {
    const val = this.value();

    if (val?.length) {
      this.activePath.set([...val]);
    } else {
      this.activePath.set([]);
    }
  }
}
