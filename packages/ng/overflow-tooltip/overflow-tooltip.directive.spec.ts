import { Component, ElementRef, signal, viewChild } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideAnimations } from '@angular/platform-browser/animations';
import { MznOverflowTooltip } from './overflow-tooltip.component';
import { MznTag, MznTagGroup } from '@mezzanine-ui/ng/tag';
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

  it('should render nothing in the portal while open is false', () => {
    const fixture = TestBed.createComponent(OverflowTooltipHostComponent);
    fixture.componentInstance.open.set(false);
    fixture.detectChanges();

    expect(document.querySelector('[mznPopper]')).toBeNull();
  });
});

// ─── MznOverflowCounterTag ──────────────────────────────────────────

@Component({
  standalone: true,
  imports: [MznOverflowCounterTag],
  template: `
    <button
      mznOverflowCounterTag
      [tags]="tags()"
      [disabled]="disabled()"
      [readOnly]="readOnly()"
      (tagDismiss)="lastDismissedIndex.set($event)"
    ></button>
  `,
})
class OverflowCounterTagHostComponent {
  readonly tags = signal(['Tag 1', 'Tag 2', 'Tag 3']);
  readonly disabled = signal(false);
  readonly readOnly = signal(false);
  readonly lastDismissedIndex = signal<number | null>(null);
}

@Component({
  standalone: true,
  imports: [MznOverflowCounterTag, MznTag, MznTagGroup],
  template: `
    <div mznTagGroup>
      <span mznTag label="First"></span>
      <span mznOverflowCounterTag [tags]="['Second', 'Third']"></span>
    </div>
  `,
})
class GroupedCounterTagHostComponent {}

@Component({
  standalone: true,
  imports: [MznOverflowCounterTag],
  template: `
    @for (id of ids(); track id) {
      <button mznOverflowCounterTag [id]="id" [tags]="[id]"></button>
    }
  `,
})
class CounterTagListHostComponent {
  readonly ids = signal(['a', 'b']);
}

describe('MznOverflowCounterTag', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [
        CounterTagListHostComponent,
        GroupedCounterTagHostComponent,
        OverflowCounterTagHostComponent,
      ],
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
        'button.mzn-overflow-counter-tag',
      ) as HTMLButtonElement
    ).click();
    fixture.detectChanges();

    const tooltip = portalContainer()?.querySelector(
      '.mzn-overflow-tooltip',
    ) as HTMLElement;

    return { fixture, tooltip };
  };

  const isOpen = (tooltip: HTMLElement): boolean => tooltip.isConnected;

  it('should create without error', () => {
    expect(() =>
      TestBed.createComponent(OverflowCounterTagHostComponent),
    ).not.toThrow();
  });

  it('is the counter tag itself on a button host', () => {
    const fixture = TestBed.createComponent(OverflowCounterTagHostComponent);

    fixture.componentInstance.readOnly.set(true);
    fixture.detectChanges();

    const buttons = fixture.nativeElement.querySelectorAll('button');

    expect(buttons).toHaveLength(1);
    expect(Array.from(buttons[0].classList).sort()).toEqual([
      'mzn-overflow-counter-tag',
      'mzn-overflow-counter-tag--readonly',
      'mzn-tag',
      'mzn-tag--main',
      'mzn-tag--overflow-counter',
      'mzn-tag--read-only',
    ]);
    expect(buttons[0].type).toBe('button');
    expect(buttons[0].textContent.trim()).toBe('3');
  });

  it('does not open while disabled', () => {
    const fixture = TestBed.createComponent(OverflowCounterTagHostComponent);

    fixture.componentInstance.disabled.set(true);
    fixture.detectChanges();

    const button: HTMLButtonElement =
      fixture.nativeElement.querySelector('button');

    expect(button.disabled).toBe(true);
    button.click();
    fixture.detectChanges();
    expect(document.querySelector('.mzn-overflow-tooltip')).toBeNull();
  });

  it('is the plain span around its button in a tag group', () => {
    const fixture = TestBed.createComponent(GroupedCounterTagHostComponent);

    fixture.detectChanges();

    const [tag, counter] = Array.from(
      (fixture.nativeElement as HTMLElement).querySelector('[mznTagGroup]')!
        .children,
    );

    expect([tag.tagName, counter.tagName]).toEqual(['SPAN', 'SPAN']);
    expect(counter.className).toBe('');

    const button = counter.querySelector('button')!;

    expect(button.classList).toContain('mzn-overflow-counter-tag');
    button.click();
    fixture.detectChanges();
    expect(
      portalContainer()?.querySelectorAll('.mzn-overflow-tooltip'),
    ).toHaveLength(1);
  });

  it('keeps its tooltip next to it when a list is reordered', () => {
    const fixture = TestBed.createComponent(CounterTagListHostComponent);

    fixture.detectChanges();
    fixture.componentInstance.ids.set(['b', 'a']);
    fixture.detectChanges();

    const layout = Array.from(
      (fixture.nativeElement as HTMLElement).children,
      (el) => (el.tagName === 'BUTTON' ? el.id : 'tooltip'),
    );

    expect(layout).toEqual(['b', 'tooltip', 'a', 'tooltip']);

    fixture.componentInstance.ids.set(['a']);
    fixture.detectChanges();
    expect((fixture.nativeElement as HTMLElement).children).toHaveLength(2);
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

    const counter = fixture.debugElement.children[0].componentInstance as {
      open: () => boolean;
    };
    expect(counter.open()).toBe(false);
    void tooltip;
  });
});
