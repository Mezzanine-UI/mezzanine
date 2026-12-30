import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  input,
  output,
  signal,
  TemplateRef,
} from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { modalClasses as classes } from '@mezzanine-ui/core/modal';
import { MOTION_DURATION, MOTION_EASING } from '@mezzanine-ui/system/motion';
import { ChevronLeftIcon, ChevronRightIcon } from '@mezzanine-ui/icons';
import clsx from 'clsx';
import { MznBackdrop } from '@mezzanine-ui/ng/backdrop';
import { MznClearActions } from '@mezzanine-ui/ng/clear-actions';
import { MznIcon } from '@mezzanine-ui/ng/icon';
import { MznScale, MznFade } from '@mezzanine-ui/ng/transition';
import { EscapeKeyService } from '@mezzanine-ui/ng/services';
import { TopStackService } from '@mezzanine-ui/ng/services';

/** A single media item: image URL string or a TemplateRef for custom content. */
export type MediaPreviewItem = string | TemplateRef<unknown>;

/**
 * MediaPreviewModal displays a gallery of images with navigation controls and circular browsing.
 *
 * Supports both controlled mode (`currentIndex` + `onNext`/`onPrev`) and uncontrolled mode (`defaultIndex`).
 * Automatically preloads adjacent images for better performance, and shows a pagination indicator when there are multiple items.
 *
 * @example
 * ```html
 * import { MznMediaPreviewModal } from '@mezzanine-ui/ng/media-preview-modal';
 *
 * <div mznMediaPreviewModal
 *   [open]="isOpen"
 *   [mediaItems]="['url1.jpg', 'url2.jpg', 'url3.jpg']"
 *   [defaultIndex]="0"
 *   [showPaginationIndicator]="true"
 *   (closed)="isOpen = false"
 *   (indexChange)="onIndexChange($event)"
 * ></div>
 * ```
 *
 * Controlled mode:
 * ```html
 * <div mznMediaPreviewModal
 *   [open]="isOpen"
 *   [mediaItems]="images"
 *   [currentIndex]="currentIndex"
 *   (closed)="isOpen = false"
 *   (next)="onNext()"
 *   (prev)="onPrev()"
 * ></div>
 * ```
 */
@Component({
  selector: '[mznMediaPreviewModal]',
  standalone: true,
  imports: [
    MznBackdrop,
    MznClearActions,
    MznIcon,
    MznScale,
    MznFade,
    NgTemplateOutlet,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    // Host is a bare wrapper in the story/caller tree — all modal chrome is
    // rendered inside the backdrop portal (see template). The `mzn-modal` +
    // `mzn-modal--media-preview` classes therefore move onto the inner
    // `role="dialog"` div so `pointer-events: auto` (from `.mzn-modal`) reaches
    // portaled descendants like <video>. This mirrors React, whose dialog
    // div sits inside `<ModalContainer>` rather than on the outer component.
    '[attr.open]': 'null',
    '[attr.mediaItems]': 'null',
    '[attr.defaultIndex]': 'null',
    '[attr.currentIndex]': 'null',
    '[attr.disableNext]': 'null',
    '[attr.disablePrev]': 'null',
    '[attr.enableCircularNavigation]': 'null',
    '[attr.showPaginationIndicator]': 'null',
    '[attr.disableCloseOnBackdropClick]': 'null',
    '[attr.disableCloseOnEscapeKeyDown]': 'null',
    '[attr.disablePortal]': 'null',
    '[attr.disableScrollLock]': 'null',
  },
  template: `
    @if (mounted()) {
      <div
        mznBackdrop
        [open]="open()"
        [disableCloseOnBackdropClick]="disableCloseOnBackdropClick()"
        [disablePortal]="disablePortal()"
        [disableScrollLock]="disableScrollLock()"
        (backdropClick)="backdropClick.emit()"
        (close)="onBackdropClose()"
      >
        <div
          mznScale
          [in]="open()"
          class="mzn-modal__content-wrapper"
          (entered)="exited.set(false)"
          (exited)="exited.set(true)"
        >
          <div [class]="dialogClasses()" role="dialog">
            <div class="mzn-modal__media-preview-content">
              <div class="mzn-modal__media-preview-media-container">
                @for (idx of displayedIndices(); track idx) {
                  @let item = mediaItems()[idx];
                  @if (isStringItem(item)) {
                    <img
                      mznFade
                      [in]="idx === activeIndex()"
                      [duration]="fadeDuration"
                      [easing]="fadeEasing"
                      class="mzn-modal__media-preview-image"
                      [src]="item"
                      [alt]="'Media ' + (idx + 1)"
                    />
                  } @else if (isTemplateItem(item)) {
                    <div
                      mznFade
                      [in]="idx === activeIndex()"
                      [duration]="fadeDuration"
                      [easing]="fadeEasing"
                      class="mzn-modal__media-preview-image"
                    >
                      <ng-container [ngTemplateOutlet]="item"></ng-container>
                    </div>
                  }
                }
              </div>
            </div>
          </div>
          <button
            mznClearActions
            class="mzn-modal__media-preview-close-button"
            type="embedded"
            variant="contrast"
            ariaLabel="Close"
            (clicked)="emitClose()"
          ></button>

          @if (hasMultipleItems()) {
            <button
              type="button"
              class="mzn-modal__media-preview-nav-button mzn-modal__media-preview-nav-button--prev"
              [attr.aria-disabled]="isPrevDisabled()"
              aria-label="Previous media"
              [disabled]="isPrevDisabled()"
              (click)="onPrev()"
            >
              <i
                mznIcon
                [icon]="chevronLeftIcon"
                [size]="16"
                color="fixed-light"
              ></i>
            </button>

            <button
              type="button"
              class="mzn-modal__media-preview-nav-button mzn-modal__media-preview-nav-button--next"
              [attr.aria-disabled]="isNextDisabled()"
              aria-label="Next media"
              [disabled]="isNextDisabled()"
              (click)="onNext()"
            >
              <i
                mznIcon
                [icon]="chevronRightIcon"
                [size]="16"
                color="fixed-light"
              ></i>
            </button>
          }

          @if (showPaginationIndicator() && hasMultipleItems()) {
            <div
              class="mzn-modal__media-preview-pagination-indicator"
              [attr.aria-label]="
                'Page ' + (resolvedIndex() + 1) + ' of ' + mediaItems().length
              "
            >
              {{ resolvedIndex() + 1 }}/{{ mediaItems().length }}
            </div>
          }
        </div>
      </div>
    }
  `,
})
export class MznMediaPreviewModal {
  private readonly escapeKey = inject(EscapeKeyService);
  private readonly topStack = inject(TopStackService);

  protected readonly chevronLeftIcon = ChevronLeftIcon;
  protected readonly chevronRightIcon = ChevronRightIcon;

  /** Fade duration / easing for image crossfade (mirrors React). */
  protected readonly fadeDuration = {
    enter: MOTION_DURATION.fast,
    exit: MOTION_DURATION.fast,
  } as const;
  protected readonly fadeEasing = {
    enter: MOTION_EASING.standard,
    exit: MOTION_EASING.standard,
  } as const;

  // ─── Inputs ───────────────────────────────────────────────────

  /** Whether the modal is open. @default false */
  readonly open = input(false);

  /**
   * Array of media items. Each item is either an image URL string or an
   * Angular TemplateRef for custom content (e.g. `<video>`, a styled `<div>`,
   * or a picture with `<picture>` sources). Mirrors React's `(string | ReactNode)[]`.
   */
  readonly mediaItems = input<ReadonlyArray<MediaPreviewItem>>([]);

  /** Default index when opened (uncontrolled mode). @default 0 */
  readonly defaultIndex = input(0);

  /** Current index (controlled mode). */
  readonly currentIndex = input<number>();

  /** Whether to disable the next button. @default false */
  readonly disableNext = input(false);

  /** Whether to disable the previous button. @default false */
  readonly disablePrev = input(false);

  /** Enable circular navigation (wrap around at boundaries). @default false */
  readonly enableCircularNavigation = input(false);

  /** Whether to show the pagination indicator. @default true */
  readonly showPaginationIndicator = input(true);

  /**
   * Whether to disable closing on backdrop click.
   *
   * Defaults to `true` (deviation from React's `false`): media previews are
   * typically full-screen viewers where accidental overlay taps during
   * zoom/inspection should not dismiss the content. Callers can opt back
   * into the React default by passing `[disableCloseOnBackdropClick]="false"`.
   *
   * @default true
   */
  readonly disableCloseOnBackdropClick = input(true);

  /** Whether to disable closing on Escape key. @default false */
  readonly disableCloseOnEscapeKeyDown = input(false);

  /** Whether to disable portal rendering. @default false */
  readonly disablePortal = input(false);

  /**
   * Whether to disable body scroll locking while open. Keep the lock for
   * modal overlays: a scrollable background contradicts `aria-modal`.
   * @default false
   */
  readonly disableScrollLock = input(false);

  // ─── Outputs ─────────────────────────────────────────────────

  /** Emitted when the backdrop is clicked, whether or not that closes the modal. */
  readonly backdropClick = output<void>();

  /** Emitted when the modal is closed. Mirrors React `onClose`. */
  readonly close = output<void>();

  /**
   * Emitted when the modal is closed.
   * @deprecated Use `(close)` instead.
   */
  readonly closed = output<void>();

  /** Emitted when the index changes (uncontrolled mode). */
  readonly indexChange = output<number>();

  /** Emitted when the next button is clicked (controlled mode). */
  readonly next = output<void>();

  /** Emitted when the previous button is clicked (controlled mode). */
  readonly prev = output<void>();

  // ─── Internal state ─────────────────────────────────────────────

  /** Whether the exit transition has finished, or it never opened. */
  protected readonly exited = signal(true);

  /** The overlay leaves nothing behind once closed, as in React. */
  protected readonly mounted = computed(
    (): boolean => this.open() || !this.exited(),
  );

  private readonly _internalIndex = signal(0);
  private readonly _displayedIndices = signal<number[]>([]);
  /** Currently visible image index (template consumes via `activeIndex()`). */
  protected readonly activeIndex = signal(0);

  // ─── Computed ──────────────────────────────────────────────────

  protected readonly isControlled = computed(
    (): boolean => this.currentIndex() !== undefined,
  );

  protected readonly resolvedIndex = computed((): number =>
    this.isControlled() ? (this.currentIndex() ?? 0) : this._internalIndex(),
  );

  protected readonly hasMultipleItems = computed(
    (): boolean => this.mediaItems().length > 1,
  );

  protected readonly isNextDisabled = computed((): boolean => {
    if (this.enableCircularNavigation()) return false;
    return (
      this.disableNext() || this.resolvedIndex() >= this.mediaItems().length - 1
    );
  });

  protected readonly isPrevDisabled = computed((): boolean => {
    if (this.enableCircularNavigation()) return false;
    return this.disablePrev() || this.resolvedIndex() <= 0;
  });

  protected readonly displayedIndices = this._displayedIndices;

  protected readonly dialogClasses = computed((): string =>
    clsx(classes.host, classes.mediaPreview),
  );

  // ─── Lifecycle ─────────────────────────────────────────────────

  constructor() {
    // Manage top stack and escape key
    effect((onCleanup) => {
      const isOpen = this.open();

      if (isOpen) {
        const entry = this.topStack.register();

        const escapeCleanup = this.escapeKey.listen(() => {
          if (!this.disableCloseOnEscapeKeyDown() && entry.isTop()) {
            this.emitClose();
          }
        });

        onCleanup(() => {
          escapeCleanup();
          entry.unregister();
        });
      }
    });

    // Reset internal index when modal opens
    effect(() => {
      const isOpen = this.open();
      const isCtrl = this.isControlled();

      if (isOpen && !isCtrl) {
        this._internalIndex.set(this.defaultIndex());
        this._displayedIndices.set([this.defaultIndex()]);
        this.activeIndex.set(this.defaultIndex());
      }
    });

    // Handle index changes
    effect((onCleanup) => {
      const idx = this.resolvedIndex();
      const active = this.activeIndex();

      if (idx !== active) {
        // Add new index to displayed indices
        this._displayedIndices.update((prev) =>
          prev.includes(idx) ? prev : [...prev, idx],
        );

        // Use RAF to trigger animation
        let rafId1 = 0;
        let rafId2 = 0;

        rafId1 = requestAnimationFrame(() => {
          rafId2 = requestAnimationFrame(() => {
            this.activeIndex.set(idx);
          });
        });

        // Cleanup old images after transition
        const cleanupTimer = setTimeout(() => {
          this._displayedIndices.set([idx]);
        }, MOTION_DURATION.fast + 100);

        onCleanup(() => {
          clearTimeout(cleanupTimer);
          cancelAnimationFrame(rafId1);
          cancelAnimationFrame(rafId2);
        });
      }
    });

    // Image preloading
    effect((onCleanup) => {
      const isOpen = this.open();
      const idx = this.resolvedIndex();
      const items = this.mediaItems();

      if (!isOpen || items.length === 0) return;

      const priorityIndices = [idx - 1, idx, idx + 1].filter(
        (i): i is number => i >= 0 && i < items.length,
      );

      // Preload priority images — only URL items; TemplateRefs render on demand.
      priorityIndices.forEach((i) => {
        const item = items[i];
        if (typeof item === 'string') {
          const img = new Image();
          img.src = item;
        }
      });

      // Preload remaining images after delay
      const timer = setTimeout(() => {
        items.forEach((item, i) => {
          if (typeof item === 'string' && !priorityIndices.includes(i)) {
            const img = new Image();
            img.src = item;
          }
        });
      }, 500);

      onCleanup(() => clearTimeout(timer));
    });
  }

  // ─── Methods ──────────────────────────────────────────────────

  protected emitClose(): void {
    this.close.emit();
    this.closed.emit();
  }

  protected onBackdropClose(): void {
    if (!this.disableCloseOnBackdropClick()) {
      this.emitClose();
    }
  }

  protected onNext(): void {
    if (this.isControlled()) {
      this.next.emit();
    } else {
      const items = this.mediaItems();
      const idx = this._internalIndex();
      const nextIdx = this.enableCircularNavigation()
        ? (idx + 1) % items.length
        : Math.min(idx + 1, items.length - 1);

      this._internalIndex.set(nextIdx);
      this.indexChange.emit(nextIdx);
    }
  }

  protected onPrev(): void {
    if (this.isControlled()) {
      this.prev.emit();
    } else {
      const items = this.mediaItems();
      const idx = this._internalIndex();
      const prevIdx = this.enableCircularNavigation()
        ? (idx - 1 + items.length) % items.length
        : Math.max(idx - 1, 0);

      this._internalIndex.set(prevIdx);
      this.indexChange.emit(prevIdx);
    }
  }

  protected isStringItem(item: MediaPreviewItem | undefined): item is string {
    return typeof item === 'string';
  }

  protected isTemplateItem(
    item: MediaPreviewItem | undefined,
  ): item is TemplateRef<unknown> {
    return item instanceof TemplateRef;
  }
}
