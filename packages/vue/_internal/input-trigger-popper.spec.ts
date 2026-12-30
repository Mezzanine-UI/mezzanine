import { flushPromises, mount } from '@vue/test-utils';
import { resetPortals } from '../portal/portal-registry';
import type { InputTriggerPopperProps } from './input-trigger-popper.types';
import MznInputTriggerPopper from './input-trigger-popper.vue';

const popper = (): HTMLElement | null =>
  document.querySelector<HTMLElement>('.mzn-input-trigger-popper');

const render = async (props: InputTriggerPopperProps) => {
  const wrapper = mount(MznInputTriggerPopper, {
    attachTo: document.body,
    props,
    slots: { default: 'foo' },
  });

  await flushPromises();

  return wrapper;
};

describe('<MznInputTriggerPopper />', () => {
  let wrapper: Awaited<ReturnType<typeof render>> | undefined;

  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
  });

  afterEach(() => {
    wrapper?.unmount();
    resetPortals();
    document.body.innerHTML = '';
    vi.useRealTimers();
  });

  it('should fade in inside the portal', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});

    wrapper = await render({ open: false });

    expect(popper()).toBeNull();

    await wrapper.setProps({ open: true });
    await flushPromises();

    expect(popper()?.closest('#mzn-portal-container')).not.toBeNull();
    expect(popper()?.style.transition).toContain('opacity');
    expect(popper()?.style.opacity).toBe('1');
    expect(popper()?.hasAttribute('inert')).toBe(false);
    expect(warn).not.toHaveBeenCalled();

    warn.mockRestore();
  });

  it('should be inert while fading out and unmount afterwards', async () => {
    wrapper = await render({ open: true });
    vi.runAllTimers();

    await wrapper.setProps({ open: false });
    await flushPromises();

    expect(popper()?.hasAttribute('inert')).toBe(true);
    expect(popper()?.style.opacity).toBe('0');
    expect(popper()?.style.transition).toContain('opacity');

    vi.runAllTimers();
    await flushPromises();

    expect(popper()).toBeNull();
  });

  it('should stay mounted when reopened while fading out', async () => {
    wrapper = await render({ open: true });
    vi.runAllTimers();

    await wrapper.setProps({ open: false });
    vi.advanceTimersByTime(50);
    await wrapper.setProps({ open: true });
    vi.runAllTimers();
    await flushPromises();

    expect(popper()?.style.opacity).toBe('1');
    expect(popper()?.hasAttribute('inert')).toBe(false);
  });

  it('should take the timing from `fadeProps`', async () => {
    wrapper = await render({
      fadeProps: { duration: { enter: 40, exit: 80 }, easing: 'linear' },
      open: false,
    });

    await wrapper.setProps({ open: true });
    await flushPromises();

    expect(popper()?.style.transition).toContain('40ms');

    vi.runAllTimers();
    await wrapper.setProps({ open: false });
    await flushPromises();

    expect(popper()?.style.transition).toContain('80ms');

    vi.advanceTimersByTime(79);
    await flushPromises();
    expect(popper()).not.toBeNull();

    vi.advanceTimersByTime(1);
    await flushPromises();
    expect(popper()).toBeNull();
  });

  it('should not animate the first mount with `appear` false', async () => {
    wrapper = await render({ fadeProps: { appear: false }, open: true });

    expect(popper()?.style.transition).toBe('');
  });

  it('should follow `keepMount` and `lazyMount`', async () => {
    wrapper = await render({
      fadeProps: { keepMount: true, lazyMount: false },
      open: false,
    });

    expect(popper()?.style.opacity).toBe('0');
    expect(popper()?.hasAttribute('inert')).toBe(true);

    await wrapper.setProps({ open: true });
    vi.runAllTimers();
    await wrapper.setProps({ open: false });
    vi.runAllTimers();
    await flushPromises();

    expect(popper()).not.toBeNull();
  });
});
