import {
  afterRenderEffect,
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  inject,
  input,
  NgZone,
} from '@angular/core';
import { tagClasses as classes } from '@mezzanine-ui/core/tag';
import clsx from 'clsx';
import { fadeTagGroupItems } from './tag-group-fade';

/**
 * 標籤群組容器，用於包裹多個 `MznTag` 或 `MznOverflowCounterTag`。
 *
 * 支援 `fade` 過場動畫，在標籤新增/移除時以漸變效果呈現。
 *
 * @example
 * ```html
 * import { MznTagGroup } from '@mezzanine-ui/ng/tag';
 * import { MznTag } from '@mezzanine-ui/ng/tag';
 *
 * <div mznTagGroup>
 *   <span mznTag type="static" label="標籤一" ></span>
 *   <span mznTag type="static" label="標籤二" ></span>
 *   <span mznTag type="addable" label="Add tag" (tagClick)="add()"></span>
 * </div>
 * ```
 *
 * @see MznTag
 */
@Component({
  selector: '[mznTagGroup]',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class]': 'hostClasses()',
    '[attr.transition]': 'null',
  },
  template: `<ng-content />`,
})
export class MznTagGroup {
  /**
   * 過場動畫模式。
   * @default 'none'
   */
  readonly transition = input<'fade' | 'none'>('none');

  protected readonly hostClasses = computed((): string => clsx(classes.group));

  constructor() {
    const host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const zone = inject(NgZone);

    afterRenderEffect((onCleanup) => {
      if (this.transition() !== 'fade') return;

      onCleanup(zone.runOutsideAngular(() => fadeTagGroupItems(host)));
    });
  }
}
