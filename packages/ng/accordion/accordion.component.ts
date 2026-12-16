import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  linkedSignal,
  OnInit,
  output,
  signal,
} from '@angular/core';
import { accordionClasses as classes } from '@mezzanine-ui/core/accordion';
import { MznCollapse, MznFade } from '@mezzanine-ui/ng/transition';
import clsx from 'clsx';
import { AccordionControl, MZN_ACCORDION_CONTROL } from './accordion-control';
import {
  AccordionGroupControl,
  MZN_ACCORDION_GROUP,
} from './accordion-group-context';
import { MznAccordionTitle } from './accordion-title.component';

/**
 * An accordion: a title that shows or hides a block of content.
 *
 * Shares its expanded and disabled state with `MznAccordionTitle` and
 * `MznAccordionContent` through `MZN_ACCORDION_CONTROL`. Works controlled
 * (`expanded`) and uncontrolled (`defaultExpanded`).
 *
 * As in React, `MznFade` and `MznCollapse` animate the content, which is
 * mounted only while it is visible.
 *
 * @example
 * ```html
 * import { MznAccordion, MznAccordionTitle, MznAccordionContent } from '@mezzanine-ui/ng/accordion';
 *
 * <div mznAccordion>
 *   <div mznAccordionTitle>常見問題</div>
 *   <div mznAccordionContent>
 *     <p>這裡是詳細說明。</p>
 *   </div>
 * </div>
 * ```
 *
 * @see MznAccordionGroup
 * @see MznCollapse
 */
@Component({
  selector: '[mznAccordion]',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MznAccordionTitle, MznCollapse, MznFade],
  providers: [
    {
      provide: MZN_ACCORDION_CONTROL,
      useFactory: (accordion: MznAccordion): AccordionControl => ({
        get disabled(): boolean {
          return accordion.disabled();
        },
        get expanded(): boolean {
          return accordion.resolvedExpanded();
        },
        get titleId(): string | null {
          return accordion.titleId();
        },
        get contentId(): string | null {
          const id = accordion.titleId();

          return id ? `${id}-content` : null;
        },
        toggleExpanded(value: boolean): void {
          accordion.onToggle(value);
        },
        setTitleId(id: string | null): void {
          accordion.titleId.set(id);
        },
      }),
      deps: [MznAccordion],
    },
  ],
  host: {
    '[class]': 'hostClasses()',
    '[attr.defaultExpanded]': 'null',
    '[attr.disabled]': 'null',
    '[attr.expanded]': 'null',
    '[attr.size]': 'null',
    '[attr.title]': 'null',
  },
  template: `
    @if (title()) {
      <div mznAccordionTitle>{{ title() }}</div>
    } @else {
      <ng-content select="[mznAccordionTitle]" />
    }

    @if (contentMounted()) {
      <div
        mznFade
        [in]="contentVisible()"
        (onExited)="contentMounted.set(false)"
      >
        <div
          mznCollapse
          style="width: 100%;"
          [in]="resolvedExpanded()"
          (onEnter)="contentVisible.set(true)"
          (onExit)="contentVisible.set(false)"
        >
          <ng-content select="[mznAccordionContent]" />
        </div>
      </div>
    }
  `,
})
export class MznAccordion implements OnInit {
  private readonly internalExpanded = signal(false);

  /** @internal AccordionTitle host id 寫入用 signal。 */
  readonly titleId = signal<string | null>(null);

  /**
   * 預設是否展開（非受控模式）。
   * @default false
   */
  readonly defaultExpanded = input(false);

  /**
   * 是否停用。
   * @default false
   */
  readonly disabled = input(false);

  /**
   * 受控展開狀態。設定此值可啟用受控模式。
   */
  readonly expanded = input<boolean | undefined>(undefined);

  /**
   * 尺寸。
   * @default 'main'
   */
  readonly size = input<'main' | 'sub'>('main');

  /**
   * 標題文字的快捷屬性。提供時會在內部自動渲染 `mzn-accordion-title`。
   * 若需要客製化標題，請直接使用 `<div mznAccordionTitle>` 子元件。
   */
  readonly title = input<string>();

  /** 展開/收合狀態變更事件。 */
  readonly expandedChange = output<boolean>();

  readonly resolvedExpanded = computed((): boolean => {
    const controlled = this.expanded();

    if (controlled !== undefined) return controlled;

    return this.internalExpanded();
  });

  protected readonly resolvedSize = computed(
    (): 'main' | 'sub' => this.groupControl?.size ?? this.size(),
  );

  protected readonly hostClasses = computed((): string =>
    clsx(classes.host, classes.size(this.resolvedSize()), {
      [classes.hostDisabled]: this.disabled(),
    }),
  );

  /** Keeps the content mounted until it has faded out. */
  protected readonly contentMounted = linkedSignal<boolean, boolean>({
    source: this.resolvedExpanded,
    computation: (expanded, previous) => expanded || (previous?.value ?? false),
  });

  /** Follows the collapse, so the content also fades in when it mounts. */
  protected readonly contentVisible = signal(false);

  private readonly groupControl = inject<AccordionGroupControl>(
    MZN_ACCORDION_GROUP,
    { optional: true },
  );

  ngOnInit(): void {
    // defaultExpanded is read once at init only — matches React useState(defaultValue) semantics.
    if (this.defaultExpanded()) {
      this.internalExpanded.set(true);
    }
  }

  /** @internal */
  onToggle(value: boolean): void {
    this.expandedChange.emit(value);

    if (this.expanded() === undefined) {
      this.internalExpanded.set(value);
    }

    if (value && this.groupControl) {
      this.groupControl.onAccordionExpand(this);
    }
  }
}
