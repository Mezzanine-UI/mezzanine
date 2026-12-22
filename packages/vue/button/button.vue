<script setup lang="ts">
import { computed, h, shallowRef, useAttrs, useSlots } from 'vue';
import type { ComponentPublicInstance, FunctionalComponent, VNode } from 'vue';
import { resolveElement } from '../_internal/resolve-element';
import { buttonClasses as classes } from '@mezzanine-ui/core/button';
import clsx from 'clsx';
import MznIcon from '../icon/icon.vue';
import MznSpin from '../spin/spin.vue';
import MznTooltip from '../tooltip/tooltip.vue';
import type { PopperOptions } from '../popper/popper.types';
import type { TooltipTriggerProps } from '../tooltip/tooltip.types';
import type { ButtonProps } from './button.types';

/**
 * 通用按鈕元件，支援多種外觀變體與尺寸。
 *
 * `variant` 控制外觀，`iconType` 決定圖示的位置（`leading`、`trailing` 或
 * `icon-only`）。當 `iconType` 為 `icon-only` 時，預設 slot 的內容會作為
 * tooltip 的提示文字而不是按鈕文字。`loading` 會以轉圈取代圖示，並擋下點擊。
 *
 * @example
 * ```vue
 * <script setup lang="ts">
 * import { MznButton } from '@mezzanine-ui/vue/button';
 * import { PlusIcon } from '@mezzanine-ui/icons';
 * <\/script>
 *
 * <template>
 *   <MznButton variant="base-primary">送出</MznButton>
 *   <MznButton :icon="PlusIcon" icon-type="leading" variant="outlined-primary">
 *     新增項目
 *   </MznButton>
 *   <MznButton :icon="PlusIcon" icon-type="icon-only">新增</MznButton>
 * </template>
 * ```
 *
 * @see MznButtonGroup 將多個按鈕水平或垂直排列為群組
 */
/**
 * React composes the consumer's `onClick`, `onFocus` and `onBlur` with its own
 * — click is swallowed while disabled or loading, focus and blur are shared
 * with the tooltip — so the listeners are read from `$attrs` and re-bound
 * rather than left to fall through.
 */
defineOptions({ inheritAttrs: false });

const props = withDefaults(defineProps<ButtonProps>(), {
  component: 'button',
  disabled: false,
  disabledTooltip: false,
  icon: undefined,
  iconType: undefined,
  loading: false,
  size: 'main',
  tooltipPosition: 'bottom',
  variant: 'base-primary',
});

defineSlots<{
  /**
   * The button text content. With `iconType="icon-only"` it becomes the
   * tooltip's content instead.
   */
  default?: () => unknown;
}>();

const attrs = useAttrs();
const slots = useSlots();

type AttrHandler =
  | ((event: never) => void)
  | ((event: never) => void)[]
  | undefined;

/** `$attrs` holds either one listener or an array of them. */
function call(handler: AttrHandler, event: Event): void {
  const listeners = Array.isArray(handler) ? handler : [handler];

  listeners.forEach((listener) =>
    (listener as ((event: Event) => void) | undefined)?.(event),
  );
}

/**
 * React's Button is a `forwardRef`, and the tooltip branch **composes** the
 * caller's ref with the tooltip's own rather than replacing it — otherwise a
 * consumer that positions against the button, such as Dropdown, has no node to
 * anchor to. Vue hands a ref on a component the public instance, whose `$el`
 * is a fragment anchor once the tooltip branch renders the popper alongside
 * the button, so the element is exposed explicitly instead.
 *
 * The composed ref has to stay one stable function: a new one per render makes
 * Vue tear the ref down and set it up again, which detaches the tooltip's
 * target on every re-render. The tooltip's own ref therefore lives in a holder
 * the render writes to, exactly as React's does.
 */
const rootElement = shallowRef<HTMLElement | null>(null);
let tooltipTargetRef: TooltipTriggerProps['ref'] | null = null;

const setRootElement = (
  value: Element | ComponentPublicInstance | null,
): void => {
  const element = resolveElement(value);

  rootElement.value = element;
  tooltipTargetRef?.(element);
};

defineExpose({ $el: rootElement });

const isIconOnly = computed((): boolean => props.iconType === 'icon-only');

const showTooltip = computed(
  (): boolean =>
    isIconOnly.value && !props.disabledTooltip && Boolean(slots.default),
);

/**
 * A Dropdown marks its trigger with `aria-haspopup` and `aria-expanded`.
 * Hovering back onto the trigger would mount the tooltip after the open menu
 * in the portal layer, on top of it, so the tooltip stays hidden while the
 * popup is expanded. A disclosure (`aria-expanded` alone) opens nothing that
 * floats, so its tooltip is kept. Only the title slot is dropped: leaving the
 * tooltip branch would remount the button and lose its focus and the anchor
 * ref. Read at render time — `attrs` is not reactive, so a `computed` would
 * cache a stale value.
 */
function isPopupExpanded(): boolean {
  const ariaExpanded = attrs['aria-expanded'];
  const ariaHasPopup = attrs['aria-haspopup'];
  const isExpanded = ariaExpanded === true || ariaExpanded === 'true';
  const hasPopup =
    ariaHasPopup !== undefined &&
    ariaHasPopup !== null &&
    ariaHasPopup !== false &&
    ariaHasPopup !== 'false';

  return isExpanded && hasPopup;
}

const hostClasses = computed((): string =>
  clsx(
    classes.host,
    classes.variant(props.variant),
    classes.size(props.size),
    {
      [classes.disabled]: props.disabled,
      [classes.loading]: props.loading,
      [classes.iconLeading]: props.iconType === 'leading',
      [classes.iconTrailing]: props.iconType === 'trailing',
      [classes.iconOnly]: isIconOnly.value,
    },
    attrs.class as string,
  ),
);

/**
 * The tooltip is rendered with `disable-portal` off: in place it would live in
 * the button's own stacking context, where a sibling of an ancestor (e.g. the
 * pinned Table cell of the next row) paints over it. It is also rendered with
 * `disable-interactive`: icon-only buttons sit closer together than a tooltip
 * is tall, so an interactive one would cover the next button and take its
 * click.
 */
const tooltipOptions = computed(
  (): PopperOptions => ({ placement: props.tooltipPosition }),
);

const forwardedAttrs = computed(() => {
  const {
    'aria-describedby': _describedBy,
    class: _class,
    onBlur: _onBlur,
    onClick: _onClick,
    onFocus: _onFocus,
    ...rest
  } = attrs;

  return rest;
});

/**
 * React's DOM layer treats `disabled` as a boolean attribute on every element:
 * `true` renders `disabled=""` and `false` removes it, an anchor included. Vue
 * only does that where the DOM object has a `disabled` property, and writes the
 * literal string anywhere else (`a disabled="true"`), so the value is picked
 * to land on React's markup — the empty string for a plain tag, the boolean for
 * a button and for a component, whose own prop expects one.
 */
const disabledBinding = computed((): boolean | string | undefined => {
  if (!props.disabled) return undefined;

  return typeof props.component === 'string' && props.component !== 'button'
    ? ''
    : true;
});

/**
 * Everything the root element takes, in one place: React writes it once and
 * calls it from both the plain and the tooltip-wrapped branch, and so does the
 * template below.
 */
function rootBindings(tooltipProps?: TooltipTriggerProps) {
  tooltipTargetRef = tooltipProps?.ref ?? null;

  return {
    ...forwardedAttrs.value,
    ref: setRootElement,
    'aria-describedby':
      [attrs['aria-describedby'], tooltipProps?.['aria-describedby']]
        .filter(Boolean)
        .join(' ') || undefined,
    'aria-disabled': props.disabled,
    class: hostClasses.value,
    disabled: disabledBinding.value,
    onBlur: (event: FocusEvent): void => {
      call(attrs.onBlur as AttrHandler, event);
      tooltipProps?.onBlur();
    },
    onClick: (event: MouseEvent): void => {
      if (!props.disabled && !props.loading) {
        call(attrs.onClick as AttrHandler, event);
      }
    },
    onFocus: (event: FocusEvent): void => {
      call(attrs.onFocus as AttrHandler, event);
      tooltipProps?.onFocus(event);
    },
    ...(tooltipProps && {
      onMouseenter: tooltipProps.onMouseenter,
      onMouseleave: tooltipProps.onMouseleave,
    }),
  };
}

/**
 * The icon slot of the button: the spinner while loading, the icon otherwise,
 * and nothing when neither applies.
 */
const ButtonIcon: FunctionalComponent = () => {
  if (props.loading) return h(MznSpin, { loading: true, size: 'minor' });
  if (props.icon) return h(MznIcon, { icon: props.icon, size: 16 });

  return null;
};

/** Content arrangement, shared by both branches. */
const ButtonContent: FunctionalComponent = () => {
  if (props.loading) return h(ButtonIcon);

  const children: (VNode | unknown)[] = [];

  if (props.iconType === 'leading' || isIconOnly.value) {
    children.push(h(ButtonIcon));
  }

  if (!isIconOnly.value) children.push(slots.default?.());
  if (props.iconType === 'trailing') children.push(h(ButtonIcon));

  return children as VNode[];
};
</script>

<template>
  <MznTooltip
    v-if="showTooltip"
    disable-interactive
    :disable-portal="false"
    :options="tooltipOptions"
  >
    <template v-if="!isPopupExpanded()" #title>
      <slot />
    </template>
    <template #default="tooltipProps">
      <component :is="component" v-bind="rootBindings(tooltipProps)">
        <ButtonContent />
      </component>
    </template>
  </MznTooltip>

  <component :is="component" v-else v-bind="rootBindings()">
    <ButtonContent />
  </component>
</template>
