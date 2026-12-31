import { mount } from '@vue/test-utils';
import { defineComponent, ref } from 'vue';
import { usePickerDocumentEventClose } from '.';

const wait = (): Promise<void> =>
  new Promise((resolve) => {
    setTimeout(resolve, 10);
  });

describe('usePickerDocumentEventClose', () => {
  it.each([
    ['anchor', 0],
    ['inside', 0],
    ['outside', 1],
  ])(
    'should handle a click on the %s element, also when it is stopped',
    async (id, calls) => {
      const onChangeClose = vi.fn();
      const wrapper = mount(
        defineComponent({
          setup() {
            const anchorRef = ref<HTMLElement | null>(null);
            const popperRef = ref<HTMLElement | null>(null);

            usePickerDocumentEventClose({
              anchorRef,
              lastElementRefInFlow: anchorRef,
              onChangeClose,
              onClose: onChangeClose,
              open: ref(true),
              popperRef,
            });

            return { anchorRef, popperRef };
          },
          template: `
            <input id="anchor" ref="anchorRef" />
            <div ref="popperRef"><button id="inside" @click.stop /></div>
            <button id="outside" @click.stop />
          `,
        }),
        { attachTo: document.body },
      );

      await wait();
      document.querySelector<HTMLElement>(`#${id}`)?.click();
      await wait();

      expect(onChangeClose).toHaveBeenCalledTimes(calls);
      wrapper.unmount();
    },
  );
});
