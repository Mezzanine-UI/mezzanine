import {
  afterNextRender,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  computed,
  contentChild,
  Directive,
  effect,
  ElementRef,
  inject,
  Injector,
  input,
  linkedSignal,
  output,
  Renderer2,
  signal,
  untracked,
  viewChild,
  viewChildren,
} from '@angular/core';
import { ControlValueAccessor } from '@angular/forms';
import { selectClasses as classes } from '@mezzanine-ui/core/select';
import { DropdownOption } from '@mezzanine-ui/core/dropdown';
import {
  autocompleteClasses,
  AutoCompleteMode,
  AutoCompleteInputSize,
} from '@mezzanine-ui/core/autocomplete';
import { inputClasses } from '@mezzanine-ui/core/input';
import { textFieldClasses } from '@mezzanine-ui/core/text-field';
import { isImeComposing } from '@mezzanine-ui/core/utils';
import { ChevronDownIcon } from '@mezzanine-ui/icons';
import clsx from 'clsx';
import { MznClearActions } from '@mezzanine-ui/ng/clear-actions';
import { MznDropdown } from '@mezzanine-ui/ng/dropdown';
import { MznIcon } from '@mezzanine-ui/ng/icon';
import { SelectTriggerTagValue } from '@mezzanine-ui/ng/select';
import { MznTag } from '@mezzanine-ui/ng/tag';
import { MznTextField } from '@mezzanine-ui/ng/text-field';
import { provideValueAccessor } from '@mezzanine-ui/ng/utils';
import { injectResolvedSize } from '@mezzanine-ui/ng/_internal';
import { AutocompleteCreationTracker } from './creation-tracker';
import { isSameOptionName, normalizeOptionName } from './is-same-option-name';

/**
 * Value accepted by the `value` / `defaultValue` inputs: option ids or
 * option objects (React passes `SelectValue` objects), single or multiple.
 */
export type AutocompleteValue =
  | string
  | DropdownOption
  | ReadonlyArray<string | DropdownOption>
  | null;

/** Attribute bag forwarded to the native search `<input>` via `inputProps`. */
export type AutocompleteInputProps = Record<
  string,
  string | number | boolean | null | undefined
>;

/**
 * Native input attributes the autocomplete binds itself; `inputProps` skips
 * them (`id` / `name` are resolved separately, as in React).
 */
const MANAGED_INPUT_ATTRS: ReadonlySet<string> = new Set([
  'aria-activedescendant',
  'aria-autocomplete',
  'aria-controls',
  'aria-expanded',
  'aria-haspopup',
  'aria-owns',
  'class',
  'disabled',
  'id',
  'name',
  'placeholder',
  'readonly',
  'required',
  'role',
  'type',
  'value',
]);

function toValueIds(
  value: AutocompleteValue | undefined,
): ReadonlyArray<string> {
  if (value === null || value === undefined || value === '') return [];

  const list: ReadonlyArray<string | DropdownOption> =
    typeof value === 'string' || !Array.isArray(value)
      ? [value as string | DropdownOption]
      : (value as ReadonlyArray<string | DropdownOption>);

  return list.map((v) => (typeof v === 'string' ? v : v.id));
}

/**
 * Marks the prefix of the AutoComplete trigger. Like React's `prefix`, it only
 * shows with `inputPosition="outside"`.
 *
 * @example
 * ```html
 * <div mznAutocomplete [options]="opts">
 *   <i mznIcon mznAutocompletePrefix [icon]="searchIcon" ></i>
 * </div>
 * ```
 */
@Directive({
  selector: '[mznAutocompletePrefix]',
  standalone: true,
})
export class MznAutocompletePrefix {}

/**
 * 拆分文字為多段（依 separators），去空、可 trim。
 * 純函式，供 bulk-create 使用。
 */
export function getFullParsedList(
  text: string,
  separators: ReadonlyArray<string>,
  trim: boolean,
): ReadonlyArray<string> {
  let parts = [text];

  for (const sep of separators) {
    parts = parts.flatMap((p) => p.split(sep));
  }

  if (trim) {
    parts = parts.map((p) => p.trim());
  }

  return parts.filter((p) => p.length > 0);
}

let autocompleteListboxSeq = 0;

/**
 * 自動完成選擇器元件,結合文字輸入與下拉選單過濾。
 *
 * 架構上是 `MznDropdown` 的 thin wrapper,對齊 React
 * `<AutoComplete>` → `<Dropdown>` 的組合(`AutoComplete.tsx:1208`)。
 * wrapper 本身負責:
 * - 搜尋 debounce、`asyncData` 載入、`disabledOptionsFilter` 過濾
 * - `addable` 模式的建立項追蹤(`AutocompleteCreationTracker`)、
 *   bulk-create paste、`onRemoveCreated` 清理
 * - Multiple mode 的 `SelectTrigger` tag 渲染 + counter/wrap overflow
 *   策略、clearable 清除按鈕
 * - ControlValueAccessor(ngModel)整合
 *
 * 清單渲染、click-away、followText 高亮、selection 事件、
 * 載入/空狀態、action bar 建立按鈕全部委派給內層 `<div mznDropdown>`
 * (inside 模式用 `[mznDropdownHeader]` 投影輸入框;outside 模式用
 * `[anchor]="triggerEl"` 綁定本元件的 SelectTrigger)。
 *
 * 支援單選與多選模式,搜尋過濾、clearable、loading 與 error 狀態。
 * 多選模式下已選項目以 Tag 顯示,支援 overflow counter/wrap 策略。
 * 支援動態新增選項(addable)、批次新增(bulk create)、inside 輸入模式、
 * 滾動到底載入更多(onReachBottom)等進階功能。
 *
 * @example
 * ```html
 * import { MznAutocomplete } from '@mezzanine-ui/ng/autocomplete';
 *
 * <div mznAutocomplete
 *   [options]="fruits"
 *   [(ngModel)]="selectedFruit"
 *   placeholder="搜尋水果"
 *   (searchChange)="onSearch($event)"
 * ></div>
 *
 * <div mznAutocomplete
 *   mode="multiple"
 *   [options]="fruits"
 *   [(ngModel)]="selectedFruits"
 *   placeholder="搜尋水果"
 *   [clearable]="true"
 *   overflowStrategy="wrap"
 * ></div>
 *
 * <div mznAutocomplete
 *   [options]="opts"
 *   [addable]="true"
 *   [onInsert]="handleInsert"
 *   placeholder="可新增選項"
 * ></div>
 * ```
 *
 * @see MznDropdown
 * @see MznSelect
 */
@Component({
  selector: '[mznAutocomplete]',
  standalone: true,
  imports: [MznClearActions, MznDropdown, MznIcon, MznTag, MznTextField],
  providers: [provideValueAccessor(MznAutocomplete)],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class]': 'hostClasses()',
    '[attr.active]': 'null',
    '[attr.addable]': 'null',
    '[attr.asyncData]': 'null',
    '[attr.caseSensitive]': 'null',
    '[attr.clearable]': 'null',
    '[attr.clearSearchText]': 'null',
    '[attr.createActionText]': 'null',
    '[attr.createActionTextTemplate]': 'null',
    '[attr.createSeparators]': 'null',
    '[attr.defaultValue]': 'null',
    '[attr.disabled]': 'null',
    '[attr.disabledOptionsFilter]': 'null',
    '[attr.dropdownZIndex]': 'null',
    '[attr.emptyText]': 'null',
    '[attr.error]': 'null',
    '[attr.globalPortal]': 'null',
    '[attr.inputPosition]': 'null',
    '[attr.inputProps]': 'null',
    '[attr.loading]': 'null',
    '[attr.loadingPosition]': 'null',
    '[attr.loadingText]': 'null',
    '[attr.menuMaxHeight]': 'null',
    '[attr.mode]': 'null',
    '[attr.id]': 'null',
    '[attr.name]': 'null',
    '[attr.open]': 'null',
    '[attr.options]': 'null',
    '[attr.overflowStrategy]': 'null',
    '[attr.placeholder]': 'null',
    '[attr.readOnly]': 'null',
    '[attr.required]': 'null',
    '[attr.searchDebounceTime]': 'null',
    '[attr.size]': 'null',
    '[attr.stepByStepBulkCreate]': 'null',
    '[attr.trimOnCreate]': 'null',
    '[attr.value]': 'null',
  },
  template: `
    <!--
      Inside mode: delegate list/popper to MznDropdown. 輸入框經
      [mznDropdownHeader] 投影進 <ul class="mzn-dropdown-list"> 的第一個
      <li>,與 options 共享同一張卡片;click-away、followText highlight 由
      MznDropdown 內建邏輯負責,MznAutocomplete 處理鍵盤 nav、搜尋
      debounce、建立新項、tag 渲染等 wrapper 層專屬邏輯。
    -->
    @if (inputPosition() === 'inside') {
      <div
        mznDropdown
        inputPosition="inside"
        [actionText]="createActionDisplayText()"
        [listboxId]="listboxId"
        [emptyText]="emptyText()"
        [followText]="searchText()"
        [keyboardActiveIndex]="activeIndex()"
        [loadingPosition]="loadingPosition()"
        [loadingText]="loadingText()"
        [maxHeight]="menuMaxHeight()"
        [mode]="mode()"
        [open]="isOpen()"
        [options]="dropdownOptions()"
        [showActionShowTopBar]="true"
        [showDropdownActions]="shouldShowCreateAction()"
        [status]="dropdownInlineStatus()"
        [value]="internalValue()"
        (actionCustom)="onCreateActionClick()"
        (close)="handleClose()"
        (leaveBottom)="leaveBottom.emit()"
        (reachBottom)="reachBottom.emit()"
        (select)="onOptionClick($event)"
        (visibilityChange)="onDropdownVisibilityChange($event)"
      >
        <!-- Same DOM as React's Input: container > .mzn-input > field. -->
        <div mznDropdownHeader [class]="insideInputContainerClass">
          <div [class]="insideInputHostClass">
            <div
              mznTextField
              role="presentation"
              [active]="!readOnly() && isOpen()"
              [class]="insideInputFieldClasses()"
              [clearable]="shouldShowClearable()"
              [disabled]="isInsideInputDisabled()"
              [error]="error()"
              [forceShowClearable]="shouldShowClearable()"
              [fullWidth]="true"
              [readonly]="readOnly()"
              [size]="insideInputTextFieldSize()"
              (clear)="onClear($event)"
            >
              <input
                #inputEl
                [attr.aria-activedescendant]="activeOptionId()"
                [attr.aria-controls]="listboxId"
                [attr.aria-disabled]="isInsideInputDisabled()"
                [attr.aria-expanded]="isOpen()"
                [attr.aria-owns]="listboxId"
                [attr.aria-readonly]="readOnly() || null"
                aria-multiline="false"
                role="combobox"
                type="text"
                [attr.id]="resolvedInputId()"
                [attr.name]="resolvedInputName()"
                [placeholder]="placeholder()"
                [disabled]="isInsideInputDisabled()"
                [readOnly]="readOnly()"
                [value]="displayValue()"
                (compositionstart)="onInputCompositionStart()"
                (input)="onSearchInput($event)"
                (keydown)="onInputKeydown($event)"
                (paste)="onPaste($event)"
              />
            </div>
          </div>
        </div>
      </div>
    } @else {
      <!--
        Outside mode: MznDropdown wraps the trigger, as React's Dropdown does,
        and positions the list against it through [anchor].
      -->
      <div
        mznDropdown
        inputPosition="outside"
        placement="bottom-start"
        [actionText]="createActionDisplayText()"
        [anchor]="triggerElRef()!"
        [listboxId]="listboxId"
        [emptyText]="emptyText()"
        [followText]="searchText()"
        [keyboardActiveIndex]="activeIndex()"
        [globalPortal]="globalPortal()"
        [loadingPosition]="loadingPosition()"
        [loadingText]="loadingText()"
        [maxHeight]="menuMaxHeight()"
        [mode]="mode()"
        [open]="isOpen()"
        [options]="dropdownOptions()"
        [sameWidth]="true"
        [showActionShowTopBar]="true"
        [showDropdownActions]="shouldShowCreateAction()"
        [status]="dropdownInlineStatus()"
        [value]="internalValue()"
        [zIndex]="dropdownZIndex() ?? undefined"
        (actionCustom)="onCreateActionClick()"
        (close)="handleClose()"
        (leaveBottom)="leaveBottom.emit()"
        (reachBottom)="reachBottom.emit()"
        (select)="onOptionClick($event)"
        (visibilityChange)="onDropdownVisibilityChange($event)"
      >
        <div
          #triggerEl
          role="presentation"
          [class]="triggerClasses()"
          (click)="onTriggerClick()"
        >
          @if (hasPrefix()) {
            <div [class]="prefixClass">
              <ng-content select="[mznAutocompletePrefix]" />
            </div>
          }
          <!--
            As React's SelectTrigger: this input is always rendered. Once tags
            are shown, core hides it behind them and the search input after
            the tags takes over.
          -->
          <input
            #inputEl
            [attr.aria-activedescendant]="activeOptionId()"
            [attr.aria-controls]="listboxId"
            [attr.aria-expanded]="isOpen()"
            [attr.aria-owns]="listboxId"
            aria-autocomplete="list"
            aria-haspopup="listbox"
            role="combobox"
            type="text"
            [class]="triggerInputClass"
            [attr.id]="hasTags() ? null : resolvedInputId()"
            [placeholder]="inputPlaceholder()"
            [disabled]="disabled()"
            [readOnly]="readOnly()"
            [attr.name]="hasTags() ? null : resolvedInputName()"
            [required]="required()"
            [value]="hasTags() ? '' : displayValue()"
            (blur)="onInputBlur()"
            (compositionstart)="onInputCompositionStart()"
            (input)="onSearchInput($event)"
            (focus)="onInputFocus()"
            (keydown)="onInputKeydown($event)"
            (paste)="onPaste($event)"
          />
          @if (hasTags()) {
            <div [class]="tagsInputWrapperClasses()">
              @if (overflowStrategy() === 'counter') {
                <!-- Counter mode: tags container + fake measurement tags -->
                <div
                  #counterTagsContainer
                  [class]="counterTagsContainerClasses"
                  style="min-width: 0; position: relative; overflow: hidden;"
                >
                  @for (item of visibleTagValues(); track item.id) {
                    @if (readOnly()) {
                      <span
                        mznTag
                        type="static"
                        [size]="resolvedSize()"
                        [label]="item.name"
                        [readOnly]="true"
                      ></span>
                    } @else {
                      <span
                        mznTag
                        type="dismissable"
                        [disabled]="disabled()"
                        [label]="item.name"
                        [size]="resolvedSize()"
                        (close)="onTagClose(item); $event.stopPropagation()"
                      ></span>
                    }
                  }
                  @if (counterOverflowCount() > 0) {
                    <button
                      mznTag
                      type="overflow-counter"
                      [count]="counterOverflowCount()"
                      [disabled]="disabled()"
                      [size]="resolvedSize()"
                    ></button>
                  }
                  <!-- Fake tags for measurement (hidden, uses triggerTags WITHOUT --ellipsis so tags don't shrink) -->
                  <div
                    [class]="fakeTagsContainerClass"
                    aria-hidden="true"
                    style="position: absolute; pointer-events: none; visibility: hidden; opacity: 0; inset: 0;"
                  >
                    @for (item of selectedTagValues(); track item.id) {
                      <span class="mzn-select-trigger__fake-tag">
                        <span
                          mznTag
                          type="dismissable"
                          [disabled]="true"
                          [size]="resolvedSize()"
                          [label]="item.name"
                        ></span>
                      </span>
                    }
                    <span class="mzn-select-trigger__fake-ellipsis">
                      <button
                        mznTag
                        type="overflow-counter"
                        [count]="99"
                        [size]="resolvedSize()"
                      ></button>
                    </span>
                  </div>
                </div>
              } @else {
                <!-- Wrap mode: inline tags in flex-wrap flow -->
                @for (item of selectedTagValues(); track item.id) {
                  <span>
                    @if (readOnly()) {
                      <span
                        mznTag
                        type="static"
                        [size]="resolvedSize()"
                        [label]="item.name"
                        [readOnly]="true"
                      ></span>
                    } @else {
                      <span
                        mznTag
                        type="dismissable"
                        [disabled]="disabled()"
                        [label]="item.name"
                        [size]="resolvedSize()"
                        (close)="onTagClose(item); $event.stopPropagation()"
                      ></span>
                    }
                  </span>
                }
              }
              <!-- Search input: always the last flex child inside wrapper -->
              <div [class]="tagsInputClass">
                <input
                  #inputEl
                  [attr.aria-activedescendant]="activeOptionId()"
                  [attr.aria-controls]="listboxId"
                  [attr.aria-disabled]="disabled()"
                  [attr.aria-readonly]="readOnly() || null"
                  [attr.aria-required]="required()"
                  [attr.aria-expanded]="isOpen()"
                  [attr.aria-owns]="listboxId"
                  aria-autocomplete="list"
                  aria-haspopup="listbox"
                  role="combobox"
                  type="search"
                  [attr.id]="resolvedInputId()"
                  [disabled]="disabled()"
                  [attr.name]="resolvedInputName()"
                  [readOnly]="readOnly()"
                  [required]="required()"
                  [value]="searchText()"
                  (input)="onSearchInput($event)"
                  (focus)="onInputFocus()"
                  (keydown)="onInputKeydown($event)"
                  (paste)="onPaste($event)"
                />
              </div>
            </div>
          }
          @if (shouldShowClearable()) {
            <button
              mznClearActions
              type="clearable"
              [class]="clearIconClass"
              tabindex="-1"
              (mousedown)="$event.preventDefault()"
              (clicked)="onClear($event); $event.stopPropagation()"
            ></button>
          }
          <div [class]="suffixClass">
            <!-- Clickable as React's SelectTrigger chevron (pointer cursor). -->
            <i
              mznIcon
              [class]="suffixIconClasses()"
              [clickable]="true"
              [icon]="chevronDownIcon"
            ></i>
          </div>
        </div>
      </div>
    }
  `,
})
export class MznAutocomplete implements ControlValueAccessor {
  private readonly cdr = inject(ChangeDetectorRef);

  protected readonly triggerElRef =
    viewChild<ElementRef<HTMLElement>>('triggerEl');
  private readonly inputElRefs =
    viewChildren<ElementRef<HTMLInputElement>>('inputEl');
  /** The input in use: the one after the tags when there are tags. */
  private readonly inputElRef = computed(
    (): ElementRef<HTMLInputElement> | undefined => this.inputElRefs().at(-1),
  );
  private readonly counterTagsContainerRef = viewChild<ElementRef<HTMLElement>>(
    'counterTagsContainer',
  );

  private debounceTimer: ReturnType<typeof setTimeout> | null = null;

  // ── Prefix content projection (A2) ──
  private readonly prefixRef = contentChild(MznAutocompletePrefix);

  // ── Creation Tracker (A8) ──
  private readonly creationTracker = new AutocompleteCreationTracker();

  // ── Counter overflow state ──
  private readonly counterVisibleCount = signal<number>(Infinity);

  // ── Async data state (A5) ──
  private readonly internalLoading = signal(false);
  private requestSeq = 0;

  // ── Bulk create state (A9) ──
  protected readonly insertText = signal('');

  // ────────────────────────────────────────────
  //  Inputs
  // ────────────────────────────────────────────

  /**
   * 是否處於 active 狀態。
   * @default false
   */
  readonly active = input(false);

  /**
   * 是否啟用動態新增選項。需搭配 `onInsert` 或 `inserted` 使用。
   * @default false
   */
  readonly addable = input(false);

  /**
   * 非同步資料模式。啟用時，搜尋觸發後自動追蹤 loading 狀態，
   * 直到 `options` 變更時自動結束 loading。
   * @default false
   */
  readonly asyncData = input(false);

  /**
   * 選項比對是否區分大小寫。
   * `false`(預設)時輸入 `colorado` 可比對到選項 `Colorado`;此規則
   * 同時套用於選項過濾與 `addable` 模式的重複檢查,確保清單中已顯示的
   * 選項不會被重複提供建立動作。
   * @default false
   */
  readonly caseSensitive = input(false);

  /**
   * 是否可清除已選值。
   * @default false
   */
  readonly clearable = input(false);

  /**
   * 失焦後是否清除搜尋文字。
   * `false` 時保留使用者輸入的文字。
   * @default true
   */
  readonly clearSearchText = input(true);

  /**
   * 建立動作按鈕的自訂文字函式。
   * 優先於 `createActionTextTemplate`。
   */
  readonly createActionText = input<(text: string) => string>();

  /**
   * 建立動作按鈕的文字模板，以 `{text}` 作為替換佔位符。
   * @default '建立 "{text}"'
   */
  readonly createActionTextTemplate = input('建立 "{text}"');

  /**
   * 批次新增的分隔符號。
   * @default [',', '+', '\\n']
   */
  readonly createSeparators = input<ReadonlyArray<string>>([',', '+', '\n']);

  /**
   * Uncontrolled initial selection (option ids or option objects), used while
   * `value` is unset. A value written by Angular Forms replaces it.
   * Mirrors React `defaultValue`.
   */
  readonly defaultValue = input<AutocompleteValue | undefined>(undefined);

  /** 是否禁用。 */
  readonly disabled = input(false);

  /**
   * 停用內建的 substring 過濾，改由消費者透過 `searchChange` 自行更新 `options`。
   * @default false
   */
  readonly disabledOptionsFilter = input(false);

  /** 下拉選單的 z-index。 */
  readonly dropdownZIndex = input<number>();

  /**
   * 無符合選項時顯示的文字。
   * @default '沒有符合的項目'
   */
  readonly emptyText = input('沒有符合的項目');

  /**
   * 是否為錯誤狀態。
   * @default false
   */
  readonly error = input(false);

  /**
   * Whether the outside-mode dropdown renders through a global portal.
   * Mirrors React `globalPortal`.
   * @default true
   */
  readonly globalPortal = input(true);

  /**
   * 搜尋輸入框的位置。
   * - `'outside'`：輸入框在 trigger 區域（預設）。
   * - `'inside'`：輸入框在下拉面板內部。
   * @default 'outside'
   */
  readonly inputPosition = input<'outside' | 'inside'>('outside');

  /**
   * Extra attributes for the native search `<input>` (e.g. `aria-*`,
   * `data-*`, `autocomplete`). `id` / `name` are used when the `id` / `name`
   * inputs are unset. `false` / `null` removes an attribute; attributes the
   * component manages itself are ignored. Mirrors React `inputProps`; event
   * handlers are not supported, use Angular event bindings instead.
   */
  readonly inputProps = input<AutocompleteInputProps | undefined>(undefined);

  /**
   * 是否顯示載入中狀態。
   * @default false
   */
  readonly loading = input(false);

  /**
   * 載入中狀態的顯示位置。
   * - `'full'` — 全畫面 loading，取代整個選項列表。
   * - `'bottom'` — 選項列表保持顯示，底部加載 loading 指示器。
   * @default 'bottom'
   */
  readonly loadingPosition = input<'full' | 'bottom'>('bottom');

  /**
   * 載入中狀態文字。
   * @default '載入中...'
   */
  readonly loadingText = input('載入中...');

  /** 下拉選單的最大高度（px）。 */
  readonly menuMaxHeight = input<number>();

  /**
   * 選取模式。
   * @default 'single'
   */
  readonly mode = input<AutoCompleteMode>('single');

  /**
   * input 元素的 id 屬性，供表單與 label 關聯使用。
   * 等效 React 版 `id` prop。
   */
  readonly id = input<string>();

  /** input 的 name 屬性，供表單使用。 */
  readonly name = input<string>();

  /**
   * 新增選項的同步回呼（callback input）。
   * 回傳值為更新後的 options 陣列，元件會立即使用。
   * 優先於 `inserted` output。
   */
  readonly onInsert =
    input<
      (
        text: string,
        currentOptions: ReadonlyArray<DropdownOption>,
      ) => ReadonlyArray<DropdownOption>
    >();

  /**
   * 關閉下拉時清理未選中的動態新增選項。
   * 回呼收到的是清理後的 options 陣列。
   */
  readonly onRemoveCreated =
    input<(cleanedOptions: ReadonlyArray<DropdownOption>) => void>();

  /** 是否受控模式下的開啟狀態。 */
  readonly open = input<boolean>();

  /** 選項列表。 */
  readonly options = input<ReadonlyArray<DropdownOption>>([]);

  /**
   * 多選模式的溢出策略。
   * - `'wrap'`：換行顯示所有標籤。
   * - `'counter'`：固定單行，超出以 +N 計數器顯示。
   * @default 'wrap'
   */
  readonly overflowStrategy = input<'counter' | 'wrap'>('wrap');

  /** 佔位文字。 */
  readonly placeholder = input('');

  /** 是否唯讀。 */
  readonly readOnly = input(false);

  /**
   * 是否必填。
   * @default false
   */
  readonly required = input(false);

  /**
   * 搜尋防抖時間（毫秒）。
   * @default 0
   */
  readonly searchDebounceTime = input(0);

  /**
   * 欄位尺寸。
   * @default 'main'
   */
  readonly size = input<AutoCompleteInputSize>();

  private readonly sizeFromParent = injectResolvedSize(() => this.size());

  protected readonly resolvedSize = computed(
    (): AutoCompleteInputSize => this.sizeFromParent() ?? 'main',
  );

  /**
   * 逐步批次新增模式。啟用時，貼上多筆項目後一次只建立第一筆。
   * @default false
   */
  readonly stepByStepBulkCreate = input(false);

  /**
   * 建立項目時是否自動去除前後空白。
   * @default true
   */
  readonly trimOnCreate = input(true);

  /**
   * Controlled selection (option ids or option objects). When set it always
   * wins over the internal / Angular Forms value; pair it with
   * `(valueChange)` / `(selectionChange)` to update it. Unset keeps the
   * previous behaviour. Mirrors React `value`.
   * @default undefined
   */
  readonly value = input<AutocompleteValue | undefined>(undefined);

  // ────────────────────────────────────────────
  //  Outputs
  // ────────────────────────────────────────────

  /** 搜尋文字變更事件（經 debounce）。 */
  readonly searchChange = output<string>();

  /** 搜尋文字原始變更事件（每次 input 立即觸發，無 debounce）。 */
  readonly searchTextChange = output<string>();

  /** 選取變更事件（單選或多選的每次 toggle 都會觸發）。 */
  readonly selectionChange = output<DropdownOption>();

  /** 多選模式下值陣列變更事件。 */
  readonly valueChange = output<ReadonlyArray<string>>();

  /**
   * Emitted with the click event when the clear button is clicked.
   * Mirrors React `onClear`.
   */
  readonly clear = output<MouseEvent>();

  /**
   * 清除事件。
   * @deprecated Use `(clear)` instead.
   */
  readonly cleared = output<void>();

  /** 下拉選單可見性變更事件。 */
  readonly visibilityChange = output<boolean>();

  /** 滾動到底事件。 */
  readonly reachBottom = output<void>();

  /** 離開底部事件。 */
  readonly leaveBottom = output<void>();

  /**
   * Emitted with the typed text and the options before insertion each time a
   * new item is created through `onInsert`. Mirrors React `onInsert` as a
   * notification (an output cannot return the updated options, so the
   * `onInsert` callback input stays the way to supply them).
   */
  readonly insert = output<{
    text: string;
    currentOptions: ReadonlyArray<DropdownOption>;
  }>();

  /**
   * 新增選項事件（output 風格）。
   * @deprecated Use `(insert)` instead.
   */
  readonly inserted = output<{
    text: string;
    currentOptions: ReadonlyArray<DropdownOption>;
  }>();

  /** 清理動態新增選項事件（output 風格）。 */
  readonly removeCreated = output<ReadonlyArray<DropdownOption>>();

  // ────────────────────────────────────────────
  //  Protected constants
  // ────────────────────────────────────────────

  protected readonly chevronDownIcon = ChevronDownIcon;

  // ────────────────────────────────────────────
  //  Internal signals
  // ────────────────────────────────────────────

  protected readonly isOpenInternal = signal(false);

  /**
   * Id of the outside dropdown's listbox. The input is the combobox and
   * points at it through `aria-controls` / `aria-owns`, as React's
   * AutoComplete does with its menu id.
   */
  protected readonly listboxId = `mzn-autocomplete-listbox-${++autocompleteListboxSeq}`;
  protected readonly searchText = signal('');
  /**
   * Uncontrolled value store (ids). Seeded from `defaultValue`; written by
   * user interaction and Angular Forms.
   */
  private readonly valueStore = linkedSignal(
    (): ReadonlyArray<string> => toValueIds(this.defaultValue()),
  );

  /** Effective value (ids): the `value` input when set, else the store. */
  protected readonly internalValue = computed((): ReadonlyArray<string> => {
    const controlled = this.value();

    return controlled !== undefined
      ? toValueIds(controlled)
      : this.valueStore();
  });

  /** Input id: `id` wins over `inputProps.id`, as in React. */
  protected readonly resolvedInputId = computed((): string | null => {
    const fromProps = this.inputProps()?.['id'];

    return (
      this.id() ??
      (fromProps != null && fromProps !== false ? String(fromProps) : null)
    );
  });

  /** Input name: `name` wins over `inputProps.name`, as in React. */
  protected readonly resolvedInputName = computed((): string | null => {
    const fromProps = this.inputProps()?.['name'];

    return (
      this.name() ??
      (fromProps != null && fromProps !== false ? String(fromProps) : null)
    );
  });
  /**
   * Single mode only: whether the input shows the search text (user is
   * searching) or the committed selection. Mirrors React's `isSearching`, so
   * the selected option's name never leaks into `searchText` (#489).
   */
  protected readonly isSearching = signal(false);

  // ────────────────────────────────────────────
  //  Computed
  // ────────────────────────────────────────────

  protected readonly isOpen = computed((): boolean => {
    const open = this.open();

    return open !== undefined ? open : this.isOpenInternal();
  });

  /** asyncData 啟用時合併 internal + external loading。 */
  protected readonly isEffectiveLoading = computed((): boolean =>
    this.asyncData()
      ? this.internalLoading() || this.loading()
      : this.loading(),
  );

  /**
   * 傳給 `<div mznDropdown [status]>` 的非同步狀態:
   * - `loading` — 載入中。
   * - `empty` — 無選項且非載入中。
   * - `undefined` — 正常渲染選項。
   * MznDropdownItem 內部會根據 `loadingPosition` 自行決定全畫面或底部
   * 載入指示,wrapper 不需重算 full/bottom 旗標。
   */
  protected readonly dropdownInlineStatus = computed(
    (): 'loading' | 'empty' | undefined => {
      if (this.isEffectiveLoading()) return 'loading';

      return this.dropdownOptions().length === 0 ? 'empty' : undefined;
    },
  );

  /**
   * The option highlighted with the arrow keys, and the one Enter picks. The
   * pointer never moves it.
   */
  protected readonly activeIndex = signal<number | null>(null);

  protected readonly activeOptionId = computed((): string | null => {
    const index = this.activeIndex();

    return index !== null && this.dropdownOptions()[index]
      ? `${this.listboxId}-option-${index}`
      : null;
  });

  private readonly selectedIds = computed(
    (): ReadonlySet<string> => new Set(this.internalValue()),
  );

  protected readonly hasValue = computed(
    (): boolean => this.internalValue().length > 0,
  );

  /** Multiple mode with a selection: the trigger shows tags. */
  protected readonly hasTags = computed(
    (): boolean => this.mode() === 'multiple' && this.hasValue(),
  );

  protected readonly hasPrefix = computed(
    (): boolean => this.prefixRef() !== undefined,
  );

  protected readonly selectedTagValues = computed(
    (): ReadonlyArray<SelectTriggerTagValue> => {
      const ids = this.internalValue();
      const opts = this.options();

      return ids.map((id) => ({
        id,
        name: opts.find((o) => o.id === id)?.name ?? id,
      }));
    },
  );

  /** Single mode: name of the selected option, or `''` when none. */
  private readonly selectedName = computed((): string => {
    if (this.mode() !== 'single') return '';

    const id = this.internalValue()[0];

    return id ? (this.options().find((o) => o.id === id)?.name ?? '') : '';
  });

  /**
   * Text bound to the search input: the search text while searching (and
   * always in multiple mode), otherwise the selected option's name.
   */
  protected readonly displayValue = computed((): string =>
    this.mode() === 'single' && !this.isSearching() && this.hasValue()
      ? this.selectedName()
      : this.searchText(),
  );

  protected readonly inputPlaceholder = computed((): string => {
    // Single mode while searching with a value: show the selected name as placeholder
    if (this.mode() === 'single' && this.isSearching() && this.hasValue()) {
      return this.selectedName() || this.placeholder();
    }

    return this.placeholder();
  });

  protected readonly filteredOptions = computed(
    (): ReadonlyArray<DropdownOption> => {
      const caseSensitive = this.caseSensitive();
      const search = normalizeOptionName(this.searchText(), caseSensitive);

      if (this.disabledOptionsFilter() || !search) return this.options();

      return this.options().filter((o) =>
        normalizeOptionName(o.name, caseSensitive).includes(search),
      );
    },
  );

  /**
   * 根據 mode + inputPosition 決定每個選項的 `checkSite`,對齊 React
   * `AutoComplete.tsx:934-943`:
   * - `multiple` + `outside` → `'prefix'`(Checkbox 顯示於選項左側)
   * - `multiple` + `inside`  → `'suffix'`(check icon 於右側,視覺上更輕)
   * - `single`(任一 inputPosition) → `'suffix'`
   *
   * 沒有此轉換時,MznDropdownItem 會依 `option.checkSite ?? 'suffix'` 預設
   * 全部落到 suffix,導致 outside multi-select 缺少左側 Checkbox。
   */
  private readonly resolvedCheckSite = computed((): 'prefix' | 'suffix' =>
    this.mode() === 'multiple' && this.inputPosition() !== 'inside'
      ? 'prefix'
      : 'suffix',
  );

  /**
   * 在 filteredOptions 基礎上:
   * - 將 `checkSite` 覆寫為 mode+inputPosition 計算出的結果。
   * - 建立項 bubble to top 並加上 `shortcutText = 'New'`(對齊 React
   *   `AutoComplete.tsx:947`)。
   */
  protected readonly dropdownOptions = computed(
    (): ReadonlyArray<DropdownOption> => {
      const filtered = this.filteredOptions();
      const checkSite = this.resolvedCheckSite();
      const created: DropdownOption[] = [];
      const rest: DropdownOption[] = [];

      for (const opt of filtered) {
        const mapped: DropdownOption = { ...opt, checkSite };

        if (this.creationTracker.hasCreated(opt.id)) {
          mapped.shortcutText = mapped.shortcutText ?? 'New';
          created.push(mapped);
        } else {
          rest.push(mapped);
        }
      }

      return created.length ? [...created, ...rest] : rest;
    },
  );

  /** Counter 模式的可見 tag 值。 */
  protected readonly visibleTagValues = computed(
    (): ReadonlyArray<SelectTriggerTagValue> => {
      const count = this.counterVisibleCount();
      const vals = this.selectedTagValues();

      if (count === Infinity || count >= vals.length) return vals;

      return vals.slice(0, count);
    },
  );

  /** Counter 模式溢出的數量。 */
  protected readonly counterOverflowCount = computed((): number => {
    const count = this.counterVisibleCount();
    const total = this.selectedTagValues().length;

    if (count === Infinity || count >= total) return 0;

    return total - count;
  });

  /**
   * 是否加上 clearable class（控制佈局：min-width 覆蓋為 0）。
   * 對齊 React：SelectTrigger 永遠接收 `clearable={true}`，因此
   * `--clearable` class 只在 `clearable()` 為 true 時才加上。
   * 若 `clearable` 為 false 卻強制加上 `--clearable`，hover 時
   * suffix 消失但 clear-icon 不渲染，造成視覺寬度縮小。
   */
  protected readonly shouldForceClearable = computed((): boolean => {
    if (!this.clearable()) return false;

    if (this.mode() === 'multiple') {
      return this.hasValue() || !!this.searchText().trim();
    }

    return (
      this.hasValue() || (!this.clearSearchText() && !!this.searchText().trim())
    );
  });

  /** clearable icon 是否顯示。 */
  protected readonly shouldShowClearable = computed((): boolean => {
    if (!this.clearable() || this.readOnly()) return false;

    if (this.mode() === 'multiple') {
      return this.hasValue() || !!this.searchText().trim();
    }

    // single
    return (
      this.hasValue() || (!this.clearSearchText() && !!this.searchText().trim())
    );
  });

  /** 是否應顯示建立動作按鈕。 */
  protected readonly shouldShowCreateAction = computed((): boolean => {
    if (!this.addable()) return false;
    if (!this.onInsert()) return false;

    const text = this.getCreateActionTargetText();

    if (!text) return false;

    // 檢查是否已存在同名選項
    const caseSensitive = this.caseSensitive();

    return !this.filteredOptions().some((o) =>
      isSameOptionName(o.name, text, caseSensitive),
    );
  });

  /** 建立動作按鈕的顯示文字。 */
  protected readonly createActionDisplayText = computed((): string => {
    const text = this.getCreateActionTargetText();

    if (!text) return '';

    const customFn = this.createActionText();

    if (customFn) return customFn(text);

    return this.createActionTextTemplate().replace('{text}', text);
  });

  // ────────────────────────────────────────────
  //  CSS classes
  // ────────────────────────────────────────────

  protected readonly hostClasses = computed((): string =>
    clsx(autocompleteClasses.host, autocompleteClasses.hostMode(this.mode()), {
      [autocompleteClasses.hostInsideClosed]:
        this.inputPosition() === 'inside' && !this.isOpen(),
    }),
  );

  /**
   * Mirrors React TextField's `(prefix && suffix) || clearable` slim-gap rule.
   * The suffix chevron is always rendered (AutoComplete never hides it), so a
   * prefix alone is enough; `clearable` maps to React SelectTrigger's
   * `shouldEnableClearable`, which is what `shouldShowClearable()` computes.
   */
  private readonly shouldUseSlimGap = computed(
    (): boolean => this.hasPrefix() || this.shouldShowClearable(),
  );

  protected readonly triggerClasses = computed((): string =>
    clsx(
      textFieldClasses.host,
      {
        [textFieldClasses.slimGap]: this.shouldUseSlimGap(),
        [textFieldClasses.main]: this.resolvedSize() === 'main',
        [textFieldClasses.sub]: this.resolvedSize() === 'sub',
        [textFieldClasses.active]: this.isOpen(),
        [textFieldClasses.error]: this.error(),
        [textFieldClasses.disabled]: this.disabled(),
        [textFieldClasses.readonly]: this.readOnly(),
        [textFieldClasses.fullWidth]: true,
        [textFieldClasses.clearable]: this.shouldForceClearable(),
      },
      classes.trigger,
      classes.triggerMode(this.mode()),
      classes.triggerSelected(this.hasValue() ? true : null),
      {
        [classes.triggerDisabled]: this.disabled(),
        [classes.triggerReadOnly]: this.readOnly(),
      },
    ),
  );

  protected readonly tagsInputWrapperClasses = computed((): string =>
    clsx(
      classes.triggerTagsInputWrapper,
      this.overflowStrategy() === 'wrap'
        ? classes.triggerTagsInputWrapperWrap
        : classes.triggerTagsInputWrapperEllipsis,
    ),
  );

  protected readonly suffixIconClasses = computed((): string =>
    clsx(classes.triggerSuffixActionIcon, {
      [classes.triggerSuffixActionIconActive]: this.isOpen(),
    }),
  );

  protected readonly triggerInputClass = classes.triggerInput;
  protected readonly clearIconClass = textFieldClasses.clearIcon;
  protected readonly suffixClass = textFieldClasses.suffix;
  protected readonly prefixClass = textFieldClasses.prefix;
  protected readonly tagsInputClass = classes.triggerTagsInput;
  protected readonly counterTagsContainerClasses = clsx(
    classes.triggerTags,
    classes.triggerTagsEllipsis,
  );
  protected readonly fakeTagsContainerClass = classes.triggerTags;

  protected readonly insideInputTextFieldSize = computed((): 'main' | 'sub' =>
    this.resolvedSize() === 'sub' ? 'sub' : 'main',
  );

  protected readonly insideInputContainerClass = inputClasses.container;
  protected readonly insideInputHostClass = inputClasses.host;
  protected readonly insideInputFieldClasses = computed((): string =>
    clsx(
      inputClasses.field,
      inputClasses.size(this.insideInputTextFieldSize()),
    ),
  );

  /** An async search keeps the input usable while it loads, as in React. */
  protected readonly isInsideInputDisabled = computed(
    (): boolean => this.disabled() || (!this.asyncData() && this.loading()),
  );

  // ────────────────────────────────────────────
  //  CVA
  // ────────────────────────────────────────────

  private onChange: (value: ReadonlyArray<string> | string) => void = () => {};
  private onTouched: () => void = () => {};

  writeValue(value: ReadonlyArray<string> | string | null): void {
    if (value === null || value === undefined) {
      this.valueStore.set([]);
    } else if (typeof value === 'string') {
      this.valueStore.set(value ? [value] : []);
    } else {
      this.valueStore.set(value);
    }
  }

  registerOnChange(fn: (value: ReadonlyArray<string> | string) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  // ────────────────────────────────────────────
  //  Public API (A6)
  // ────────────────────────────────────────────

  /** 程式化重置搜尋文字與選取值。 */
  resetSearchText(): void {
    this.searchText.set('');
    this.insertText.set('');
    this.valueStore.set([]);
    this.onChange(this.mode() === 'single' ? '' : []);
  }

  /** 程式化設定搜尋文字。 */
  setSearchTextValue(text: string): void {
    this.searchText.set(text);

    const inputEl = this.inputElRef()?.nativeElement;

    if (inputEl) {
      inputEl.value = text;
    }
  }

  // ────────────────────────────────────────────
  //  Constructor & Effects
  // ────────────────────────────────────────────

  private readonly injector = inject(Injector);
  private readonly renderer = inject(Renderer2);

  /** Set while the focus moves between the trigger's own inputs. */
  private isMovingFocus = false;

  constructor() {
    // Apply `inputProps` to the rendered native inputs, removing dropped keys.
    const applied = new WeakMap<HTMLInputElement, ReadonlyArray<string>>();

    effect(() => {
      const props = this.inputProps() ?? {};

      for (const { nativeElement: el } of this.inputElRefs()) {
        for (const key of applied.get(el) ?? []) {
          if (!(key in props)) this.renderer.removeAttribute(el, key);
        }

        const keys: string[] = [];

        for (const [key, value] of Object.entries(props)) {
          if (MANAGED_INPUT_ATTRS.has(key)) continue;

          if (value === false || value == null) {
            this.renderer.removeAttribute(el, key);
          } else {
            this.renderer.setAttribute(
              el,
              key,
              value === true ? '' : String(value),
            );
            keys.push(key);
          }
        }

        applied.set(el, keys);
      }
    });

    // The first tag hides the focused input and the last one removes it. This
    // runs before the template updates, so the focus can follow to the other.
    effect(() => {
      this.hasTags();

      const inputs = untracked(this.inputElRefs);

      if (!inputs.some((ref) => ref.nativeElement === document.activeElement))
        return;

      afterNextRender(
        () => {
          const next = this.inputElRef()?.nativeElement;

          if (!next || next === document.activeElement) return;

          this.isMovingFocus = true;
          next.focus();
          this.isMovingFocus = false;
        },
        { injector: this.injector },
      );
    });

    // A closed list has no highlighted option.
    effect(() => {
      if (!this.isOpen()) this.activeIndex.set(null);
    });

    // Keep the highlight within the options.
    effect(() => {
      const count = this.dropdownOptions().length;

      this.activeIndex.update((index) =>
        index === null || count === 0 ? null : Math.min(index, count - 1),
      );
    });

    effect(() => {
      const id = this.activeOptionId();

      if (!this.isOpen() || !id) return;

      afterNextRender(
        {
          read: () =>
            document.getElementById(id)?.scrollIntoView?.({ block: 'nearest' }),
        },
        { injector: this.injector },
      );
    });

    // Click-away is owned by the nested MznDropdown — its listener already
    // whitelists the trigger anchor + its own host + the portal'd popper
    // element, then emits `closed` which MznAutocomplete translates to
    // `handleClose()` below. Duplicating the listener here would either
    // (a) fire twice on the same click or (b) fire incorrectly when the
    // popper is portal'd to body because MznAutocomplete's host does not
    // contain the portal target. Removed in the Dropdown delegation
    // refactor (2026-04).

    // AsyncData: reset internalLoading when options change (search complete)
    effect(() => {
      this.options(); // track dependency

      if (this.asyncData() && this.internalLoading()) {
        this.internalLoading.set(false);
      }
    });

    // The wrapper's width decides how many tags fit; it only exists with tags.
    effect((onCleanup) => {
      const wrapperEl =
        this.counterTagsContainerRef()?.nativeElement.parentElement;

      if (!wrapperEl) return;

      const observer = new ResizeObserver(() => {
        this.recalculateCounterOverflow();
      });

      observer.observe(wrapperEl);
      onCleanup(() => observer.disconnect());
    });

    // Re-measure counter overflow when selected values change
    effect(() => {
      this.selectedTagValues(); // track dependency

      if (this.overflowStrategy() === 'counter' && this.mode() === 'multiple') {
        // Schedule measurement after DOM update
        setTimeout(() => this.recalculateCounterOverflow(), 0);
      }
    });
  }

  private recalculateCounterOverflow(): void {
    const containerEl = this.counterTagsContainerRef()?.nativeElement;

    if (!containerEl) return;

    const fakeTagsWrapper = containerEl.querySelector<HTMLElement>(
      '[aria-hidden="true"]',
    );

    if (!fakeTagsWrapper) return;

    const fakeTagSpans = Array.from(
      fakeTagsWrapper.querySelectorAll<HTMLElement>(
        '.mzn-select-trigger__fake-tag',
      ),
    );
    const fakeEllipsis = fakeTagsWrapper.querySelector<HTMLElement>(
      '.mzn-select-trigger__fake-ellipsis',
    );

    if (fakeTagSpans.length === 0) return;

    // 從 wrapper 寬度減去 input 的 min-width 計算可用空間（避免雞生蛋問題）
    const wrapperEl = containerEl.parentElement;
    const wrapperWidth = wrapperEl
      ? wrapperEl.clientWidth
      : containerEl.clientWidth;
    const inputEl = wrapperEl?.querySelector<HTMLElement>(
      '.mzn-select-trigger__tags-input',
    );
    const inputMinWidthStr = inputEl ? getComputedStyle(inputEl).minWidth : '0';
    const inputMinWidth = inputMinWidthStr.endsWith('%')
      ? (wrapperWidth * parseFloat(inputMinWidthStr)) / 100
      : parseFloat(inputMinWidthStr) || 0;
    const containerWidth = wrapperWidth - inputMinWidth;
    const ellipsisWidth = fakeEllipsis
      ? fakeEllipsis.getBoundingClientRect().width + 4
      : 56;
    const gap = 4;

    let usedWidth = 0;
    let visibleCount = 0;

    for (let i = 0; i < fakeTagSpans.length; i++) {
      const tagWidth = fakeTagSpans[i].getBoundingClientRect().width + gap;
      const remainingTags = fakeTagSpans.length - visibleCount - 1;
      const neededWidth =
        remainingTags > 0
          ? usedWidth + tagWidth + ellipsisWidth + gap
          : usedWidth + tagWidth;

      if (neededWidth <= containerWidth) {
        usedWidth += tagWidth;
        visibleCount++;
      } else {
        break;
      }
    }

    const newCount = visibleCount > 0 ? visibleCount : 1;

    if (newCount !== this.counterVisibleCount()) {
      this.counterVisibleCount.set(newCount);
      this.cdr.markForCheck();
    }
  }

  // ────────────────────────────────────────────
  //  Event handlers
  // ────────────────────────────────────────────

  protected onTriggerClick(): void {
    if (this.disabled() || this.readOnly()) return;

    this.enterSearchMode();
    this.isOpenInternal.set(true);
    this.visibilityChange.emit(true);
  }

  protected onInputFocus(): void {
    if (this.isMovingFocus) return;

    this.onTouched();

    if (!this.disabled() && !this.readOnly()) {
      this.enterSearchMode();
      this.isOpenInternal.set(true);
      this.visibilityChange.emit(true);
    }
  }

  /** Leaving the field shows the selected name again, as React does on blur. */
  protected onInputBlur(): void {
    this.isSearching.set(false);
  }

  protected onInputCompositionStart(): void {
    this.enterSearchMode();
  }

  protected onInputKeydown(event: KeyboardEvent): void {
    if (isImeComposing(event) || this.readOnly()) return;

    if (
      event.key.length === 1 &&
      !event.altKey &&
      !event.ctrlKey &&
      !event.metaKey
    ) {
      this.enterSearchMode();
    }

    if (event.key === 'Escape') {
      event.preventDefault();
      // Keeps a surrounding Modal / Drawer, which listens on `document`, open.
      event.stopPropagation();
      this.handleClose();
      (event.target as HTMLElement).blur();

      return;
    }

    if (event.key === 'Enter') {
      if (this.handleEnterKey() || this.selectOnEnter()) {
        event.preventDefault();
        event.stopPropagation();
      }

      return;
    }

    if (this.navigateOptions(event)) return;

    if (this.mode() !== 'multiple') return;

    const val = this.internalValue();

    if (val.length === 0 || this.searchText()) return;

    if (event.key === 'Backspace') {
      event.preventDefault();
      const next = val.slice(0, -1);

      this.valueStore.set(next);
      this.onChange(next);
      this.valueChange.emit(next);
    } else if (event.key === 'Delete') {
      event.preventDefault();
      const next = val.slice(1);

      this.valueStore.set(next);
      this.onChange(next);
      this.valueChange.emit(next);
    }
  }

  protected onSearchInput(event: Event): void {
    if (this.readOnly()) return;

    const val = (event.target as HTMLInputElement).value;

    if (this.mode() === 'single') this.isSearching.set(true);
    this.searchText.set(val);
    this.insertText.set(val);

    // A3: immediate (non-debounced) text change
    this.searchTextChange.emit(val);

    if (!this.isOpen()) {
      this.isOpenInternal.set(true);
      this.visibilityChange.emit(true);
    }

    // A5: mark loading for async data
    if (this.asyncData() && val) {
      this.requestSeq++;
      this.internalLoading.set(true);
    }

    const debounce = this.searchDebounceTime();

    if (debounce > 0) {
      if (this.debounceTimer !== null) {
        clearTimeout(this.debounceTimer);
      }

      this.debounceTimer = setTimeout(() => {
        this.searchChange.emit(val);
        this.debounceTimer = null;
      }, debounce);
    } else {
      this.searchChange.emit(val);
    }
  }

  protected onOptionClick(option: DropdownOption): void {
    if (this.mode() === 'single') {
      this.valueStore.set([option.id]);
      // Reset search text so the option name never leaks into the next
      // search; the input shows the selection until the user searches again.
      this.searchText.set('');
      this.insertText.set('');
      this.isSearching.set(false);
      this.onChange(option.id);
      this.selectionChange.emit(option);
      this.isOpenInternal.set(false);
      this.visibilityChange.emit(false);

      // Mark created items deselected if switching away
      this.clearNewlyCreated([option.id]);
    } else {
      const current = this.internalValue();
      const wasSelected = current.includes(option.id);
      const next = wasSelected
        ? current.filter((id) => id !== option.id)
        : [...current, option.id];

      this.valueStore.set(next);
      this.onChange(next);
      this.valueChange.emit(next);
      this.selectionChange.emit(option);
      this.searchText.set('');
      this.insertText.set('');

      // Track unselected created items
      if (wasSelected && this.creationTracker.hasCreated(option.id)) {
        this.markUnselected([option.id]);
      } else {
        this.clearNewlyCreated([option.id]);
      }
    }
  }

  protected onTagClose(item: SelectTriggerTagValue): void {
    if (this.readOnly()) return;

    const next = this.internalValue().filter((id) => id !== item.id);

    this.valueStore.set(next);
    this.onChange(next);
    this.valueChange.emit(next);

    if (this.creationTracker.hasCreated(item.id)) {
      this.markUnselected([item.id]);
    }
  }

  protected onClear(event: MouseEvent): void {
    if (this.readOnly()) return;

    // Mark all created items as unselected
    const currentValue = this.internalValue();

    for (const id of currentValue) {
      if (this.creationTracker.hasCreated(id)) {
        this.markUnselected([id]);
      }
    }

    this.valueStore.set([]);
    this.searchText.set('');
    this.insertText.set('');
    this.isSearching.set(this.mode() === 'single');
    this.onChange(this.mode() === 'single' ? '' : []);

    this.clear.emit(event);
    this.cleared.emit();
  }

  /** A8: 建立動作按鈕點擊。 */
  protected onCreateActionClick(): void {
    this.handleActionCustom();
  }

  /**
   * Follows the closing of the dropdown and grants its requests to open, which
   * come from the arrow keys. A read-only field never opens.
   */
  protected onDropdownVisibilityChange(open: boolean): void {
    if (open) {
      if (this.isOpen() || this.disabled() || this.readOnly()) return;

      this.isOpenInternal.set(true);
      this.visibilityChange.emit(true);

      return;
    }

    if (this.isOpenInternal()) {
      this.isOpenInternal.set(false);
      this.visibilityChange.emit(false);
    }
  }

  /** A9: 貼上事件。 */
  protected onPaste(event: ClipboardEvent): void {
    if (this.readOnly() || !this.addable() || !this.onInsert()) return;

    const pastedText = event.clipboardData?.getData('text') ?? '';
    const hasSeparator = this.createSeparators().some((sep) =>
      pastedText.includes(sep),
    );

    if (!hasSeparator) return;

    // Multiple mode + separator detected
    if (this.mode() === 'multiple') {
      event.preventDefault();

      if (this.stepByStepBulkCreate()) {
        // Show all items in input, user creates one at a time
        const pending = this.getPendingCreateList(pastedText);
        const joined = pending.join(', ');

        this.searchText.set(joined);
        this.insertText.set(joined);
        this.setNativeInputValue(joined);
      } else {
        // Create all at once
        const texts = this.processBulkCreate(pastedText);

        this.handleBulkCreate(texts);
        this.resetCreationInputs();
      }
    }
  }

  // ────────────────────────────────────────────
  //  Close / blur handling (A4)
  // ────────────────────────────────────────────

  protected handleClose(): void {
    this.isOpenInternal.set(false);
    this.visibilityChange.emit(false);
    // Single mode falls back to showing the selected name via `displayValue`
    this.isSearching.set(false);

    if (this.clearSearchText()) {
      this.searchText.set('');
      this.insertText.set('');
    }

    // 清理未選中的動態新增選項
    this.cleanupUnselectedCreated();
  }

  // ────────────────────────────────────────────
  //  Creation logic (A8-A10)
  // ────────────────────────────────────────────

  private getCreateActionTargetText(): string {
    const insert = this.insertText();

    if (this.stepByStepBulkCreate()) {
      const pending = this.getPendingCreateList(insert);

      return pending[0] ?? '';
    }

    return insert.trim();
  }

  private markCreated(id: string): void {
    this.creationTracker.addNewly(id);
  }

  private clearNewlyCreated(ids: ReadonlyArray<string>): void {
    for (const id of ids) {
      this.creationTracker.removeNewly(id);
    }
  }

  private markUnselected(ids: ReadonlyArray<string>): void {
    for (const id of ids) {
      this.creationTracker.markUnselected(id);
    }
  }

  private filterUnselected(
    options: ReadonlyArray<DropdownOption>,
  ): ReadonlyArray<DropdownOption> {
    return this.creationTracker.filterOutUnselected(options);
  }

  private clearUnselected(): void {
    this.creationTracker.clearUnselected();
  }

  private cleanupUnselectedCreated(): void {
    if (!this.addable()) return;

    const cleaned = this.filterUnselected(this.options());

    if (cleaned.length < this.options().length) {
      this.clearUnselected();

      const removeFn = this.onRemoveCreated();

      if (removeFn) {
        removeFn(cleaned);
      }

      this.removeCreated.emit(cleaned);
    }
  }

  private processBulkCreate(text: string): ReadonlyArray<string> {
    const caseSensitive = this.caseSensitive();
    const parts = getFullParsedList(
      text,
      this.createSeparators(),
      this.trimOnCreate(),
    );
    const currentNames = new Set(
      this.internalValue().map((id) => {
        const opt = this.options().find((o) => o.id === id);

        return normalizeOptionName(opt?.name ?? id, caseSensitive);
      }),
    );

    return parts.filter(
      (p) => !currentNames.has(normalizeOptionName(p, caseSensitive)),
    );
  }

  private getPendingCreateList(text: string): ReadonlyArray<string> {
    const caseSensitive = this.caseSensitive();
    const parts = this.processBulkCreate(text);
    const optionNames = new Set(
      this.options().map((o) => normalizeOptionName(o.name, caseSensitive)),
    );

    return parts.filter(
      (p) => !optionNames.has(normalizeOptionName(p, caseSensitive)),
    );
  }

  private handleBulkCreate(texts: ReadonlyArray<string>): void {
    const insertFn = this.onInsert();

    if (!insertFn) return;

    const caseSensitive = this.caseSensitive();
    let currentOptions = [...this.filterUnselected(this.options())];

    this.clearUnselected();

    const newIds: string[] = [];

    for (const text of texts) {
      const existing = currentOptions.find((o) =>
        isSameOptionName(o.name, text, caseSensitive),
      );

      if (existing) {
        if (!this.selectedIds().has(existing.id)) {
          newIds.push(existing.id);
        }
      } else {
        const result = insertFn(text, currentOptions);

        this.insert.emit({ text, currentOptions });
        this.inserted.emit({ text, currentOptions });

        if (result.length > currentOptions.length) {
          const newOpt = result[result.length - 1];

          this.markCreated(newOpt.id);
          currentOptions = [...result];
          newIds.push(newOpt.id);
        }
      }
    }

    // 選中所有新建/找到的項目
    if (newIds.length > 0) {
      if (this.mode() === 'multiple') {
        const next = [...this.internalValue(), ...newIds];

        this.valueStore.set(next);
        this.onChange(next);
        this.valueChange.emit(next);
      } else if (newIds.length > 0) {
        this.valueStore.set([newIds[0]]);
        this.onChange(newIds[0]);
        this.isOpenInternal.set(false);
        this.visibilityChange.emit(false);
      }

      this.clearNewlyCreated(newIds);
    }
  }

  private handleActionCustom(): void {
    const insert = this.insertText();

    if (this.stepByStepBulkCreate() && this.mode() === 'multiple') {
      const pending = this.getPendingCreateList(insert);

      if (pending.length > 0) {
        this.handleBulkCreate([pending[0]]);

        const remaining = pending.slice(1);

        if (remaining.length > 0) {
          const joined = remaining.join(', ');

          this.searchText.set(joined);
          this.insertText.set(joined);
          this.setNativeInputValue(joined);
        } else {
          this.resetCreationInputs();
        }
      }
    } else {
      const texts = this.processBulkCreate(insert);

      this.handleBulkCreate(texts.length > 0 ? texts : [insert.trim()]);
      this.resetCreationInputs();
    }
  }

  private handleEnterKey(): boolean {
    if (!this.isOpen()) return false;
    if (!this.addable() || !this.searchText()) return false;

    const insert = this.insertText();

    const hasSeparator = this.createSeparators().some((sep) =>
      insert.includes(sep),
    );

    if (
      this.stepByStepBulkCreate() &&
      this.mode() === 'multiple' &&
      (hasSeparator || this.shouldShowCreateAction())
    ) {
      this.handleActionCustom();

      return true;
    }

    if (hasSeparator && this.mode() === 'multiple') {
      const texts = this.processBulkCreate(insert);

      this.handleBulkCreate(texts);
      this.resetCreationInputs();

      return true;
    }

    // Single item creation
    if (this.shouldShowCreateAction()) {
      const texts = this.processBulkCreate(insert);

      this.handleBulkCreate(texts.length > 0 ? texts : [insert.trim()]);
      this.resetCreationInputs();

      return true;
    }

    return false;
  }

  /**
   * Picks the highlighted option, or the first one when none is highlighted.
   * Returns whether Enter was used up.
   */
  private selectOnEnter(): boolean {
    if (!this.isOpen()) return false;

    const index = this.activeIndex();
    const isLoadingOptions = this.asyncData() && this.isEffectiveLoading();
    const hasOutdatedOptions =
      (this.asyncData() || this.disabledOptionsFilter()) &&
      this.debounceTimer !== null;

    // The search the user typed has not returned: the options are old ones.
    if (isLoadingOptions || (index === null && hasOutdatedOptions)) return true;

    const option = this.dropdownOptions()[index ?? 0];

    if (!option) return false;

    this.onOptionClick(option);

    if (this.mode() === 'single') this.handleClose();

    return true;
  }

  /**
   * Moves the highlight with the arrow keys, which also open a closed list.
   * The keys that move the caret clear it. Returns whether the key was one of
   * these; they are kept from the built-in navigation of `MznDropdown`.
   */
  private navigateOptions(event: KeyboardEvent): boolean {
    const { key } = event;

    if (
      key === 'Home' ||
      key === 'End' ||
      key === 'ArrowLeft' ||
      key === 'ArrowRight'
    ) {
      if (key === 'Home' || key === 'End') event.stopPropagation();

      this.activeIndex.set(null);

      return true;
    }

    if (key !== 'ArrowDown' && key !== 'ArrowUp') return false;

    event.stopPropagation();

    const count = this.dropdownOptions().length;

    if (count === 0) return true;

    event.preventDefault();

    const step = key === 'ArrowDown' ? 1 : -1;
    const edge = step === 1 ? 0 : count - 1;

    if (this.isOpen()) {
      this.activeIndex.update((index) =>
        index === null ? edge : (index + step + count) % count,
      );

      return true;
    }

    this.isOpenInternal.set(true);
    this.visibilityChange.emit(true);
    this.activeIndex.set(edge);

    return true;
  }

  /**
   * Single mode: leave the "showing selection" state and resume searching.
   * The native value is synced right away so a keystroke that triggered this
   * lands in the search text instead of being appended to the selected name.
   */
  private enterSearchMode(): void {
    if (this.readOnly() || this.mode() !== 'single' || this.isSearching())
      return;

    this.isSearching.set(true);
    this.setNativeInputValue(this.searchText());
  }

  private resetCreationInputs(): void {
    this.searchText.set('');
    this.insertText.set('');
    this.setNativeInputValue('');
  }

  private setNativeInputValue(value: string): void {
    const inputEl = this.inputElRef()?.nativeElement;

    if (inputEl) {
      inputEl.value = value;
    }
  }
}
