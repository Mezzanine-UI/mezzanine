import {
  computed,
  ElementRef,
  inject,
  InjectionToken,
  type Signal,
} from '@angular/core';

/** The sizes a parent hands to its children. */
export type ParentSize = 'main' | 'sub';

/** Children that a parent can single out. */
export type ParentSizeTarget = 'content-header' | 'filter-area' | 'form-field';

export interface ParentSizeContext {
  /**
   * Whether the element is one the parent hands its size to. The token reaches
   * every descendant, while React only gives the size to direct children.
   * Judge by position, not by class: classes bound in a template are not set
   * yet when the children first read their size.
   */
  readonly isChild: (element: HTMLElement) => boolean;
  /**
   * The only children that take the size, which then replaces their own.
   * Leave it out to give the size to any child that has none of its own.
   */
  readonly only?: readonly ParentSizeTarget[];
  readonly size: () => ParentSize | undefined;
}

/**
 * Provided by a parent that hands its `size` to its direct children, where
 * React clones them with the prop: Description, PageHeader, Section, and Filter
 * through the FormField, which hands the size on to its fields.
 */
export const MZN_PARENT_SIZE = new InjectionToken<ParentSizeContext>(
  'MZN_PARENT_SIZE',
);

/**
 * The size the parent hands to this component, `undefined` when it hands none.
 *
 * Read it from host bindings or the template: before the first update pass the
 * host is not in its parent yet.
 *
 * @param name Names the component to parents that single out their children.
 */
export function injectParentSize(
  name?: ParentSizeTarget,
): Signal<ParentSize | undefined> {
  const parent = inject(MZN_PARENT_SIZE, { optional: true, skipSelf: true });
  const { nativeElement } = inject<ElementRef<HTMLElement>>(ElementRef);

  return computed(() => {
    if (!parent || (parent.only && !(name && parent.only.includes(name)))) {
      return undefined;
    }

    return parent.isChild(nativeElement) ? parent.size() : undefined;
  });
}

/**
 * Resolves a component's size from its own `size` input and the parent's: a
 * parent that singles the component out replaces its own size, any other only
 * fills in for a missing one.
 *
 * `undefined` when neither has one, so the component applies its own default.
 *
 * @example
 * ```ts
 * import { injectResolvedSize } from '@mezzanine-ui/ng/_internal';
 *
 * private readonly sizeFromParent = injectResolvedSize(() => this.size());
 *
 * protected readonly resolvedSize = computed(
 *   (): TextFieldSize => this.sizeFromParent() ?? 'main',
 * );
 * ```
 *
 * @param ownSize Reads the component's `size` input.
 * @param name Names the component to parents that single out their children.
 */
export function injectResolvedSize<T extends string>(
  ownSize: () => T | undefined,
  name?: ParentSizeTarget,
): Signal<ParentSize | T | undefined> {
  const singlesOut = !!inject(MZN_PARENT_SIZE, {
    optional: true,
    skipSelf: true,
  })?.only;
  const parentSize = injectParentSize(name);

  return computed(() =>
    singlesOut ? (parentSize() ?? ownSize()) : (ownSize() ?? parentSize()),
  );
}
