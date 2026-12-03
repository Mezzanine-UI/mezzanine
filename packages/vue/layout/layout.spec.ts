import { mount } from '@vue/test-utils';
import { h, nextTick } from 'vue';
import { layoutClasses as classes } from '@mezzanine-ui/core/layout';
import { navigationClasses } from '@mezzanine-ui/core/navigation';
import MznNavigation from '../navigation/navigation.vue';
import { initializePortals, resetPortals } from '../portal/portal-registry';
import MznLayoutLeftPanel from './layout-left-panel.vue';
import MznLayoutMain from './layout-main.vue';
import MznLayoutRightPanel from './layout-right-panel.vue';
import MznLayout from './layout.vue';
import { DEFAULT_MIN_PANEL_WIDTH } from './use-side-panel-resize';

const render = (props = {}, children: unknown[] = []) =>
  mount(MznLayout, {
    attachTo: document.body,
    props,
    slots: { default: () => children },
  });

describe('<MznLayout />', () => {
  beforeEach(() => {
    resetPortals();
    document.body.innerHTML = '';
    initializePortals();
  });

  afterEach(() => {
    resetPortals();
    document.body.innerHTML = '';
  });

  it('should render the host and a content wrapper', () => {
    const wrapper = render({}, [h(MznLayoutMain)]);

    expect(wrapper.classes()).toContain(classes.host);
    expect(wrapper.find(`.${classes.contentWrapper}`).exists()).toBe(true);
    expect(wrapper.find(`.${classes.navigation}`).exists()).toBe(false);
  });

  it('should wrap a navigation in its own container', () => {
    const wrapper = render({}, [h(MznNavigation), h(MznLayoutMain)]);

    const navigation = wrapper.get(`.${classes.navigation}`);

    expect(navigation.find(`.${navigationClasses.host}`).exists()).toBe(true);
  });

  it('should append the class names it was given', () => {
    const wrapper = render(
      { contentWrapperClassName: 'bar', navigationClassName: 'foo' },
      [h(MznNavigation), h(MznLayoutMain)],
    );

    expect(wrapper.get(`.${classes.navigation}`).classes()).toContain('foo');
    expect(wrapper.get(`.${classes.contentWrapper}`).classes()).toContain(
      'bar',
    );
  });

  it('should limit the main scroll area to the max height passed via scrollbarProps', () => {
    const wrapper = render({}, [
      h(MznLayoutMain, { scrollbarProps: { maxHeight: '100dvh' } }),
    ]);

    const scrollContainer = wrapper.get(`.${classes.main}`).element
      .firstElementChild as HTMLElement | null;

    expect(scrollContainer?.style.maxHeight).toBe('100dvh');
  });

  it('should order the panels around the main area whatever order they were written in', () => {
    const wrapper = render({}, [
      h(MznLayoutRightPanel, { open: true }),
      h(MznLayoutMain),
      h(MznLayoutLeftPanel, { open: true }),
    ]);

    const wrapperEl = wrapper.get(`.${classes.contentWrapper}`).element;
    const order = Array.from(wrapperEl.children).map(
      (el) => (el as Element).className,
    );

    expect(order[0]).toContain(classes.sidePanelLeft);
    expect(order[1]).toContain(classes.main);
    expect(order[2]).toContain(classes.sidePanelRight);
  });
});

describe('<MznLayoutLeftPanel />', () => {
  it('should render nothing while closed', () => {
    const wrapper = mount(MznLayoutLeftPanel);

    expect(wrapper.find('aside').exists()).toBe(false);
  });

  it('should take its width in pixels', () => {
    const wrapper = mount(MznLayoutLeftPanel, {
      props: { defaultWidth: 300, open: true },
    });

    // Vue leaves a bare number invalid, so the length has to carry its unit.
    expect(wrapper.get('aside').attributes('style')).toContain('300px');
  });

  it('should never start narrower than the minimum', () => {
    const wrapper = mount(MznLayoutLeftPanel, {
      props: { defaultWidth: 100, open: true },
    });

    expect(wrapper.get('aside').attributes('style')).toContain(
      `${DEFAULT_MIN_PANEL_WIDTH}px`,
    );
  });

  it('should describe its divider as a separator', () => {
    const wrapper = mount(MznLayoutLeftPanel, {
      props: { defaultWidth: 300, open: true },
    });

    const divider = wrapper.get(`.${classes.divider}`);

    expect(divider.attributes('role')).toBe('separator');
    expect(divider.attributes('aria-orientation')).toBe('vertical');
    expect(divider.attributes('aria-valuemin')).toBe(
      String(DEFAULT_MIN_PANEL_WIDTH),
    );
    expect(divider.attributes('aria-valuenow')).toBe('300');
    expect(divider.attributes('tabindex')).toBe('0');
  });

  it('should widen with the right arrow and narrow with the left', async () => {
    const wrapper = mount(MznLayoutLeftPanel, {
      props: { defaultWidth: 300, open: true },
    });

    const divider = wrapper.get(`.${classes.divider}`);

    await divider.trigger('keydown', { key: 'ArrowRight' });

    expect(wrapper.emitted('widthChange')?.[0]).toEqual([310]);

    await divider.trigger('keydown', { key: 'ArrowLeft' });

    expect(wrapper.emitted('widthChange')?.[1]).toEqual([300]);
  });

  it('should stop narrowing at the minimum', async () => {
    const wrapper = mount(MznLayoutLeftPanel, {
      props: { defaultWidth: DEFAULT_MIN_PANEL_WIDTH, open: true },
    });

    await wrapper
      .get(`.${classes.divider}`)
      .trigger('keydown', { key: 'ArrowLeft' });

    expect(wrapper.emitted('widthChange')?.[0]).toEqual([
      DEFAULT_MIN_PANEL_WIDTH,
    ]);
  });

  it('should mark the divider while it is being dragged', async () => {
    const wrapper = mount(MznLayoutLeftPanel, {
      attachTo: document.body,
      props: { defaultWidth: 300, open: true },
    });

    const divider = wrapper.get(`.${classes.divider}`);

    await divider.trigger('mousedown', { clientX: 0 });

    expect(divider.classes()).toContain(classes.dividerDragging);

    document.dispatchEvent(new MouseEvent('mouseup'));
    await nextTick();

    expect(divider.classes()).not.toContain(classes.dividerDragging);
  });

  it('should put its content before the divider', () => {
    const wrapper = mount(MznLayoutLeftPanel, {
      props: { defaultWidth: 300, open: true },
    });

    const children = Array.from(wrapper.get('aside').element.children);

    expect((children[0] as Element).className).toContain(
      classes.sidePanelContent,
    );
    expect((children[1] as Element).className).toContain(classes.divider);
  });
});

describe('<MznLayoutRightPanel />', () => {
  it('should put its divider before the content', () => {
    const wrapper = mount(MznLayoutRightPanel, {
      props: { defaultWidth: 300, open: true },
    });

    const children = Array.from(wrapper.get('aside').element.children);

    expect((children[0] as Element).className).toContain(classes.divider);
    expect((children[1] as Element).className).toContain(
      classes.sidePanelContent,
    );
  });

  it('should widen with the left arrow instead', async () => {
    const wrapper = mount(MznLayoutRightPanel, {
      props: { defaultWidth: 300, open: true },
    });

    await wrapper
      .get(`.${classes.divider}`)
      .trigger('keydown', { key: 'ArrowLeft' });

    expect(wrapper.emitted('widthChange')?.[0]).toEqual([310]);
  });
});

describe.each([
  {
    component: MznLayoutRightPanel,
    grow: 'ArrowLeft',
    name: 'MznLayoutRightPanel',
    shrink: 'ArrowRight',
    sign: -1,
  },
  {
    component: MznLayoutLeftPanel,
    grow: 'ArrowRight',
    name: 'MznLayoutLeftPanel',
    shrink: 'ArrowLeft',
    sign: 1,
  },
] as const)(
  '<$name /> minWidth / maxWidth',
  ({ component, grow, shrink, sign }) => {
    type PanelProps = {
      defaultWidth?: number;
      maxWidth?: number;
      minWidth?: number;
    };

    beforeEach(() => {
      vi.spyOn(window, 'requestAnimationFrame').mockImplementation((cb) => {
        cb(0);

        return 0;
      });
    });

    afterEach(() => {
      vi.restoreAllMocks();
    });

    const setup = (props: PanelProps) => {
      const wrapper = mount(component, {
        attachTo: document.body,
        props: { ...props, open: true },
      });
      const getPanel = () => wrapper.get('aside');
      const getDivider = () => wrapper.get(`.${classes.divider}`);
      const widths = (): number[] =>
        (wrapper.emitted('widthChange') ?? []).map(([w]) => w as number);

      return { getDivider, getPanel, widths, wrapper };
    };

    /** Drags the divider by `growBy` px in the direction that widens the panel. */
    const drag = async (
      divider: ReturnType<ReturnType<typeof setup>['getDivider']>,
      growBy: number,
    ) => {
      await divider.trigger('mousedown', { clientX: 500 });
      document.dispatchEvent(
        new MouseEvent('mousemove', { clientX: 500 + sign * growBy }),
      );
      document.dispatchEvent(new MouseEvent('mouseup'));
      await nextTick();
    };

    it('should clamp defaultWidth to maxWidth on mount', () => {
      const { getDivider, getPanel } = setup({
        defaultWidth: 800,
        maxWidth: 560,
      });

      expect(getPanel().attributes('style')).toContain('560px');
      expect(getDivider().attributes('aria-valuenow')).toBe('560');
    });

    it('should clamp defaultWidth to minWidth on mount', () => {
      const { getDivider, getPanel } = setup({
        defaultWidth: 300,
        minWidth: 360,
      });

      expect(getPanel().attributes('style')).toContain('360px');
      expect(getDivider().attributes('aria-valuenow')).toBe('360');
    });

    it('should let minWidth go below the default 240px floor', async () => {
      const { getDivider, getPanel, widths } = setup({
        defaultWidth: 200,
        minWidth: 160,
      });

      expect(getPanel().attributes('style')).toContain('200px');

      await drag(getDivider(), -500);

      expect(widths().at(-1)).toBe(160);
      expect(getPanel().attributes('style')).toContain('160px');
    });

    it('should reflect minWidth and maxWidth in aria-valuemin and aria-valuemax', () => {
      const { getDivider } = setup({
        defaultWidth: 400,
        maxWidth: 560,
        minWidth: 360,
      });

      expect(getDivider().attributes('aria-valuemin')).toBe('360');
      expect(getDivider().attributes('aria-valuemax')).toBe('560');
    });

    it('should leave aria-valuemax out when maxWidth is not set', () => {
      const { getDivider } = setup({ defaultWidth: 400 });

      expect(getDivider().attributes('aria-valuemin')).toBe(
        String(DEFAULT_MIN_PANEL_WIDTH),
      );
      expect(getDivider().attributes('aria-valuemax')).toBeUndefined();
    });

    it('should stop a drag at maxWidth and start the next drag from there', async () => {
      const { getDivider, getPanel, widths } = setup({
        defaultWidth: 400,
        maxWidth: 560,
        minWidth: 360,
      });

      await drag(getDivider(), 400);

      expect(widths().at(-1)).toBe(560);
      expect(Math.max(...widths())).toBe(560);
      expect(getDivider().attributes('aria-valuenow')).toBe('560');

      // Dragging back must move the panel at once: no hidden width to unwind.
      await drag(getDivider(), -10);

      expect(widths().at(-1)).toBe(550);
      expect(getPanel().attributes('style')).toContain('550px');
    });

    it('should stop a drag at minWidth', async () => {
      const { getDivider, widths } = setup({
        defaultWidth: 400,
        maxWidth: 560,
        minWidth: 360,
      });

      await drag(getDivider(), -400);

      expect(widths().at(-1)).toBe(360);
    });

    it('should not pile up arrow-key steps past maxWidth', async () => {
      const { getDivider, widths } = setup({
        defaultWidth: 550,
        maxWidth: 560,
      });

      await getDivider().trigger('keydown', { key: grow });
      await getDivider().trigger('keydown', { key: grow });
      await getDivider().trigger('keydown', { key: grow });

      expect(widths().at(-1)).toBe(560);
      expect(getDivider().attributes('aria-valuenow')).toBe('560');

      await getDivider().trigger('keydown', { key: shrink });

      expect(widths().at(-1)).toBe(550);
    });

    it('should re-clamp the width when maxWidth shrinks after mount', async () => {
      const { getDivider, getPanel, widths, wrapper } = setup({
        defaultWidth: 500,
      });

      expect(getPanel().attributes('style')).toContain('500px');

      await wrapper.setProps({ maxWidth: 420 });

      expect(getPanel().attributes('style')).toContain('420px');
      expect(getDivider().attributes('aria-valuenow')).toBe('420');
      expect(widths()).toEqual([]);

      await getDivider().trigger('keydown', { key: shrink });

      expect(widths().at(-1)).toBe(410);
    });
  },
);
