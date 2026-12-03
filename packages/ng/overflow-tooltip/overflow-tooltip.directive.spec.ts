import { Component, ElementRef, signal, viewChild } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideAnimations } from '@angular/platform-browser/animations';
import { MznOverflowTooltip } from './overflow-tooltip.component';
import { MznOverflowCounterTag } from './overflow-counter-tag.component';

/** The portal container the tooltip renders into, as React's. */
const portalContainer = (): HTMLElement | null =>
  document.getElementById('mzn-portal-container');

/** Removes the portal containers so every test starts from a clean body. */
function removePortalContainers(): void {
  document.getElementById('mzn-portal-container')?.remove();
  document.getElementById('mzn-alert-container')?.remove();
}

/** ClickAwayService registers its document listeners on the next frame. */
const nextFrame = (): Promise<void> =>
  new Promise((resolve) => requestAnimationFrame(() => resolve()));

// ─── MznOverflowTooltip ─────────────────────────────────────────────

@Component({
  standalone: true,
  imports: [MznOverflowTooltip],
  template: `
    <div #anchorEl class="anchor" style="width: 32px; height: 32px;"></div>
    <div
      mznOverflowTooltip
      [anchor]="anchorElRef()!"
      [open]="open()"
      [tags]="tags()"
      (tagDismiss)="lastDismissedIndex.set($event)"
    ></div>
  `,
})
class OverflowTooltipHostComponent {
  readonly anchorElRef = viewChild<ElementRef<HTMLElement>>('anchorEl');

  readonly open = signal(false);
  readonly tags = signal(['Tag 1', 'Tag 2', 'Tag 3']);
  readonly lastDismissedIndex = signal<number | null>(null);
}

describe('MznOverflowTooltip', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [OverflowTooltipHostComponent],
      providers: [provideAnimations()],
    });
  });

  afterEach(() => {
    TestBed.resetTestingModule();
    removePortalContainers();
  });

  it('should create the host component without error', () => {
    expect(() =>
      TestBed.createComponent(OverflowTooltipHostComponent),
    ).not.toThrow();
  });

  it('should render tags when open is true', () => {
    const fixture = TestBed.createComponent(OverflowTooltipHostComponent);
    fixture.componentInstance.open.set(true);
    fixture.detectChanges();

    const tags = portalContainer()?.querySelectorAll('[mznTag]');
    expect(tags?.length).toBe(3);
  });

  it('renders in the portal container', () => {
    const fixture = TestBed.createComponent(OverflowTooltipHostComponent);
    fixture.componentInstance.open.set(true);
    fixture.detectChanges();

    const popper = portalContainer()?.querySelector(
      '.mzn-overflow-tooltip',
    ) as HTMLElement | null;

    expect(popper).toBeTruthy();
    expect(popper?.hasAttribute('mznPopper')).toBe(true);
    // Nothing is left in place but the empty host.
    expect(fixture.nativeElement.querySelector('[mznPopper]')).toBeNull();
  });

  it('removes the portalled tooltip when destroyed', () => {
    const fixture = TestBed.createComponent(OverflowTooltipHostComponent);
    fixture.componentInstance.open.set(true);
    fixture.detectChanges();

    fixture.destroy();

    expect(portalContainer()?.querySelector('.mzn-overflow-tooltip')).toBe(
      null,
    );
  });

  it('should keep the popper hidden when open is false', () => {
    const fixture = TestBed.createComponent(OverflowTooltipHostComponent);
    fixture.componentInstance.open.set(false);
    fixture.detectChanges();

    const popper = portalContainer()?.querySelector(
      '[mznPopper]',
    ) as HTMLElement;

    // MznPopper keeps its content mounted and hides it with display:none.
    expect(popper.style.display).toBe('none');
  });
});

// ─── MznOverflowCounterTag ──────────────────────────────────────────

@Component({
  standalone: true,
  imports: [MznOverflowCounterTag],
  template: `
    <div
      mznOverflowCounterTag
      [tags]="tags()"
      [disabled]="disabled()"
      [readOnly]="readOnly()"
      (tagDismiss)="lastDismissedIndex.set($event)"
    ></div>
  `,
})
class OverflowCounterTagHostComponent {
  readonly tags = signal(['Tag 1', 'Tag 2', 'Tag 3']);
  readonly disabled = signal(false);
  readonly readOnly = signal(false);
  readonly lastDismissedIndex = signal<number | null>(null);
}

describe('MznOverflowCounterTag', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [OverflowCounterTagHostComponent],
      providers: [provideAnimations()],
    });
  });

  afterEach(() => {
    TestBed.resetTestingModule();
    removePortalContainers();
  });

  const openTooltip = (): {
    fixture: ReturnType<
      typeof TestBed.createComponent<OverflowCounterTagHostComponent>
    >;
    tooltip: HTMLElement;
  } => {
    const fixture = TestBed.createComponent(OverflowCounterTagHostComponent);
    fixture.detectChanges();

    (
      fixture.nativeElement.querySelector(
        '.mzn-overflow-counter-tag button, button',
      ) as HTMLButtonElement
    ).click();
    fixture.detectChanges();

    const tooltip = portalContainer()?.querySelector(
      '.mzn-overflow-tooltip',
    ) as HTMLElement;

    return { fixture, tooltip };
  };

  const isOpen = (tooltip: HTMLElement): boolean =>
    tooltip.style.display !== 'none';

  it('should create without error', () => {
    expect(() =>
      TestBed.createComponent(OverflowCounterTagHostComponent),
    ).not.toThrow();
  });

  it('should render a mzn-tag trigger', () => {
    const fixture = TestBed.createComponent(OverflowCounterTagHostComponent);
    fixture.detectChanges();

    const tag = fixture.nativeElement.querySelector('[mznTag]');
    expect(tag).toBeTruthy();
  });

  it('renders its tooltip in the portal container', () => {
    const { tooltip } = openTooltip();

    expect(tooltip).toBeTruthy();
    expect(isOpen(tooltip)).toBe(true);
  });

  it('clicking inside the tooltip does not close it', async () => {
    const { fixture, tooltip } = openTooltip();
    await nextFrame();

    const dismiss = tooltip.querySelector(
      '.mzn-tag__close-btn, button',
    ) as HTMLButtonElement;
    dismiss.click();
    fixture.detectChanges();

    expect(fixture.componentInstance.lastDismissedIndex()).toBe(0);
    expect(isOpen(tooltip)).toBe(true);
  });

  it('closes the tooltip on a click outside', async () => {
    const { fixture, tooltip } = openTooltip();
    await nextFrame();

    document.body.click();
    fixture.detectChanges();

    // The popper stays mounted until the fade-out ends; the tooltip's own
    // open state is what the click-away sets.
    const counter = fixture.debugElement.children[0].componentInstance as {
      open: () => boolean;
    };
    expect(counter.open()).toBe(false);
    void tooltip;
  });
});
