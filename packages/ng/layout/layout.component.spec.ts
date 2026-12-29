import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Component, signal } from '@angular/core';
import { MznLayout } from './layout.component';
import { MznLayoutMain } from './layout-main.component';
import { MznLayoutLeftPanel } from './layout-left-panel.component';
import { MznLayoutRightPanel } from './layout-right-panel.component';

@Component({
  standalone: true,
  imports: [MznLayout, MznLayoutMain, MznLayoutLeftPanel, MznLayoutRightPanel],
  template: `
    <div mznLayout>
      <div mznLayoutLeftPanel [open]="leftOpen()">Left Panel</div>
      <div mznLayoutMain [scrollbarMaxHeight]="mainMaxHeight()"
        >Main Content</div
      >
      <div mznLayoutRightPanel [open]="rightOpen()">Right Panel</div>
    </div>
  `,
})
class TestHostComponent {
  readonly leftOpen = signal(false);
  readonly mainMaxHeight = signal<string | undefined>(undefined);
  readonly rightOpen = signal(false);
}

function createFixture(): {
  fixture: ComponentFixture<TestHostComponent>;
  host: TestHostComponent;
  getLayoutElement: () => HTMLElement;
} {
  const fixture = TestBed.createComponent(TestHostComponent);

  fixture.detectChanges();

  return {
    fixture,
    host: fixture.componentInstance,
    getLayoutElement: (): HTMLElement =>
      fixture.nativeElement.querySelector('[mznLayout]')!,
  };
}

describe('MznLayout', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TestHostComponent],
    }).compileComponents();
  });

  it('should create layout with host class', () => {
    const { getLayoutElement } = createFixture();

    expect(getLayoutElement().classList.contains('mzn-layout')).toBe(true);
  });

  it('should render content-wrapper', () => {
    const { getLayoutElement } = createFixture();
    const wrapper = getLayoutElement().querySelector(
      '.mzn-layout__content-wrapper',
    );

    expect(wrapper).toBeTruthy();
  });

  it('should render main content', () => {
    const { getLayoutElement } = createFixture();
    const main = getLayoutElement().querySelector('[mznLayoutMain]');

    expect(main).toBeTruthy();
    expect(main?.classList.contains('mzn-layout__main')).toBe(true);

    const content = main?.querySelector('.mzn-layout__main__content');

    expect(content?.textContent?.trim()).toBe('Main Content');
  });

  it('should limit the main scroll area to the given scrollbarMaxHeight', () => {
    const { fixture, getLayoutElement, host } = createFixture();

    host.mainMaxHeight.set('100dvh');
    fixture.detectChanges();

    const scrollContainer = getLayoutElement().querySelector(
      '.mzn-layout__main',
    )?.firstElementChild as HTMLElement | null;

    expect(scrollContainer?.style.maxHeight).toBe('100dvh');
  });

  it('should render left panel when open', () => {
    const { fixture, host, getLayoutElement } = createFixture();

    host.leftOpen.set(true);
    fixture.detectChanges();

    const panel = getLayoutElement().querySelector('[mznLayoutLeftPanel]');

    expect(panel).toBeTruthy();

    const aside = panel?.querySelector('.mzn-layout__side-panel-content');

    expect(aside).toBeTruthy();
    expect(aside?.textContent?.trim()).toBe('Left Panel');
  });

  it('should hide left panel when closed', () => {
    const { getLayoutElement } = createFixture();
    const panel = getLayoutElement().querySelector('[mznLayoutLeftPanel]');

    expect(panel?.querySelector('.mzn-layout__side-panel-content')).toBeNull();
  });

  it('should render right panel when open', () => {
    const { fixture, host, getLayoutElement } = createFixture();

    host.rightOpen.set(true);
    fixture.detectChanges();

    const panel = getLayoutElement().querySelector('[mznLayoutRightPanel]');

    expect(panel).toBeTruthy();

    const aside = panel?.querySelector('.mzn-layout__side-panel-content');

    expect(aside).toBeTruthy();
    expect(aside?.textContent?.trim()).toBe('Right Panel');
  });

  describe.each([
    ['left', '[mznLayoutLeftPanel]', 'Left panel'],
    ['right', '[mznLayoutRightPanel]', 'Right panel'],
  ] as const)('%s panel host (as React)', (side, selector, label) => {
    const getPanel = (): {
      panel: HTMLElement;
      setOpen: (open: boolean) => void;
    } => {
      const { fixture, getLayoutElement, host } = createFixture();

      return {
        panel: getLayoutElement().querySelector(selector) as HTMLElement,
        setOpen: (open): void => {
          (side === 'left' ? host.leftOpen : host.rightOpen).set(open);
          fixture.detectChanges();
        },
      };
    };

    const expectClosed = (panel: HTMLElement): void => {
      expect(panel.classList.contains('mzn-layout__side-panel')).toBe(false);
      expect(panel.hasAttribute('aria-label')).toBe(false);
      expect(panel.style.display).toBe('none');
      expect(panel.children.length).toBe(0);
    };

    it('should take no space and carry no landmark name while closed', () => {
      expectClosed(getPanel().panel);
    });

    it('should be a named, visible panel while open, and hide again', () => {
      const { panel, setOpen } = getPanel();

      setOpen(true);

      expect(panel.classList.contains('mzn-layout__side-panel')).toBe(true);
      expect(panel.getAttribute('aria-label')).toBe(label);
      expect(panel.style.display).toBe('');

      setOpen(false);

      expectClosed(panel);
    });

    it('should wrap the content in a div, not a nested aside', () => {
      const { panel, setOpen } = getPanel();

      setOpen(true);

      expect(
        panel.querySelector('.mzn-layout__side-panel-content')?.tagName,
      ).toBe('DIV');
    });
  });

  it('should apply side panel classes', () => {
    const { fixture, host, getLayoutElement } = createFixture();

    host.leftOpen.set(true);
    host.rightOpen.set(true);
    fixture.detectChanges();

    const leftPanel = getLayoutElement().querySelector('[mznLayoutLeftPanel]');
    const rightPanel = getLayoutElement().querySelector(
      '[mznLayoutRightPanel]',
    );

    expect(leftPanel?.classList.contains('mzn-layout__side-panel')).toBe(true);
    expect(leftPanel?.classList.contains('mzn-layout__side-panel--left')).toBe(
      true,
    );
    expect(rightPanel?.classList.contains('mzn-layout__side-panel')).toBe(true);
    expect(
      rightPanel?.classList.contains('mzn-layout__side-panel--right'),
    ).toBe(true);
  });

  it('should render divider with separator role in left panel', () => {
    const { fixture, host, getLayoutElement } = createFixture();

    host.leftOpen.set(true);
    fixture.detectChanges();

    const divider = getLayoutElement().querySelector(
      '[mznLayoutLeftPanel] [role="separator"]',
    );

    expect(divider).toBeTruthy();
    expect(divider?.classList.contains('mzn-layout__divider')).toBe(true);
  });

  it('should render divider with separator role in right panel', () => {
    const { fixture, host, getLayoutElement } = createFixture();

    host.rightOpen.set(true);
    fixture.detectChanges();

    const divider = getLayoutElement().querySelector(
      '[mznLayoutRightPanel] [role="separator"]',
    );

    expect(divider).toBeTruthy();
    expect(divider?.classList.contains('mzn-layout__divider')).toBe(true);
  });

  describe('divider ARIA attributes', () => {
    it('should have aria-orientation="vertical" on left panel divider', () => {
      const { fixture, host, getLayoutElement } = createFixture();

      host.leftOpen.set(true);
      fixture.detectChanges();

      const divider = getLayoutElement().querySelector(
        '[mznLayoutLeftPanel] [role="separator"]',
      );

      expect(divider?.getAttribute('aria-orientation')).toBe('vertical');
      expect(divider?.getAttribute('aria-label')).toBe('Resize left panel');
      expect(divider?.getAttribute('aria-valuemin')).toBe('240');
      expect(divider?.getAttribute('aria-valuenow')).toBeTruthy();
      expect(divider?.getAttribute('tabindex')).toBe('0');
    });

    it('should have aria-orientation="vertical" on right panel divider', () => {
      const { fixture, host, getLayoutElement } = createFixture();

      host.rightOpen.set(true);
      fixture.detectChanges();

      const divider = getLayoutElement().querySelector(
        '[mznLayoutRightPanel] [role="separator"]',
      );

      expect(divider?.getAttribute('aria-orientation')).toBe('vertical');
      expect(divider?.getAttribute('aria-label')).toBe('Resize right panel');
      expect(divider?.getAttribute('aria-valuemin')).toBe('240');
      expect(divider?.getAttribute('aria-valuenow')).toBeTruthy();
      expect(divider?.getAttribute('tabindex')).toBe('0');
    });
  });

  describe('keyboard resize', () => {
    beforeEach(() => {
      // JSDOM has clientWidth=0 by default; mock a realistic viewport width
      Object.defineProperty(document.documentElement, 'clientWidth', {
        value: 1200,
        configurable: true,
      });
      // JSDOM has offsetWidth=0 for all elements; computeMaxWidth() reads
      // mainEl.offsetWidth, so mock it to allow expansion above current width
      Object.defineProperty(HTMLElement.prototype, 'offsetWidth', {
        value: 1200,
        configurable: true,
      });
    });

    it('should expand left panel width on ArrowRight', () => {
      const { fixture, host, getLayoutElement } = createFixture();

      host.leftOpen.set(true);
      fixture.detectChanges();

      const panel = getLayoutElement().querySelector(
        '[mznLayoutLeftPanel]',
      ) as HTMLElement;
      const initialWidth = parseFloat(panel.style.inlineSize);
      const divider = panel.querySelector('[role="separator"]') as HTMLElement;

      divider.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }),
      );
      fixture.detectChanges();

      const newWidth = parseFloat(panel.style.inlineSize);

      expect(newWidth).toBe(initialWidth + 10);
    });

    it('should shrink left panel width on ArrowLeft', () => {
      const { fixture, host, getLayoutElement } = createFixture();

      host.leftOpen.set(true);
      fixture.detectChanges();

      const panel = getLayoutElement().querySelector(
        '[mznLayoutLeftPanel]',
      ) as HTMLElement;
      const initialWidth = parseFloat(panel.style.inlineSize);
      const divider = panel.querySelector('[role="separator"]') as HTMLElement;

      divider.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true }),
      );
      fixture.detectChanges();

      const newWidth = parseFloat(panel.style.inlineSize);

      expect(newWidth).toBe(initialWidth - 10);
    });

    it('should expand right panel width on ArrowLeft', () => {
      const { fixture, host, getLayoutElement } = createFixture();

      host.rightOpen.set(true);
      fixture.detectChanges();

      const panel = getLayoutElement().querySelector(
        '[mznLayoutRightPanel]',
      ) as HTMLElement;
      const initialWidth = parseFloat(panel.style.inlineSize);
      const divider = panel.querySelector('[role="separator"]') as HTMLElement;

      divider.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true }),
      );
      fixture.detectChanges();

      const newWidth = parseFloat(panel.style.inlineSize);

      expect(newWidth).toBe(initialWidth + 10);
    });

    it('should not go below MIN_PANEL_WIDTH (240px)', () => {
      const { fixture, host, getLayoutElement } = createFixture();

      host.leftOpen.set(true);
      fixture.detectChanges();

      const panel = getLayoutElement().querySelector(
        '[mznLayoutLeftPanel]',
      ) as HTMLElement;
      const divider = panel.querySelector('[role="separator"]') as HTMLElement;

      // Press ArrowLeft many times to try going below minimum
      for (let i = 0; i < 20; i++) {
        divider.dispatchEvent(
          new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true }),
        );
      }

      fixture.detectChanges();

      const newWidth = parseFloat(panel.style.inlineSize);

      expect(newWidth).toBe(240);
    });
  });

  describe('drag resize', () => {
    it('should apply dragging class on mousedown and remove on mouseup', () => {
      const { fixture, host, getLayoutElement } = createFixture();

      host.leftOpen.set(true);
      fixture.detectChanges();

      const divider = getLayoutElement().querySelector(
        '[mznLayoutLeftPanel] [role="separator"]',
      ) as HTMLElement;

      divider.dispatchEvent(
        new MouseEvent('mousedown', { clientX: 320, bubbles: true }),
      );
      fixture.detectChanges();

      expect(divider.classList.contains('mzn-layout__divider--dragging')).toBe(
        true,
      );

      document.dispatchEvent(new MouseEvent('mouseup', { bubbles: true }));
      fixture.detectChanges();

      expect(divider.classList.contains('mzn-layout__divider--dragging')).toBe(
        false,
      );
    });
  });

  describe('initial width clamping', () => {
    it('should clamp defaultWidth to MIN_PANEL_WIDTH', () => {
      @Component({
        standalone: true,
        imports: [MznLayout, MznLayoutMain, MznLayoutLeftPanel],
        template: `
          <div mznLayout>
            <div mznLayoutLeftPanel [open]="true" [defaultWidth]="100"
              >Content</div
            >
            <div mznLayoutMain>Main</div>
          </div>
        `,
      })
      class SmallWidthHost {}

      TestBed.configureTestingModule({ imports: [SmallWidthHost] });
      const fix = TestBed.createComponent(SmallWidthHost);

      fix.detectChanges();

      const panel = fix.nativeElement.querySelector(
        '[mznLayoutLeftPanel]',
      ) as HTMLElement;

      expect(parseFloat(panel.style.inlineSize)).toBe(240);
    });
  });
});

@Component({
  standalone: true,
  imports: [MznLayout, MznLayoutMain, MznLayoutLeftPanel, MznLayoutRightPanel],
  template: `
    <div mznLayout>
      @if (side() === 'left') {
        <div
          mznLayoutLeftPanel
          [defaultWidth]="defaultWidth()"
          [maxWidth]="maxWidth()"
          [minWidth]="minWidth()"
          [open]="true"
          (widthChange)="widths.push($event)"
          >Panel</div
        >
      }
      <div mznLayoutMain>Main</div>
      @if (side() === 'right') {
        <div
          mznLayoutRightPanel
          [defaultWidth]="defaultWidth()"
          [maxWidth]="maxWidth()"
          [minWidth]="minWidth()"
          [open]="true"
          (widthChange)="widths.push($event)"
          >Panel</div
        >
      }
    </div>
  `,
})
class WidthLimitsHost {
  readonly defaultWidth = signal(320);
  readonly maxWidth = signal<number | undefined>(undefined);
  readonly minWidth = signal(240);
  readonly side = signal<'left' | 'right'>('right');
  readonly widths: number[] = [];
}

describe.each([
  {
    grow: 'ArrowLeft',
    name: 'MznLayoutRightPanel',
    shrink: 'ArrowRight',
    side: 'right',
    sign: -1,
  },
  {
    grow: 'ArrowRight',
    name: 'MznLayoutLeftPanel',
    shrink: 'ArrowLeft',
    side: 'left',
    sign: 1,
  },
] as const)('$name minWidth / maxWidth', ({ grow, shrink, side, sign }) => {
  const offsetWidth = Object.getOwnPropertyDescriptor(
    HTMLElement.prototype,
    'offsetWidth',
  );

  beforeEach(async () => {
    // JSDOM lays nothing out; give the main area room so only the limits stop the panel.
    Object.defineProperty(HTMLElement.prototype, 'offsetWidth', {
      configurable: true,
      value: 1200,
    });

    await TestBed.configureTestingModule({
      imports: [WidthLimitsHost],
    }).compileComponents();
  });

  afterEach(() => {
    if (offsetWidth) {
      Object.defineProperty(HTMLElement.prototype, 'offsetWidth', offsetWidth);
    }
  });

  const setup = (props: {
    defaultWidth: number;
    maxWidth?: number;
    minWidth?: number;
  }) => {
    const fixture = TestBed.createComponent(WidthLimitsHost);
    const host = fixture.componentInstance;

    host.side.set(side);
    host.defaultWidth.set(props.defaultWidth);
    host.maxWidth.set(props.maxWidth);
    if (props.minWidth !== undefined) host.minWidth.set(props.minWidth);
    fixture.detectChanges();

    const getPanel = (): HTMLElement =>
      fixture.nativeElement.querySelector(
        side === 'left' ? '[mznLayoutLeftPanel]' : '[mznLayoutRightPanel]',
      );
    const getDivider = (): HTMLElement =>
      getPanel().querySelector('[role="separator"]') as HTMLElement;
    const press = (key: string): void => {
      getDivider().dispatchEvent(
        new KeyboardEvent('keydown', { bubbles: true, key }),
      );
      fixture.detectChanges();
    };
    /** Drags the divider by `growBy` px in the direction that widens the panel. */
    const drag = (growBy: number): void => {
      getDivider().dispatchEvent(
        new MouseEvent('mousedown', { bubbles: true, clientX: 500 }),
      );
      document.dispatchEvent(
        new MouseEvent('mousemove', { clientX: 500 + sign * growBy }),
      );
      document.dispatchEvent(new MouseEvent('mouseup'));
      fixture.detectChanges();
    };

    return { drag, fixture, getDivider, getPanel, host, press };
  };

  it('should clamp defaultWidth to maxWidth on mount', () => {
    const { getDivider, getPanel } = setup({
      defaultWidth: 800,
      maxWidth: 560,
    });

    expect(getPanel().style.inlineSize).toBe('560px');
    expect(getDivider().getAttribute('aria-valuenow')).toBe('560');
  });

  it('should clamp defaultWidth to minWidth on mount', () => {
    const { getDivider, getPanel } = setup({
      defaultWidth: 300,
      minWidth: 360,
    });

    expect(getPanel().style.inlineSize).toBe('360px');
    expect(getDivider().getAttribute('aria-valuenow')).toBe('360');
  });

  it('should let minWidth go below the default 240px floor', () => {
    const { drag, getPanel, host } = setup({
      defaultWidth: 200,
      minWidth: 160,
    });

    expect(getPanel().style.inlineSize).toBe('200px');

    drag(-500);

    expect(host.widths.at(-1)).toBe(160);
    expect(getPanel().style.inlineSize).toBe('160px');
  });

  it('should reflect minWidth and maxWidth in aria-valuemin and aria-valuemax', () => {
    const { getDivider } = setup({
      defaultWidth: 400,
      maxWidth: 560,
      minWidth: 360,
    });

    expect(getDivider().getAttribute('aria-valuemin')).toBe('360');
    expect(getDivider().getAttribute('aria-valuemax')).toBe('560');
  });

  it('should leave aria-valuemax out when maxWidth is not set', () => {
    const { getDivider } = setup({ defaultWidth: 400 });

    expect(getDivider().getAttribute('aria-valuemin')).toBe('240');
    expect(getDivider().hasAttribute('aria-valuemax')).toBe(false);
  });

  it('should stop a drag at maxWidth and start the next drag from there', () => {
    const { drag, getDivider, getPanel, host } = setup({
      defaultWidth: 400,
      maxWidth: 560,
      minWidth: 360,
    });

    drag(400);

    expect(host.widths.at(-1)).toBe(560);
    expect(Math.max(...host.widths)).toBe(560);
    expect(getDivider().getAttribute('aria-valuenow')).toBe('560');

    // Dragging back must move the panel at once: no hidden width to unwind.
    drag(-10);

    expect(host.widths.at(-1)).toBe(550);
    expect(getPanel().style.inlineSize).toBe('550px');
  });

  it('should stop a drag at minWidth', () => {
    const { drag, host } = setup({
      defaultWidth: 400,
      maxWidth: 560,
      minWidth: 360,
    });

    drag(-400);

    expect(host.widths.at(-1)).toBe(360);
  });

  it('should not pile up arrow-key steps past maxWidth', () => {
    const { getDivider, host, press } = setup({
      defaultWidth: 550,
      maxWidth: 560,
    });

    press(grow);
    press(grow);
    press(grow);

    expect(host.widths.at(-1)).toBe(560);
    expect(getDivider().getAttribute('aria-valuenow')).toBe('560');

    press(shrink);

    expect(host.widths.at(-1)).toBe(550);
  });

  it('should re-clamp the width when maxWidth shrinks after mount', () => {
    const { fixture, getDivider, getPanel, host, press } = setup({
      defaultWidth: 500,
    });

    expect(getPanel().style.inlineSize).toBe('500px');

    host.maxWidth.set(420);
    fixture.detectChanges();

    expect(getPanel().style.inlineSize).toBe('420px');
    expect(getDivider().getAttribute('aria-valuenow')).toBe('420');
    expect(host.widths).toEqual([]);

    press(shrink);

    expect(host.widths.at(-1)).toBe(410);
  });
});
