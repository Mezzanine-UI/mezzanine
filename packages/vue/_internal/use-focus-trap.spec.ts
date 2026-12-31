import { flushPromises, mount } from '@vue/test-utils';
import { defineComponent, ref } from 'vue';
import { useFocusTrap } from './use-focus-trap';

describe('useFocusTrap', () => {
  it('should not restart when state read by a focus handler changes', async () => {
    const count = ref(0);
    const enabled = ref(false);
    const wrapper = mount(
      defineComponent({
        setup() {
          const containerRef = ref<HTMLElement | null>(null);

          useFocusTrap({ containerRef, enabled: () => enabled.value });

          return { containerRef, onFocus: () => count.value };
        },
        template: `
          <div ref="containerRef">
            <input id="first" @focus="onFocus" />
            <input id="second" />
          </div>
        `,
      }),
      { attachTo: document.body },
    );

    enabled.value = true;
    await flushPromises();
    expect(document.activeElement?.id).toBe('first');

    document.querySelector<HTMLElement>('#second')?.focus();
    count.value += 1;
    await flushPromises();

    expect(document.activeElement?.id).toBe('second');

    wrapper.unmount();
  });
});
