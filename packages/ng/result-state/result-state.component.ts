import {
  afterRenderEffect,
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  input,
  signal,
  viewChild,
} from '@angular/core';
import {
  resultStateClasses as classes,
  ResultStateSize,
  ResultStateType,
} from '@mezzanine-ui/core/result-state';
import {
  CheckedFilledIcon,
  DangerousFilledIcon,
  ErrorFilledIcon,
  IconDefinition,
  InfoFilledIcon,
  QuestionFilledIcon,
  WarningFilledIcon,
} from '@mezzanine-ui/icons';
import clsx from 'clsx';
import {
  type ButtonProps,
  MznButton,
  MznButtonGroup,
} from '@mezzanine-ui/ng/button';
import { MznIcon } from '@mezzanine-ui/ng/icon';
import type { ResultStateActions } from './typings';

const iconMap: Record<ResultStateType, IconDefinition> = {
  information: InfoFilledIcon,
  success: CheckedFilledIcon,
  help: QuestionFilledIcon,
  warning: WarningFilledIcon,
  error: ErrorFilledIcon,
  failure: DangerousFilledIcon,
};

/**
 * 結果狀態元件，用於操作結果或狀態頁面的顯示。
 *
 * 根據 `type` 自動選擇對應圖示（information、success、help、warning、error、failure），
 * 搭配 `title` 及 `description` 傳遞訊息。
 *
 * Action buttons come from `actions`, or from content projected with the
 * `actions` attribute; the projected content is ignored while `actions` is set.
 *
 * @example
 * ```html
 * import { MznResultState } from '@mezzanine-ui/ng/result-state';
 *
 * <div mznResultState type="success" title="操作成功" description="您的資料已儲存" ></div>
 *
 * <div mznResultState
 *   type="error"
 *   title="操作失敗"
 *   [actions]="{ secondaryButton: { children: '重試', onClick: retry } }"
 * ></div>
 *
 * <div mznResultState type="error" title="操作失敗" size="sub">
 *   <button mznButton actions size="sub" variant="base-secondary">重試</button>
 * </div>
 * ```
 *
 * @see MznButton
 */
@Component({
  selector: '[mznResultState]',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MznButton, MznButtonGroup, MznIcon],
  host: {
    '[class]': 'hostClasses()',
    '[attr.actions]': 'null',
    '[attr.description]': 'null',
    '[attr.size]': 'null',
    '[attr.title]': 'null',
    '[attr.type]': 'null',
  },
  template: `
    <div [class]="classes.container">
      <i mznIcon [class]="classes.icon" [icon]="iconDef()"></i>
      <h3 [class]="classes.title">{{ title() }}</h3>
      @if (description()) {
        <p [class]="classes.description">{{ description() }}</p>
      }
      @if (actionButtons(); as buttons) {
        <div mznButtonGroup [class]="classes.actions">
          @for (button of buttons; track button.variant) {
            <button
              mznButton
              [attr.type]="button.props.type"
              [disabled]="button.props.disabled"
              [iconType]="button.props.iconType"
              [loading]="!!button.props.loading"
              [size]="size()"
              [tooltipText]="button.props.children"
              [variant]="button.variant"
              (click)="button.props.onClick?.($event)"
            >
              @if (button.props.icon; as icon) {
                @if (
                  button.props.iconType === 'leading' ||
                  button.props.iconType === 'icon-only'
                ) {
                  <i mznIcon [icon]="icon" [size]="16"></i>
                }
              }
              @if (button.props.iconType !== 'icon-only') {
                {{ button.props.children }}
              }
              @if (button.props.icon; as icon) {
                @if (button.props.iconType === 'trailing') {
                  <i mznIcon [icon]="icon" [size]="16"></i>
                }
              }
            </button>
          }
        </div>
      } @else if (hasProjectedActions()) {
        <div #actionsGroup mznButtonGroup [class]="classes.actions">
          <ng-content select="[actions]" />
        </div>
      }
    </div>
  `,
})
export class MznResultState {
  protected readonly classes = classes;

  /**
   * The action buttons. `size` and `variant` of each button are ignored: the
   * size follows the result state, and the variant is `'base-secondary'` or
   * `'base-primary'`. Takes precedence over projected buttons.
   */
  readonly actions = input<ResultStateActions>();

  /** 描述文字，顯示在標題下方。 */
  readonly description = input<string>();

  /**
   * 元件尺寸。
   * @default 'main'
   */
  readonly size = input<ResultStateSize>('main');

  /** 結果狀態的標題文字。 */
  readonly title = input.required<string>();

  /**
   * 結果狀態類型，決定預設圖示與色彩。
   * @default 'information'
   */
  readonly type = input<ResultStateType>('information');

  /**
   * React renders the actions ButtonGroup only when there are actions. The
   * projected `[actions]` content is detected after render: when nothing at
   * all was projected into the slot (no element, and no control-flow anchor
   * that could add one later) the empty group is removed.
   */
  protected readonly hasProjectedActions = signal(true);

  private readonly actionsGroupRef = viewChild('actionsGroup', {
    read: ElementRef<HTMLElement>,
  });

  constructor() {
    afterRenderEffect(() => {
      const group = this.actionsGroupRef()?.nativeElement;

      if (group && group.childNodes.length === 0) {
        this.hasProjectedActions.set(false);
      }
    });
  }

  protected readonly actionButtons = computed(
    ():
      | {
          readonly props: ButtonProps;
          readonly variant: 'base-primary' | 'base-secondary';
        }[]
      | undefined => {
      const actions = this.actions();

      if (!actions) return undefined;

      const { primaryButton, secondaryButton } = actions;

      return [
        { props: secondaryButton, variant: 'base-secondary' },
        ...(primaryButton
          ? [{ props: primaryButton, variant: 'base-primary' as const }]
          : []),
      ];
    },
  );

  protected readonly iconDef = computed(
    (): IconDefinition => iconMap[this.type()],
  );

  protected readonly hostClasses = computed((): string =>
    clsx(classes.host, classes.type(this.type()), classes.size(this.size())),
  );
}
