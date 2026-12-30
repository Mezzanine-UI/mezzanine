<script setup lang="ts">
import { computed, ref, useAttrs } from 'vue';
import { breadcrumbItemClasses as classes } from '@mezzanine-ui/core/breadcrumb';
import type { DropdownOption } from '@mezzanine-ui/core/dropdown';
import { ChevronDownIcon } from '@mezzanine-ui/icons';
import clsx from 'clsx';
import MznDropdown from '../dropdown/dropdown.vue';
import MznIcon from '../icon/icon.vue';
import MznRotate from '../transition/rotate.vue';
import MznTypography from '../typography/typography.vue';
import type { BreadcrumbItemProps } from './breadcrumb-item.types';

/**
 * 麵包屑中帶下拉選單的一節。
 *
 * A click on the trigger opens the list and turns the arrow. Without `open` the item remembers
 * its own state; with it, `open` controls the list.
 *
 * @see MznBreadcrumbItem 依 `options` 是否存在決定要不要用這一個
 */
defineOptions({ inheritAttrs: false });

const props = withDefaults(defineProps<BreadcrumbItemProps>(), {
  // Vue turns an absent boolean prop into `false`; `undefined` leaves the
  // dropdown its own default.
  current: undefined,
  globalPortal: undefined,
  open: undefined,
  scrollbarDefer: undefined,
  shift: undefined,
  toggleCheckedOnClick: undefined,
});

const emit = defineEmits<{
  actionCancel: [];
  actionClear: [];
  actionConfirm: [];
  actionCustom: [];
  click: [];
  close: [];
  itemHover: [index: number];
  leaveBottom: [];
  open: [];
  reachBottom: [];
  select: [option: DropdownOption];
  visibilityChange: [open: boolean];
}>();

const attrs = useAttrs();

const internalOpen = ref(false);
const open = computed((): boolean => props.open ?? internalOpen.value);

/**
 * The list reports every opening and closing here, whether it keeps its own
 * state or follows `open`.
 */
function handleVisibilityChange(nextOpen: boolean): void {
  internalOpen.value = nextOpen;

  if (nextOpen) emit('click');

  emit('visibilityChange', nextOpen);
}

const hostClasses = computed((): string =>
  clsx(
    classes.host,
    open.value && classes.expanded,
    props.current && classes.current,
    attrs.class as string,
  ),
);

const dropdownBindings = computed(() => {
  const {
    class: _class,
    component: _component,
    current: _current,
    href: _href,
    name: _name,
    target: _target,
    ...rest
  } = { ...props, ...attrs } as Record<string, unknown>;

  return {
    // Only reached when the item carries options — that is what makes it
    // a dropdown in the first place.
    options: props.options as DropdownOption[],
    ...rest,
    // An absent `placement` is `undefined` in `rest`.
    placement: props.placement ?? 'bottom-start',
    onActionCancel: () => emit('actionCancel'),
    onActionClear: () => emit('actionClear'),
    onActionConfirm: () => emit('actionConfirm'),
    onActionCustom: () => emit('actionCustom'),
    onClose: () => emit('close'),
    onItemHover: (index: number) => emit('itemHover', index),
    onLeaveBottom: () => emit('leaveBottom'),
    onOpen: () => emit('open'),
    onReachBottom: () => emit('reachBottom'),
    onSelect: (option: DropdownOption) => emit('select', option),
    onVisibilityChange: handleVisibilityChange,
  };
});

const iconClass = classes.icon;
const triggerClass = classes.trigger;
</script>

<template>
  <span :class="hostClasses">
    <MznDropdown v-bind="dropdownBindings">
      <template #default="triggerProps">
        <button v-bind="triggerProps" :class="triggerClass" type="button">
          <MznTypography
            v-if="name"
            :variant="current ? 'caption-highlight' : 'caption'"
          >
            {{ name }}
          </MznTypography>

          <MznRotate :in="open">
            <MznIcon :class="iconClass" :icon="ChevronDownIcon" :size="14" />
          </MznRotate>
        </button>
      </template>
    </MznDropdown>
  </span>
</template>
