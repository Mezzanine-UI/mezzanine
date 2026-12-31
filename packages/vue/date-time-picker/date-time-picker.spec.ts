import { h, nextTick } from 'vue';
import { mount } from '@vue/test-utils';
import type { VueWrapper } from '@vue/test-utils';
import { calendarClasses } from '@mezzanine-ui/core/calendar';
import CalendarMethodsMoment from '@mezzanine-ui/core/calendarMethodsMoment';
import { pickerClasses } from '@mezzanine-ui/core/picker';
import { timePanelClasses } from '@mezzanine-ui/core/time-panel';
import moment from 'moment';
import MznCalendarConfigProvider from '../calendar/calendar-config-provider.vue';
import { initializePortals, resetPortals } from '../portal/portal-registry';
import MznDateTimePicker from './date-time-picker.vue';

const value = '2026-09-15T08:30:45.000Z';

/**
 * Pins the calendar to September 2026 for tests that pick a day by label.
 * Without it the calendar opens on today's month, and the day button the
 * test clicks only exists while the suite happens to run in September.
 */
const referenceDate = '2026-09-15';

function mountPicker(props: Record<string, unknown> = {}): VueWrapper {
  return mount(MznCalendarConfigProvider, {
    attachTo: document.body,
    props: { locale: 'en-US', methods: CalendarMethodsMoment },
    slots: { default: () => h(MznDateTimePicker, props) },
  });
}

const calendarPanel = () =>
  document.body.querySelector(
    `.mzn-input-trigger-popper:not([inert]) .${calendarClasses.host}`,
  );

const timePanel = () =>
  document.body.querySelector(
    `.mzn-input-trigger-popper:not([inert]) .${timePanelClasses.host}`,
  );

const dayButton = (label: string) =>
  document.body.querySelector(
    `button[aria-label^="${label}"]`,
  ) as HTMLButtonElement | null;

const displays = (wrapper: VueWrapper) =>
  wrapper
    .findAll(`.${pickerClasses.formattedInputDisplay}`)
    .map((display) => display.text());

const footerButtons = () =>
  Array.from(
    document.body.querySelectorAll(`.${calendarClasses.footerActions} button`),
  ) as HTMLButtonElement[];

describe('<MznDateTimePicker />', () => {
  beforeEach(() => {
    resetPortals();
    document.body.innerHTML = '';
    initializePortals();
  });

  afterEach(() => {
    resetPortals();
    document.body.innerHTML = '';
  });

  it('should render two inputs separated by a divider, with a calendar-time icon', () => {
    const wrapper = mountPicker();

    expect(wrapper.get(`.${pickerClasses.host}`).classes()).toContain(
      pickerClasses.hostDatetime,
    );
    expect(wrapper.find(`.${pickerClasses.separator}`).exists()).toBe(true);
    expect(
      wrapper
        .get('.mzn-text-field__suffix .mzn-icon')
        .attributes('data-icon-name'),
    ).toBe('calendar-time');
  });

  it('should show the warning state', () => {
    expect(mountPicker().find('.mzn-text-field--warning').exists()).toBe(false);
    expect(
      mountPicker({ warning: true }).find('.mzn-text-field--warning').exists(),
    ).toBe(true);
  });

  it('should split the value across the two inputs', () => {
    const wrapper = mountPicker({ value });

    expect(displays(wrapper)).toEqual([
      moment(value).format('YYYY-MM-DD'),
      moment(value).format('HH:mm:ss'),
    ]);
  });

  it('should drop the seconds from the time format when hideSecond is set', () => {
    const wrapper = mountPicker({ hideSecond: true, value });

    expect(displays(wrapper)[1]).toBe(moment(value).format('HH:mm'));
  });

  describe('panels', () => {
    it('should open the calendar from the left input and report the toggle', async () => {
      const onPanelToggle = vi.fn();
      const wrapper = mountPicker({ onPanelToggle });

      await wrapper.findAll('input')[0].trigger('focus');

      expect(calendarPanel()).not.toBeNull();
      expect(timePanel()).toBeNull();
      expect(onPanelToggle).toHaveBeenCalledWith(true, 'left');
    });

    it('should open the time panel from the right input', async () => {
      const onPanelToggle = vi.fn();
      const wrapper = mountPicker({ onPanelToggle });

      await wrapper.findAll('input')[1].trigger('focus');

      expect(timePanel()).not.toBeNull();
      expect(calendarPanel()).toBeNull();
      expect(onPanelToggle).toHaveBeenCalledWith(true, 'right');
    });

    it('should open neither panel when readOnly', async () => {
      const wrapper = mountPicker({ readOnly: true });

      await wrapper.findAll('input')[0].trigger('focus');
      await wrapper.findAll('input')[1].trigger('focus');

      expect(calendarPanel()).toBeNull();
      expect(timePanel()).toBeNull();
    });

    it('should close whatever is open from the icon', async () => {
      const wrapper = mountPicker();
      const icon = wrapper.get('.mzn-text-field__suffix .mzn-icon');

      await wrapper.findAll('input')[0].trigger('focus');
      expect(calendarPanel()).not.toBeNull();

      await icon.trigger('click');
      await nextTick();

      expect(calendarPanel()).toBeNull();
    });
  });

  describe('selection', () => {
    it('should emit change only once both halves are set', async () => {
      const onChange = vi.fn();
      const wrapper = mountPicker({ onChange, referenceDate });

      await wrapper.findAll('input')[0].trigger('focus');
      dayButton('Thursday, September 10, 2026')?.click();
      await nextTick();

      // No time yet, so nothing is emitted.
      expect(onChange).not.toHaveBeenCalled();

      await wrapper.findAll('input')[1].trigger('focus');
      (
        document.body.querySelectorAll(
          `.${timePanelClasses.column} .${timePanelClasses.columnButton}`,
        )[9] as HTMLButtonElement
      ).click();
      await nextTick();

      // The panel pick is pending until Ok.
      expect(onChange).not.toHaveBeenCalled();

      footerButtons()[1].click();
      await nextTick();

      const emitted = moment(onChange.mock.calls[0][0]);

      expect(emitted.format('YYYY-MM-DD')).toBe('2026-09-10');
      expect(emitted.hour()).toBe(9);
      expect(timePanel()).toBeNull();
    });

    it('should discard the pending time on Cancel', async () => {
      const onChange = vi.fn();
      const wrapper = mountPicker({ onChange, value });

      await wrapper.findAll('input')[1].trigger('focus');
      (
        document.body.querySelectorAll(
          `.${timePanelClasses.column} .${timePanelClasses.columnButton}`,
        )[9] as HTMLButtonElement
      ).click();
      await nextTick();

      footerButtons()[0].click();
      await nextTick();

      expect(onChange).not.toHaveBeenCalled();
      expect(displays(wrapper)[1]).toBe(moment(value).format('HH:mm:ss'));
      expect(timePanel()).toBeNull();
    });

    it('should move focus to the time input once a date is picked', async () => {
      const wrapper = mountPicker({ referenceDate });

      await wrapper.findAll('input')[0].trigger('focus');
      dayButton('Thursday, September 10, 2026')?.click();
      await new Promise((resolve) => {
        setTimeout(resolve, 0);
      });

      expect(document.activeElement).toBe(wrapper.findAll('input')[1].element);
    });

    it('should fill the empty time from a pasted ISO date', async () => {
      const wrapper = mountPicker();

      wrapper.findAll('input')[0].element.dispatchEvent(
        Object.assign(new Event('paste', { bubbles: true }), {
          clipboardData: { getData: () => value },
        }),
      );
      await nextTick();

      expect(displays(wrapper)).toEqual([
        moment(value).format('YYYY-MM-DD'),
        moment(value).format('HH:mm:ss'),
      ]);
    });

    it('should emit change when a pasted ISO date fills the empty time', async () => {
      const onChange = vi.fn();
      const wrapper = mountPicker({ onChange, referenceDate });
      const pasted = moment('2026-09-10 09:15:00').toISOString();

      await wrapper.findAll('input')[0].trigger('focus');
      dayButton('Thursday, September 10, 2026')?.click();
      await nextTick();

      expect(onChange).not.toHaveBeenCalled();

      wrapper.findAll('input')[0].element.dispatchEvent(
        Object.assign(new Event('paste', { bubbles: true }), {
          clipboardData: { getData: () => pasted },
        }),
      );
      await nextTick();

      expect(onChange).toHaveBeenCalledTimes(1);
      expect(moment(onChange.mock.calls[0][0]).format('YYYY-MM-DD HH:mm')).toBe(
        '2026-09-10 09:15',
      );
    });

    it('should emit undefined when cleared', async () => {
      const onChange = vi.fn();
      const onClear = vi.fn();
      const wrapper = mountPicker({ onChange, onClear, value });

      await wrapper.get(`.${pickerClasses.host}`).trigger('mouseenter');
      await wrapper.get('.mzn-clear-actions').trigger('click');

      expect(onChange).toHaveBeenCalledWith(undefined);
      expect(onClear).toHaveBeenCalledTimes(1);
      // Emptied inputs fall back to their native placeholders, which are the
      // two formats, and the segment display is dropped entirely.
      expect(displays(wrapper)).toEqual([]);
      expect(
        wrapper
          .findAll('input')
          .map((input) => input.attributes('placeholder')),
      ).toEqual(['YYYY-MM-DD', 'HH:mm:ss']);
    });
  });

  it('should report the hovered date and the pointer leaving the calendar', async () => {
    const onHover = vi.fn();
    const onLeave = vi.fn();
    const wrapper = mountPicker({ referenceDate, onHover, onLeave });

    await wrapper.get('input').trigger('focus');

    const day = document.body.querySelector(
      'button[aria-label^="Sunday, September 20, 2026"]',
    )!;

    day.dispatchEvent(new MouseEvent('mouseenter'));
    expect(onHover).toHaveBeenCalledTimes(1);

    document.body
      .querySelector('.mzn-calendar')!
      .parentElement!.dispatchEvent(new MouseEvent('mouseleave'));
    expect(onLeave).toHaveBeenCalledTimes(1);
  });

  it('should not declare the props and emits it decides itself', () => {
    const { emits, props } = MznDateTimePicker as unknown as {
      emits: string[];
      props: Record<string, unknown>;
    };

    for (const name of [
      'forceShowClearable',
      'hideSuffixWhenClearable',
      'hoverValueLeft',
    ]) {
      expect(props).not.toHaveProperty(name);
    }

    expect(emits).toContain('change');
    expect(emits).not.toContain('cancel');
    expect(emits).not.toContain('confirm');
  });

  it('should open on the month of its initial value', async () => {
    const wrapper = mountPicker({ value: '2024-03-10T00:00:00.000Z' });

    await wrapper.get('input').trigger('focus');

    expect(
      document.body.querySelector(
        'button[aria-label^="Sunday, March 10, 2024"]',
      ),
    ).not.toBeNull();
  });
});
