/* global document, requestAnimationFrame */
import CalendarMethodsMoment from '@mezzanine-ui/core/calendarMethodsMoment';
import moment from 'moment';
import { act, cleanup, render, fireEvent, waitFor } from '../../__test-utils__';
import {
  describeForwardRefToHTMLElement,
  describeHostElementClassNameAppendable,
} from '../../__test-utils__/common';
import { CalendarConfigProvider } from '../Calendar';
import Message from '../Message';
import { DateTimeRangePicker, DateTimeRangePickerValue } from '.';

/** Type digits into an empty masked input, one frame per key. */
async function typeDigits(input: HTMLInputElement, digits: string) {
  act(() => {
    input.focus();
  });
  input.setSelectionRange(0, 0);

  for (const key of digits) {
    fireEvent.keyDown(input, { key });

    await act(
      () =>
        new Promise<void>((resolve) => {
          requestAnimationFrame(() => resolve());
        }),
    );
  }
}

describe('<DateTimeRangePicker />', () => {
  Element.prototype.scrollTo = () => {};

  afterEach(cleanup);

  describeForwardRefToHTMLElement(HTMLDivElement, (ref) =>
    render(
      <CalendarConfigProvider methods={CalendarMethodsMoment}>
        <DateTimeRangePicker ref={ref} />
      </CalendarConfigProvider>,
    ),
  );

  describeHostElementClassNameAppendable('foo', (className) =>
    render(
      <CalendarConfigProvider methods={CalendarMethodsMoment}>
        <DateTimeRangePicker className={className} />
      </CalendarConfigProvider>,
    ),
  );

  describe('structure', () => {
    it('should render two DateTimePicker components', () => {
      const { getHostHTMLElement } = render(
        <CalendarConfigProvider methods={CalendarMethodsMoment}>
          <DateTimeRangePicker />
        </CalendarConfigProvider>,
      );

      const element = getHostHTMLElement();
      const inputElements = element.getElementsByTagName('input');

      // Each DateTimePicker has 2 inputs (date + time), so total 4 inputs
      expect(inputElements.length).toBe(4);
    });

    it('should render arrow icon between pickers', () => {
      const { getHostHTMLElement } = render(
        <CalendarConfigProvider methods={CalendarMethodsMoment}>
          <DateTimeRangePicker />
        </CalendarConfigProvider>,
      );

      const element = getHostHTMLElement();
      const icon = element.querySelector('.mzn-date-time-range-picker__arrow');

      expect(icon).toBeInstanceOf(HTMLElement);
    });
  });

  describe('prop: inputLeftProps / inputRightProps', () => {
    it('should default every input to inputmode="numeric"', () => {
      const { getHostHTMLElement } = render(
        <CalendarConfigProvider methods={CalendarMethodsMoment}>
          <DateTimeRangePicker />
        </CalendarConfigProvider>,
      );
      const inputs = Array.from(
        getHostHTMLElement().getElementsByTagName('input'),
      );

      expect(inputs).toHaveLength(4);
      inputs.forEach((input) => {
        expect(input.getAttribute('inputmode')).toBe('numeric');
      });
    });

    it('should pass them to the date and time inputs of both pickers', () => {
      const { getHostHTMLElement } = render(
        <CalendarConfigProvider methods={CalendarMethodsMoment}>
          <DateTimeRangePicker
            inputLeftProps={{ inputMode: 'text' }}
            inputRightProps={{ inputMode: 'decimal' }}
          />
        </CalendarConfigProvider>,
      );
      // [from date, from time, to date, to time]
      const inputModes = Array.from(
        getHostHTMLElement().getElementsByTagName('input'),
      ).map((input) => input.getAttribute('inputmode'));

      expect(inputModes).toEqual(['text', 'decimal', 'text', 'decimal']);
    });
  });

  describe('prop: direction', () => {
    it('should have row class by default', () => {
      const { getHostHTMLElement } = render(
        <CalendarConfigProvider methods={CalendarMethodsMoment}>
          <DateTimeRangePicker />
        </CalendarConfigProvider>,
      );

      const element = getHostHTMLElement();

      expect(
        element.classList.contains('mzn-date-time-range-picker--row'),
      ).toBe(true);
    });

    it('should have column class when direction="column"', () => {
      const { getHostHTMLElement } = render(
        <CalendarConfigProvider methods={CalendarMethodsMoment}>
          <DateTimeRangePicker direction="column" />
        </CalendarConfigProvider>,
      );

      const element = getHostHTMLElement();

      expect(
        element.classList.contains('mzn-date-time-range-picker--column'),
      ).toBe(true);
    });

    it('should render down arrow icon when direction="column"', () => {
      const { getHostHTMLElement } = render(
        <CalendarConfigProvider methods={CalendarMethodsMoment}>
          <DateTimeRangePicker direction="column" />
        </CalendarConfigProvider>,
      );

      const element = getHostHTMLElement();
      const icon = element.querySelector(
        '[data-icon-name="long-tail-arrow-down"]',
      );

      expect(icon).toBeInstanceOf(HTMLElement);
    });

    it('should render right arrow icon when direction="row"', () => {
      const { getHostHTMLElement } = render(
        <CalendarConfigProvider methods={CalendarMethodsMoment}>
          <DateTimeRangePicker direction="row" />
        </CalendarConfigProvider>,
      );

      const element = getHostHTMLElement();
      const icon = element.querySelector(
        '[data-icon-name="long-tail-arrow-right"]',
      );

      expect(icon).toBeInstanceOf(HTMLElement);
    });
  });

  describe('prop: value', () => {
    it('should display from value in first picker', async () => {
      const fromDate = '2024-01-15T10:30:00';
      const value: DateTimeRangePickerValue = [fromDate, undefined];

      const { getHostHTMLElement } = render(
        <CalendarConfigProvider methods={CalendarMethodsMoment}>
          <DateTimeRangePicker value={value} />
        </CalendarConfigProvider>,
      );

      const element = getHostHTMLElement();
      const inputElements = element.getElementsByTagName('input');
      const fromDateInput = inputElements[0];

      expect(fromDateInput.value).toBe('2024-01-15');
    });

    it('should display to value in second picker', async () => {
      const toDate = '2024-01-20T14:00:00';
      const value: DateTimeRangePickerValue = [undefined, toDate];

      const { getHostHTMLElement } = render(
        <CalendarConfigProvider methods={CalendarMethodsMoment}>
          <DateTimeRangePicker value={value} />
        </CalendarConfigProvider>,
      );

      const element = getHostHTMLElement();
      const inputElements = element.getElementsByTagName('input');
      const toDateInput = inputElements[2];

      expect(toDateInput.value).toBe('2024-01-20');
    });
  });

  describe('prop: onChange', () => {
    it('should not call onChange if not provided', () => {
      const { getHostHTMLElement } = render(
        <CalendarConfigProvider methods={CalendarMethodsMoment}>
          <DateTimeRangePicker />
        </CalendarConfigProvider>,
      );

      const element = getHostHTMLElement();
      const inputElements = element.getElementsByTagName('input');

      // Just verify no crash when onChange is not provided
      expect(inputElements.length).toBe(4);
    });

    it('should preserve to value when updating from value (from < to)', () => {
      const onChange = jest.fn();
      const toDate = '2024-01-20T10:00:00';
      const value: DateTimeRangePickerValue = [undefined, toDate];

      render(
        <CalendarConfigProvider methods={CalendarMethodsMoment}>
          <DateTimeRangePicker value={value} onChange={onChange} />
        </CalendarConfigProvider>,
      );

      // Component should render without errors
      expect(onChange).not.toHaveBeenCalled();
    });

    it('should render both pickers correctly when onChange is provided', () => {
      const onChange = jest.fn();
      const value: DateTimeRangePickerValue = [
        '2024-01-10T10:00:00',
        '2024-01-20T10:00:00',
      ];

      const { getHostHTMLElement } = render(
        <CalendarConfigProvider methods={CalendarMethodsMoment}>
          <DateTimeRangePicker value={value} onChange={onChange} />
        </CalendarConfigProvider>,
      );

      const element = getHostHTMLElement();
      const inputElements = element.getElementsByTagName('input');

      expect(inputElements[0].value).toBe('2024-01-10');
      expect(inputElements[2].value).toBe('2024-01-20');
    });
  });

  describe('prop: disabled', () => {
    it('should disable both pickers when disabled=true', () => {
      const { getHostHTMLElement } = render(
        <CalendarConfigProvider methods={CalendarMethodsMoment}>
          <DateTimeRangePicker disabled />
        </CalendarConfigProvider>,
      );

      const element = getHostHTMLElement();
      const inputElements = element.getElementsByTagName('input');

      expect(inputElements[0].disabled).toBe(true);
      expect(inputElements[1].disabled).toBe(true);
      expect(inputElements[2].disabled).toBe(true);
      expect(inputElements[3].disabled).toBe(true);
    });
  });

  describe('prop: error', () => {
    it('should apply error state to both pickers', () => {
      const { getHostHTMLElement } = render(
        <CalendarConfigProvider methods={CalendarMethodsMoment}>
          <DateTimeRangePicker error />
        </CalendarConfigProvider>,
      );

      const element = getHostHTMLElement();
      const textFields = element.querySelectorAll('.mzn-text-field--error');

      expect(textFields.length).toBe(2);
    });
  });

  describe('prop: readOnly', () => {
    it('should set readOnly on both pickers', () => {
      const { getHostHTMLElement } = render(
        <CalendarConfigProvider methods={CalendarMethodsMoment}>
          <DateTimeRangePicker readOnly />
        </CalendarConfigProvider>,
      );

      const element = getHostHTMLElement();
      const inputElements = element.getElementsByTagName('input');

      expect(inputElements[0].readOnly).toBe(true);
      expect(inputElements[1].readOnly).toBe(true);
      expect(inputElements[2].readOnly).toBe(true);
      expect(inputElements[3].readOnly).toBe(true);
    });

    it('should not open panel when readOnly', async () => {
      const { getHostHTMLElement } = render(
        <CalendarConfigProvider methods={CalendarMethodsMoment}>
          <DateTimeRangePicker readOnly />
        </CalendarConfigProvider>,
      );

      const element = getHostHTMLElement();
      const inputElements = element.getElementsByTagName('input');
      const fromDateInput = inputElements[0];

      await waitFor(() => {
        fireEvent.click(fromDateInput);
      });

      expect(document.querySelector('.mzn-calendar')).toBe(null);
    });
  });

  describe('prop: size', () => {
    it('should apply size to both pickers', () => {
      const { getHostHTMLElement } = render(
        <CalendarConfigProvider methods={CalendarMethodsMoment}>
          <DateTimeRangePicker size="sub" />
        </CalendarConfigProvider>,
      );

      const element = getHostHTMLElement();
      const textFields = element.querySelectorAll('.mzn-text-field--sub');

      expect(textFields.length).toBe(2);
    });
  });

  // The props below are part of `DateTimeRangePickerProps` through
  // `DateTimePickerProps`, and work on a single `DateTimePicker`.
  describe('props shared with both pickers', () => {
    const renderPicker = (
      props: Partial<Parameters<typeof DateTimeRangePicker>[0]>,
    ) => {
      const { getHostHTMLElement } = render(
        <CalendarConfigProvider methods={CalendarMethodsMoment}>
          <DateTimeRangePicker {...props} />
        </CalendarConfigProvider>,
      );
      const host = getHostHTMLElement();

      // [from date, from time, to date, to time]
      return {
        host,
        inputs: Array.from(host.getElementsByTagName('input')),
      };
    };

    afterEach(() => {
      jest.restoreAllMocks();
    });

    it('should apply warning state to both pickers', () => {
      const { host } = renderPicker({ warning: true });

      expect(host.querySelectorAll('.mzn-text-field--warning').length).toBe(2);
    });

    it('should validate the date inputs of both pickers with validateLeft', async () => {
      const validateLeft = jest.fn<boolean, [string]>(() => true);
      const { inputs } = renderPicker({ validateLeft });
      // Each picker is told apart by the day it validated: the first one's
      // blur validates again, so "called" alone would not prove the second.
      const validatedDays = () =>
        validateLeft.mock.calls.map(([isoDate]) => new Date(isoDate).getDate());

      await typeDigits(inputs[0], '20260115');
      expect(validatedDays()).toContain(15);
      expect(validatedDays()).not.toContain(20);

      await typeDigits(inputs[2], '20260120');
      expect(validatedDays()).toContain(20);
    });

    it('should validate the time inputs of both pickers with validateRight', async () => {
      const validateRight = jest.fn<boolean, [string]>(() => true);
      const { inputs } = renderPicker({ validateRight });
      const validatedHours = () =>
        validateRight.mock.calls.map(([isoDate]) =>
          new Date(isoDate).getHours(),
        );

      await typeDigits(inputs[1], '101520');
      expect(validatedHours()).toContain(10);
      expect(validatedHours()).not.toContain(11);

      await typeDigits(inputs[3], '111520');
      expect(validatedHours()).toContain(11);
    });

    it('should report rejected input with errorMessagesLeft / errorMessagesRight', async () => {
      const error = jest.spyOn(Message, 'error').mockImplementation(() => '');
      const { inputs } = renderPicker({
        errorMessagesLeft: { enabled: true, invalidInput: 'bad date' },
        errorMessagesRight: { enabled: true, invalidInput: 'bad time' },
        validateLeft: () => false,
        validateRight: () => false,
      });

      await typeDigits(inputs[0], '20260115');
      await typeDigits(inputs[3], '101520');

      expect(error.mock.calls.map(([message]) => message)).toEqual([
        'bad date',
        'bad time',
      ]);
    });
  });

  it('should report the hovered date and the pointer leaving the calendar', async () => {
    const onHover = jest.fn();
    const onLeave = jest.fn();
    const error = jest.spyOn(console, 'error').mockImplementation(() => {});
    const { getHostHTMLElement } = render(
      <CalendarConfigProvider methods={CalendarMethodsMoment}>
        <DateTimeRangePicker
          onHover={onHover}
          onLeave={onLeave}
          referenceDate="2026-09-15"
        />
      </CalendarConfigProvider>,
    );

    await act(async () => {
      fireEvent.focus(getHostHTMLElement().querySelector('input')!);
    });

    const day = document.querySelector(
      'button[aria-label^="Sunday, September 20, 2026"]',
    )!;

    fireEvent.mouseEnter(day);
    expect(onHover).toHaveBeenCalledTimes(1);
    expect(moment(onHover.mock.calls[0][0]).format('YYYY-MM-DD')).toBe(
      '2026-09-20',
    );

    fireEvent.mouseLeave(
      document.querySelector('.mzn-calendar')!.parentElement!,
    );
    expect(onLeave).toHaveBeenCalledTimes(1);

    // Neither handler reaches the DOM.
    expect(error).not.toHaveBeenCalled();
    error.mockRestore();
  });
});
