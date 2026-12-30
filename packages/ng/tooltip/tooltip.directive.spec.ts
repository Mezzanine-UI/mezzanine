import { Component, signal } from '@angular/core';
import { TestBed, fakeAsync, tick } from '@angular/core/testing';
import { MznTooltip } from './tooltip.directive';

@Component({
  standalone: true,
  imports: [MznTooltip],
  template: `
    <button
      [mznTooltip]="title"
      [tooltipPlacement]="placement"
      [tooltipArrow]="arrow"
      [tooltipDisableInteractive]="disableInteractive"
      [tooltipOffset]="tooltipOffset"
      class="trigger"
    >
      Hover me
    </button>
  `,
})
class TestHostComponent {
  title = 'Tooltip text';
  placement: 'top' | 'bottom' | 'left' | 'right' = 'top';
  arrow = true;
  disableInteractive = false;
  tooltipOffset = 4;
}

function createFixture(overrides: Partial<TestHostComponent> = {}): {
  fixture: ReturnType<typeof TestBed.createComponent<TestHostComponent>>;
  host: TestHostComponent;
  getTrigger: () => HTMLElement;
} {
  const fixture = TestBed.createComponent(TestHostComponent);
  const host = fixture.componentInstance;

  Object.assign(host, overrides);
  fixture.detectChanges();

  return {
    fixture,
    host,
    getTrigger: () =>
      fixture.nativeElement.querySelector('.trigger') as HTMLElement,
  };
}

@Component({
  standalone: true,
  imports: [MznTooltip],
  template: `
    <div #anchor class="anchor"></div>
    <div #first class="first"></div>
    <div #second class="second"></div>
    <button
      class="trigger"
      mznTooltip="Tooltip text"
      [tooltipAnchor]="useAnchor() ? anchor : undefined"
      [tooltipContainer]="
        container() === 'first'
          ? first
          : container() === 'second'
            ? second
            : undefined
      "
      [tooltipDisablePortal]="disablePortal()"
      (tooltipPlacementChange)="placements.push($event)"
    ></button>
  `,
})
class AnchorHostComponent {
  readonly container = signal<'first' | 'second' | undefined>(undefined);
  readonly disablePortal = signal(false);
  readonly placements: string[] = [];
  readonly useAnchor = signal(false);
}

describe('MznTooltip', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [AnchorHostComponent, TestHostComponent],
    });
  });

  afterEach(() => {
    document.querySelectorAll('.mzn-tooltip').forEach((el) => el.remove());
  });

  it('should not show tooltip initially', () => {
    createFixture();

    const tooltip = document.querySelector(
      '.mzn-tooltip',
    ) as HTMLElement | null;

    expect(tooltip).toBeNull();
  });

  it('should show tooltip on mouseenter', () => {
    const { getTrigger } = createFixture();

    getTrigger().dispatchEvent(new MouseEvent('mouseenter'));

    const tooltip = document.querySelector('.mzn-tooltip') as HTMLElement;

    expect(tooltip).toBeTruthy();
    expect(tooltip.textContent).toContain('Tooltip text');
  });

  it('should hide tooltip on mouseleave after delay', fakeAsync(() => {
    const { getTrigger } = createFixture();

    getTrigger().dispatchEvent(new MouseEvent('mouseenter'));

    expect(document.querySelector('.mzn-tooltip')).toBeTruthy();

    getTrigger().dispatchEvent(new MouseEvent('mouseleave'));
    tick(150);

    const tooltip = document.querySelector('.mzn-tooltip') as HTMLElement;

    expect(tooltip.style.display).toBe('none');
  }));

  it('should render arrow element when tooltipArrow is true', () => {
    const { getTrigger } = createFixture({ arrow: true });

    getTrigger().dispatchEvent(new MouseEvent('mouseenter'));

    expect(document.querySelector('.mzn-tooltip__arrow')).toBeTruthy();
  });

  it('should not render arrow when tooltipArrow is false', () => {
    const { getTrigger } = createFixture({ arrow: false });

    getTrigger().dispatchEvent(new MouseEvent('mouseenter'));

    expect(document.querySelector('.mzn-tooltip__arrow')).toBeNull();
  });

  it('should not show tooltip when title is empty', () => {
    const { getTrigger } = createFixture({ title: '' });

    getTrigger().dispatchEvent(new MouseEvent('mouseenter'));

    expect(document.querySelector('.mzn-tooltip')).toBeNull();
  });

  it('should clean up on destroy', fakeAsync(() => {
    const { fixture, getTrigger } = createFixture();

    getTrigger().dispatchEvent(new MouseEvent('mouseenter'));

    expect(document.querySelector('.mzn-tooltip')).toBeTruthy();

    fixture.destroy();
    tick(200);

    const tooltip = document.querySelector(
      '.mzn-tooltip',
    ) as HTMLElement | null;

    expect(tooltip === null || tooltip.style.display === 'none').toBe(true);
  }));

  describe('input: tooltipDisableInteractive', () => {
    const MODIFIER = 'mzn-tooltip--disable-interactive';

    function hover(disableInteractive: boolean): {
      tooltip: HTMLElement;
      trigger: HTMLElement;
    } {
      const { getTrigger } = createFixture({ disableInteractive });
      const trigger = getTrigger();

      trigger.dispatchEvent(new MouseEvent('mouseenter'));

      return {
        tooltip: document.querySelector('.mzn-tooltip') as HTMLElement,
        trigger,
      };
    }

    it('should not mark the tooltip as non-interactive by default', () => {
      expect(hover(false).tooltip.classList.contains(MODIFIER)).toBe(false);
    });

    it('should stay open while the pointer rests on an interactive tooltip', fakeAsync(() => {
      const { tooltip, trigger } = hover(false);

      trigger.dispatchEvent(new MouseEvent('mouseleave'));
      tooltip.dispatchEvent(new MouseEvent('mouseenter'));
      tick(200);

      expect(tooltip.style.display).not.toBe('none');

      // Let the pending leave timer settle before the test ends.
      tooltip.dispatchEvent(new MouseEvent('mouseleave'));
      tick(200);
    }));

    it('should mark the tooltip so it lets the pointer through', () => {
      expect(hover(true).tooltip.classList.contains(MODIFIER)).toBe(true);
    });

    it('should follow the input while the tooltip is open', () => {
      const fixture = TestBed.createComponent(TestHostComponent);

      fixture.detectChanges();
      (
        fixture.nativeElement.querySelector('.trigger') as HTMLElement
      ).dispatchEvent(new MouseEvent('mouseenter'));

      const tooltip = document.querySelector('.mzn-tooltip') as HTMLElement;

      expect(tooltip.classList.contains(MODIFIER)).toBe(false);

      fixture.componentInstance.disableInteractive = true;
      fixture.changeDetectorRef.markForCheck();
      fixture.detectChanges();

      expect(tooltip.classList.contains(MODIFIER)).toBe(true);
    });

    it('should close after the leave delay even when the pointer lands on the tooltip', fakeAsync(() => {
      const { tooltip, trigger } = hover(true);

      trigger.dispatchEvent(new MouseEvent('mouseleave'));
      tooltip.dispatchEvent(new MouseEvent('mouseenter'));
      tick(200);

      expect(tooltip.style.display).toBe('none');
    }));
  });

  describe('accessibility', () => {
    function getTooltip(): HTMLElement | null {
      return document.querySelector<HTMLElement>('.mzn-tooltip');
    }

    function isShown(): boolean {
      const el = getTooltip();

      return el !== null && el.style.display !== 'none';
    }

    it('should open on keyboard focus and close on blur', () => {
      const { getTrigger } = createFixture();
      const trigger = getTrigger();

      expect(isShown()).toBe(false);

      trigger.focus();

      expect(isShown()).toBe(true);
      expect(getTooltip()!.textContent).toContain('Tooltip text');

      trigger.blur();

      expect(isShown()).toBe(false);
    });

    it('should not open on the focus that a mouse click gives', () => {
      const { getTrigger } = createFixture();
      const trigger = getTrigger();

      // jsdom treats every focus as visible, so answer as a browser would.
      jest
        .spyOn(trigger, 'matches')
        .mockImplementation((selector) => selector !== ':focus-visible');
      trigger.focus();

      expect(document.activeElement).toBe(trigger);
      expect(isShown()).toBe(false);
    });

    it('should expose the tooltip through role and aria-describedby', () => {
      const { fixture, getTrigger } = createFixture();
      const trigger = getTrigger();

      expect(trigger.getAttribute('aria-describedby')).toBeNull();

      trigger.focus();
      fixture.detectChanges();

      const describedBy = trigger.getAttribute('aria-describedby');

      expect(describedBy).toBeTruthy();

      const tooltip = document.getElementById(describedBy!);

      expect(tooltip).not.toBeNull();
      expect(tooltip!.getAttribute('role')).toBe('tooltip');
      expect(tooltip!.textContent).toContain('Tooltip text');
    });

    it('should dismiss on Escape while the pointer stays on the trigger', () => {
      const { getTrigger } = createFixture();
      const trigger = getTrigger();

      trigger.dispatchEvent(new MouseEvent('mouseenter'));

      expect(isShown()).toBe(true);

      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));

      expect(isShown()).toBe(false);
    });

    it('should reopen after an Escape dismissal once entered again', () => {
      const { getTrigger } = createFixture();
      const trigger = getTrigger();

      trigger.dispatchEvent(new MouseEvent('mouseenter'));
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));

      expect(isShown()).toBe(false);

      trigger.dispatchEvent(new MouseEvent('mouseenter'));

      expect(isShown()).toBe(true);
    });

    it('should stay open on blur while the pointer is still over the trigger', () => {
      const { getTrigger } = createFixture();
      const trigger = getTrigger();

      trigger.dispatchEvent(new MouseEvent('mouseenter'));
      trigger.focus();
      trigger.blur();

      expect(isShown()).toBe(true);
    });

    it('should close when its text is removed while it is open', () => {
      const { fixture, host, getTrigger } = createFixture();

      getTrigger().dispatchEvent(new MouseEvent('mouseenter'));

      expect(isShown()).toBe(true);

      host.title = '';
      fixture.detectChanges();

      expect(isShown()).toBe(false);
    });
  });

  describe('anchor, container and placement', () => {
    const rect = (left: number, top: number): DOMRect =>
      ({
        bottom: top + 20,
        height: 20,
        left,
        right: left + 100,
        top,
        width: 100,
        x: left,
        y: top,
      }) as DOMRect;
    // floating-ui positions in a promise.
    const settle = (): Promise<void> =>
      new Promise((resolve) => setTimeout(resolve));
    const tooltip = (): HTMLElement =>
      document.querySelector('.mzn-tooltip') as HTMLElement;

    const setup = (): {
      fixture: ReturnType<typeof TestBed.createComponent<AnchorHostComponent>>;
      open: () => Promise<void>;
      trigger: HTMLElement;
    } => {
      const fixture = TestBed.createComponent(AnchorHostComponent);

      fixture.detectChanges();

      const query = (selector: string): HTMLElement =>
        fixture.nativeElement.querySelector(selector);
      const trigger = query('.trigger');

      trigger.getBoundingClientRect = (): DOMRect => rect(0, 100);
      query('.anchor').getBoundingClientRect = (): DOMRect => rect(400, 300);

      return {
        fixture,
        open: async () => {
          trigger.dispatchEvent(new MouseEvent('mouseenter'));
          await settle();
        },
        trigger,
      };
    };

    it('should be placed against tooltipAnchor when it is given', async () => {
      const { fixture, open } = setup();

      await open();
      const own = tooltip().style.top;

      fixture.componentInstance.useAnchor.set(true);
      fixture.detectChanges();
      await settle();

      expect(parseFloat(tooltip().style.top) - parseFloat(own)).toBe(200);
    });

    it('should be portalled into tooltipContainer, and follow it', async () => {
      const { fixture, open } = setup();

      await open();
      expect(tooltip().parentElement).toBe(document.body);

      for (const container of ['first', 'second'] as const) {
        fixture.componentInstance.container.set(container);
        fixture.detectChanges();
        expect(tooltip().parentElement?.className).toBe(container);
      }
    });

    it('should stay in its trigger with tooltipDisablePortal', async () => {
      const { fixture, open, trigger } = setup();

      fixture.componentInstance.container.set('first');
      fixture.componentInstance.disablePortal.set(true);
      fixture.detectChanges();
      await open();

      expect(tooltip().parentElement).toBe(trigger);
    });

    it('should emit the placement each time it opens and when it flips', async () => {
      const { fixture, open, trigger } = setup();
      const { placements } = fixture.componentInstance;
      const { documentElement } = document;

      // jsdom has no layout, so every placement would overflow.
      jest.spyOn(documentElement, 'clientHeight', 'get').mockReturnValue(600);
      jest.spyOn(documentElement, 'clientWidth', 'get').mockReturnValue(800);

      await open();
      window.dispatchEvent(new Event('resize'));
      await settle();
      expect(placements).toEqual(['top']);

      // No room above: the tooltip flips.
      trigger.getBoundingClientRect = (): DOMRect => rect(0, 0);
      window.dispatchEvent(new Event('resize'));
      await settle();
      expect(placements).toEqual(['top', 'bottom']);

      trigger.dispatchEvent(new MouseEvent('mouseleave'));
      await new Promise((resolve) => setTimeout(resolve, 150));
      await open();
      expect(placements).toEqual(['top', 'bottom', 'bottom']);

      jest.restoreAllMocks();
    });

    it('should stop positioning when destroyed while open', async () => {
      const { fixture, open, trigger } = setup();
      const { placements } = fixture.componentInstance;

      await open();
      placements.length = 0;
      fixture.destroy();
      trigger.getBoundingClientRect = jest.fn(() => rect(0, 0));
      window.dispatchEvent(new Event('resize'));
      await settle();

      expect(trigger.getBoundingClientRect).not.toHaveBeenCalled();
      expect(placements).toEqual([]);
    });
  });
});
