<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue';
import { inputTriggerPopperClasses as classes } from '@mezzanine-ui/core/_internal/input-trigger-popper';
import { flip, offset, size } from '@floating-ui/dom';
import { MOTION_DURATION, MOTION_EASING } from '@mezzanine-ui/system/motion';
import MznPopper from '../popper/popper.vue';
import type { PopperOptions } from '../popper/popper.types';
import MznPortal from '../portal/portal.vue';
import {
  applyExitedStyles,
  runEnterTransition,
  runExitTransition,
} from '../transition/transition-styles';
import type { TransitionRunnerConfig } from '../transition/transition-styles';
import type { InputTriggerPopperProps } from './input-trigger-popper.types';

/**
 * 由輸入框觸發的浮層：淡入淡出的 Popper。
 *
 * 預設對齊在錨點左下方並保留 4px 間距，空間不足時自動翻面；
 * `sameWidth` 會讓浮層的最小寬度跟著錨點。浮層內的點擊與觸控不會往外冒泡，
 * 否則 portal 出去的內容會被外部點擊關閉。淡出期間浮層為 `inert`，不接受點擊。
 *
 * @example
 * ```vue
 * <template>
 *   <MznInputTriggerPopper :anchor="anchor" :open="open">
 *     <MznTimePanel />
 *   </MznInputTriggerPopper>
 * </template>
 * ```
 *
 * @see MznPopper 底層的定位元件
 */
defineOptions({ inheritAttrs: false });

const props = withDefaults(defineProps<InputTriggerPopperProps>(), {
  anchor: undefined,
  arrow: undefined,
  container: undefined,
  disablePortal: undefined,
  fadeProps: undefined,
  open: false,
  options: undefined,
  sameWidth: undefined,
});

defineSlots<{
  /** The popper's content. */
  default?: () => unknown;
}>();

const popper = ref<InstanceType<typeof MznPopper> | null>(null);

const element = computed(
  (): HTMLElement | null =>
    (popper.value?.controllerRef.elements.floating.value as HTMLElement) ??
    null,
);

/**
 * React forwards a ref to the popper element; the same element is exposed
 * here, read through the floating controller because a template ref cannot
 * see through the Teleport.
 */
defineExpose({ element });

/**
 * The fade is run from here because Vue's Transition only reaches a child with
 * a single root element, and MznPopper's root is a portal. The defaults are
 * MznFade's.
 */
const defaultDuration = {
  enter: MOTION_DURATION.moderate,
  exit: MOTION_DURATION.moderate,
};

const fadeConfig = computed((): TransitionRunnerConfig => {
  const {
    delay = 0,
    duration = defaultDuration,
    easing,
  } = props.fadeProps ?? {};

  return {
    delay,
    duration: duration === 'auto' ? defaultDuration : duration,
    easing: easing ?? {
      enter: MOTION_EASING.entrance,
      exit: MOTION_EASING.exit,
    },
    entered: { opacity: 1 },
    entering: { opacity: 1 },
    exited: { opacity: 0 },
    properties: ['opacity'],
  };
});

const hasEntered = ref(props.open);
const exiting = ref(false);

const mounted = computed((): boolean => {
  const { keepMount = false, lazyMount = true } = props.fadeProps ?? {};

  return (
    props.open ||
    exiting.value ||
    (keepMount && (!lazyMount || hasEntered.value))
  );
});

let cancelFade: (() => void) | undefined;

function enter(node: HTMLElement): void {
  cancelFade?.();

  // An interrupted fade-out goes on from the opacity it had reached.
  const from = exiting.value ? getComputedStyle(node).opacity : 0;

  exiting.value = false;
  hasEntered.value = true;
  cancelFade = runEnterTransition(node, {
    ...fadeConfig.value,
    exited: { opacity: from },
  });
}

function exit(node: HTMLElement): void {
  cancelFade?.();
  exiting.value = true;
  cancelFade = runExitTransition(
    node,
    fadeConfig.value,
    () => {
      exiting.value = false;
    },
    true,
  );
}

/** Whether the popper is open in its first render, which `appear` is about. */
let isFirstMount = props.open;

watch(
  element,
  (node) => {
    if (!node) return;

    if (!props.open) {
      applyExitedStyles(node, fadeConfig.value);
    } else if (!isFirstMount || props.fadeProps?.appear !== false) {
      enter(node);
    }
  },
  { flush: 'post' },
);

watch(
  (): boolean => props.open,
  (open) => {
    isFirstMount = false;

    // Without an element yet, the watcher above starts the run.
    if (!element.value) return;

    if (open) enter(element.value);
    else exit(element.value);
  },
  // Before the update, so that `mounted` never turns false in between.
  { flush: 'pre' },
);

onBeforeUnmount(() => cancelFade?.());

// Middleware to make the popper have the same min-width as the reference element
const sameWidthMiddleware = size({
  apply({ rects, elements }) {
    Object.assign(elements.floating.style, {
      minWidth: `${rects.reference.width}px`,
    });
  },
});

const resolvedOptions = computed((): PopperOptions => {
  const { middleware = [], ...restPopperOptions } = props.options || {};

  return {
    placement: 'bottom-start',
    ...restPopperOptions,
    middleware: [
      offset({ mainAxis: 4 }),
      flip({ fallbackAxisSideDirection: 'end', padding: 8 }),
      ...(props.sameWidth ? [sameWidthMiddleware] : []),
      ...middleware,
    ],
  };
});

/** Prevent event bubble (Because popper may use portal, then click away function would be buggy) */
function stopPropagation(event: Event): void {
  event.stopPropagation();
}

const hostClass = classes.host;
</script>

<template>
  <!-- No portal while closed: it would create the portal container, and hold a
  place in it that puts a popper opened later underneath. -->
  <MznPortal
    v-if="mounted"
    :container="container"
    :disable-portal="disablePortal"
  >
    <MznPopper
      ref="popper"
      :anchor="anchor"
      :arrow="arrow"
      :class="hostClass"
      disable-portal
      :inert="!open || undefined"
      open
      :options="resolvedOptions"
      @click="stopPropagation"
      @touchend="stopPropagation"
      @touchmove="stopPropagation"
      @touchstart="stopPropagation"
    >
      <slot />
    </MznPopper>
  </MznPortal>
</template>
