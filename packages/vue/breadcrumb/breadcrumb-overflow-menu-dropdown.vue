<script setup lang="ts">
import { computed, ref, useAttrs } from 'vue';
import { breadcrumbOverflowMenuItemClasses as classes } from '@mezzanine-ui/core/breadcrumb';
import type { DropdownOption } from '@mezzanine-ui/core/dropdown';
import { ChevronRightIcon } from '@mezzanine-ui/icons';
import clsx from 'clsx';
import MznDropdown from '../dropdown/dropdown.vue';
import MznIcon from '../icon/icon.vue';
import MznTypography from '../typography/typography.vue';
import type { BreadcrumbItemProps } from './breadcrumb-item.types';

/**
 * 收合選單裡帶次層下拉的一列，箭頭朝右、選單往右側展開。
 *
 * @see MznBreadcrumbOverflowMenuItem 依 `options` 是否存在決定要不要用這一個
 */
defineOptions({ inheritAttrs: false });

const props = withDefaults(defineProps<BreadcrumbItemProps>(), {
  // Vue turns an absent boolean prop into `false`; `undefined` leaves the
  // dropdown its own default.
  globalPortal: undefined,
  open: undefined,
  scrollbarDefer: undefined,
  shift: undefined,
  toggleCheckedOnClick: undefined,
});

const attrs = useAttrs();

const internalOpen = ref(false);
const open = computed((): boolean => props.open ?? internalOpen.value);

const hostClasses = computed((): string =>
  clsx(classes.host, open.value && classes.expanded, attrs.class as string),
);

/**
 * The list reports every opening and closing here, whether it keeps its own
 * state or follows `open`.
 */
function handleVisibilityChange(nextOpen: boolean): void {
  internalOpen.value = nextOpen;

  if (nextOpen) (attrs.onClick as (() => void) | undefined)?.();

  (attrs.onVisibilityChange as ((nextOpen: boolean) => void) | undefined)?.(
    nextOpen,
  );
}

const dropdownBindings = computed(() => {
  const {
    class: _class,
    current: _current,
    name: _name,
    onClick: _onClick,
    ...rest
  } = { ...props, ...attrs } as Record<string, unknown>;

  return {
    // Only reached when the item carries options — that is what makes it
    // a dropdown in the first place.
    options: props.options as DropdownOption[],
    ...rest,
    // An absent `placement` is `undefined` in `rest`.
    placement: props.placement ?? 'right-start',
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
          <MznTypography variant="label-primary">{{ name }}</MznTypography>
          <MznIcon :class="iconClass" :icon="ChevronRightIcon" :size="16" />
        </button>
      </template>
    </MznDropdown>
  </span>
</template>
