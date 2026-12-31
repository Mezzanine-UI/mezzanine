import { flushPromises, mount } from '@vue/test-utils';
import { defineComponent, h, ref } from 'vue';
import type { Component } from 'vue';
import MznAutoComplete from '../auto-complete/auto-complete.vue';
import MznCascader from '../cascader/cascader.vue';
import MznInput from '../input/input.vue';
import { resetPortals } from '../portal/portal-registry';
import MznSelect from '../select/select.vue';
import { useOverlayClickAway } from './use-overlay-click-away';

const Overlay = defineComponent({
  emits: ['clickAway'],
  setup(_props, { emit }) {
    const open = ref(true);
    const step = ref(0);
    const panel = ref<HTMLElement | null>(null);

    useOverlayClickAway({
      enabled: () => open.value,
      isInside: (target) => Boolean(panel.value?.contains(target)),
      onClickAway: () => {
        emit('clickAway');
        open.value = false;
      },
    });

    return { open, panel, step };
  },
  template: `
    <button id="toggle" @click="open = !open" />
    <button id="stopped" @click.stop />
    <div v-if="open" id="panel" ref="panel">
      <button id="replaced" :key="step" @click.stop="step += 1" />
    </div>
  `,
});

describe('useOverlayClickAway', () => {
  let wrapper: ReturnType<typeof mount> | undefined;

  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
  });

  afterEach(() => {
    wrapper?.unmount();
    resetPortals();
    document.body.innerHTML = '';
    vi.useRealTimers();
  });

  const click = async (element: Element): Promise<void> => {
    element.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    await flushPromises();
    vi.advanceTimersByTime(0);
    await flushPromises();
  };

  it.each(['click', 'touchend'])('should close on %s', async (name) => {
    wrapper = mount(Overlay, { attachTo: document.body });
    document.body.dispatchEvent(new Event(name, { bubbles: true }));
    await flushPromises();

    expect(document.querySelector('#panel')).toBeNull();

    vi.runAllTimers();
    expect(wrapper.emitted('clickAway')).toHaveLength(1);
  });

  it('should close on a click that is stopped', async () => {
    wrapper = mount(Overlay, { attachTo: document.body });
    await click(document.querySelector('#stopped')!);

    expect(document.querySelector('#panel')).toBeNull();
  });

  it('should stay open when the click replaces its own target', async () => {
    wrapper = mount(Overlay, { attachTo: document.body });
    await click(document.querySelector('#replaced')!);

    expect(document.querySelector('#panel')).not.toBeNull();
  });

  it('should let a button elsewhere toggle the overlay', async () => {
    wrapper = mount(Overlay, { attachTo: document.body });

    await click(document.querySelector('#toggle')!);
    expect(document.querySelector('#panel')).toBeNull();

    await click(document.querySelector('#toggle')!);
    expect(document.querySelector('#panel')).not.toBeNull();
  });

  it.each<[string, Component]>([
    ['AutoComplete', MznAutoComplete],
    ['Cascader', MznCascader],
    ['Select', MznSelect],
  ])(
    'should close %s on a click on another field',
    async (_name, component) => {
      wrapper = mount(
        () => [
          h(component, { options: [{ id: '1', name: 'Option 1' }] }),
          h(MznInput),
        ],
        { attachTo: document.body },
      );

      const [field, other] =
        document.querySelectorAll<HTMLElement>('.mzn-text-field');
      const option = (): Element | undefined =>
        Array.from(document.querySelectorAll('li, [role="option"]')).find(
          (element) => element.textContent?.includes('Option 1'),
        );

      field.querySelector('input')?.dispatchEvent(new FocusEvent('focus'));
      await click(field);
      expect(option()).toBeDefined();

      await click(other);
      vi.advanceTimersByTime(1000);
      await flushPromises();
      expect(option()).toBeUndefined();
    },
  );
});
