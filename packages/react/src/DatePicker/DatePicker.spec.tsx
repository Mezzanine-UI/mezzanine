/* global document */
import moment from 'moment';
import { flushSync } from 'react-dom';
import CalendarMethodsMoment from '@mezzanine-ui/core/calendarMethodsMoment';
import {
  cleanup,
  cleanupHook,
  fireEvent,
  render,
  waitFor,
  act,
} from '../../__test-utils__';
import {
  describeForwardRefToHTMLElement,
  describeHostElementClassNameAppendable,
} from '../../__test-utils__/common';
import { CalendarConfigProvider } from '../Calendar';
import Modal from '../Modal';
import DatePicker, { DatePickerProps } from '.';

describe('<DatePicker />', () => {
  afterEach(() => {
    cleanup();
    cleanupHook();
  });

  describeForwardRefToHTMLElement(HTMLDivElement, (ref) =>
    render(
      <CalendarConfigProvider methods={CalendarMethodsMoment}>
        <DatePicker ref={ref} />
      </CalendarConfigProvider>,
    ),
  );

  describeHostElementClassNameAppendable('foo', (className) =>
    render(
      <CalendarConfigProvider methods={CalendarMethodsMoment}>
        <DatePicker className={className} />
      </CalendarConfigProvider>,
    ),
  );

  describe('calendar toggle', () => {
    it('should open calendar when input focused', async () => {
      const { getHostHTMLElement } = render(
        <CalendarConfigProvider methods={CalendarMethodsMoment}>
          <DatePicker />
        </CalendarConfigProvider>,
      );

      const element = getHostHTMLElement();
      const [inputElement] = element.getElementsByTagName('input');

      expect(inputElement).toBeInstanceOf(HTMLInputElement);
      expect(document.querySelector('.mzn-calendar')).toBe(null);

      await waitFor(() => {
        fireEvent.focus(inputElement);
      });

      await waitFor(() => {
        expect(document.querySelector('.mzn-calendar')).toBeInstanceOf(
          HTMLDivElement,
        );
      });
    });

    it('should not open calendar if readOnly', async () => {
      const { getHostHTMLElement } = render(
        <CalendarConfigProvider methods={CalendarMethodsMoment}>
          <DatePicker readOnly />
        </CalendarConfigProvider>,
      );

      const element = getHostHTMLElement();
      const [inputElement] = element.getElementsByTagName('input');

      expect(inputElement).toBeInstanceOf(HTMLInputElement);

      await waitFor(() => {
        fireEvent.click(inputElement);
      });

      expect(document.querySelector('.mzn-calendar')).toBe(null);
    });

    it('should toggle calendar when icon clicked', async () => {
      jest.useFakeTimers();

      const { getHostHTMLElement } = render(
        <CalendarConfigProvider methods={CalendarMethodsMoment}>
          <DatePicker />
        </CalendarConfigProvider>,
      );

      const element = getHostHTMLElement();
      const iconElement = element.querySelector('[data-icon-name="calendar"]');

      expect(iconElement).toBeInstanceOf(HTMLElement);

      await waitFor(() => {
        fireEvent.click(iconElement!);
      });

      await waitFor(() => {
        expect(document.querySelector('.mzn-calendar')).toBeInstanceOf(
          HTMLDivElement,
        );
      });

      await waitFor(() => {
        fireEvent.click(iconElement!);
      });

      act(() => {
        jest.runAllTimers();
      });

      await waitFor(() => {
        expect(document.querySelector('.mzn-calendar')).toBe(null);
      });

      jest.useRealTimers();
    });

    it('should close calendar when escape key down', async () => {
      jest.useFakeTimers();

      const { getHostHTMLElement } = render(
        <CalendarConfigProvider methods={CalendarMethodsMoment}>
          <DatePicker />
        </CalendarConfigProvider>,
      );

      const element = getHostHTMLElement();
      const [inputElement] = element.getElementsByTagName('input');

      await waitFor(() => {
        fireEvent.focus(inputElement!);
      });

      await waitFor(() => {
        expect(document.querySelector('.mzn-calendar')).toBeInstanceOf(
          HTMLDivElement,
        );
      });

      await waitFor(() => {
        fireEvent.keyDown(document, { key: 'Escape' });
      });

      act(() => {
        jest.runAllTimers();
      });

      await waitFor(() => {
        expect(document.querySelector('.mzn-calendar')).toBe(null);
      });

      jest.useRealTimers();
    });

    it('should stay open when the click that focuses the input reaches document afterwards', async () => {
      const onCalendarToggle = jest.fn();
      const { getHostHTMLElement } = render(
        <CalendarConfigProvider methods={CalendarMethodsMoment}>
          <button
            onClick={() => {
              // A real click lets React render before it reaches document.
              flushSync(() => {
                document.querySelector('input')?.focus();
              });
            }}
            type="button"
          >
            focus the picker
          </button>
          <DatePicker onCalendarToggle={onCalendarToggle} />
        </CalendarConfigProvider>,
      );

      const button = getHostHTMLElement();

      expect(button).toBeInstanceOf(HTMLButtonElement);

      // The picker opens while this click is still being dispatched, like a
      // Modal that focuses its first field when the click opens it.
      await act(async () => {
        fireEvent.click(button);
      });

      expect(onCalendarToggle).toHaveBeenLastCalledWith(true);
      expect(onCalendarToggle).not.toHaveBeenCalledWith(false);
    });

    it('should open from the icon while the input is focused and the calendar is closed', async () => {
      const onCalendarToggle = jest.fn();
      const { container } = render(
        <CalendarConfigProvider methods={CalendarMethodsMoment}>
          <DatePicker onCalendarToggle={onCalendarToggle} />
        </CalendarConfigProvider>,
      );

      const inputElement = container.querySelector('input')!;
      const iconElement = container.querySelector(
        '[data-icon-name="calendar"]',
      )!;

      await act(async () => {
        inputElement.focus();
      });

      const calendarButton = document.querySelector<HTMLButtonElement>(
        '.mzn-calendar button',
      )!;

      // Escape inside the calendar leaves the input focused and the calendar closed.
      calendarButton.focus();
      await act(async () => {
        fireEvent.keyDown(calendarButton, { key: 'Escape' });
      });
      await waitFor(() => {
        expect(document.querySelector('.mzn-calendar')).toBe(null);
      });
      expect(document.activeElement).toBe(inputElement);

      // Pressing the mouse on the icon blurs the input before the click lands.
      onCalendarToggle.mockClear();
      await act(async () => {
        inputElement.blur();
      });

      expect(onCalendarToggle).not.toHaveBeenCalledWith(true);

      await act(async () => {
        fireEvent.click(iconElement);
      });

      expect(onCalendarToggle).toHaveBeenLastCalledWith(true);
    });

    it('should close from the icon while the input is focused and the calendar is open', async () => {
      const onCalendarToggle = jest.fn();
      const { container } = render(
        <CalendarConfigProvider methods={CalendarMethodsMoment}>
          <DatePicker onCalendarToggle={onCalendarToggle} />
        </CalendarConfigProvider>,
      );

      const inputElement = container.querySelector('input')!;
      const iconElement = container.querySelector(
        '[data-icon-name="calendar"]',
      )!;

      await act(async () => {
        inputElement.focus();
      });

      expect(onCalendarToggle).toHaveBeenLastCalledWith(true);

      // Pressing the mouse on the icon blurs the input before the click lands.
      onCalendarToggle.mockClear();
      await act(async () => {
        inputElement.blur();
      });

      expect(onCalendarToggle).not.toHaveBeenCalled();

      await act(async () => {
        fireEvent.click(iconElement);
      });

      expect(onCalendarToggle).toHaveBeenLastCalledWith(false);
    });

    describe('inside a Modal (#549)', () => {
      const getCalendar = () => document.querySelector('.mzn-calendar');

      // Modal portals to document.body, so the render container stays empty.
      async function renderOpenedInModal() {
        const onModalClose = jest.fn();

        render(
          <CalendarConfigProvider methods={CalendarMethodsMoment}>
            <Modal modalType="standard" onClose={onModalClose} open>
              <DatePicker />
            </Modal>
          </CalendarConfigProvider>,
        );

        const inputElement =
          document.querySelector<HTMLInputElement>('.mzn-modal input')!;

        await act(async () => {
          fireEvent.focus(inputElement);
        });

        await waitFor(() => {
          expect(getCalendar()).toBeInstanceOf(HTMLDivElement);
        });

        return { inputElement, onModalClose };
      }

      it('should close only the calendar on the first Escape, then the Modal on the second', async () => {
        const { inputElement, onModalClose } = await renderOpenedInModal();

        await act(async () => {
          fireEvent.keyDown(inputElement, { key: 'Escape' });
        });

        expect(onModalClose).not.toHaveBeenCalled();
        await waitFor(() => {
          expect(getCalendar()).toBe(null);
        });

        await act(async () => {
          fireEvent.keyDown(inputElement, { key: 'Escape' });
        });

        expect(onModalClose).toHaveBeenCalledTimes(1);
      });

      it('should close the calendar and keep the Modal open when Escape is pressed inside the calendar', async () => {
        const { inputElement, onModalClose } = await renderOpenedInModal();
        const calendarButton = getCalendar()!.querySelector('button')!;

        calendarButton.focus();

        await act(async () => {
          fireEvent.keyDown(calendarButton, { key: 'Escape' });
        });

        expect(onModalClose).not.toHaveBeenCalled();
        expect(document.activeElement).toBe(inputElement);
        await waitFor(() => {
          expect(getCalendar()).toBe(null);
        });
      });

      it('should leave Tab inside the calendar to the browser instead of the Modal focus trap', async () => {
        const { inputElement } = await renderOpenedInModal();
        const [, secondButton] = Array.from(
          getCalendar()!.querySelectorAll('button'),
        );

        secondButton.focus();

        const notPrevented = fireEvent.keyDown(secondButton, { key: 'Tab' });

        // The calendar is portalled out of the dialog, so the trap would take
        // this for escaped focus and send it back to the input.
        expect(notPrevented).toBe(true);
        expect(document.activeElement).toBe(secondButton);
        expect(document.activeElement).not.toBe(inputElement);
      });

      it('should keep the Modal open when Escape is pressed while focus rests on body', async () => {
        const { onModalClose } = await renderOpenedInModal();

        await act(async () => {
          fireEvent.keyDown(document.body, { key: 'Escape' });
        });

        expect(onModalClose).not.toHaveBeenCalled();
        await waitFor(() => {
          expect(getCalendar()).toBe(null);
        });
      });
    });

    it('should redirect focus into calendar when tab key down from input', async () => {
      const { getHostHTMLElement } = render(
        <CalendarConfigProvider methods={CalendarMethodsMoment}>
          <DatePicker />
        </CalendarConfigProvider>,
      );

      const element = getHostHTMLElement();
      const [inputElement] = element.getElementsByTagName('input');

      act(() => {
        fireEvent.focus(inputElement!);
      });

      await waitFor(() => {
        expect(document.querySelector('.mzn-calendar')).toBeInstanceOf(
          HTMLDivElement,
        );
      });

      act(() => {
        inputElement.focus();
      });

      act(() => {
        fireEvent.keyDown(inputElement, { key: 'Tab' });
      });

      await waitFor(() => {
        expect(document.querySelector('.mzn-calendar')).toBeInstanceOf(
          HTMLDivElement,
        );
        const popper = document.querySelector('.mzn-calendar');
        expect(popper?.contains(document.activeElement)).toBe(true);
      });
    });

    it('should close calendar when shift+tab key down from input', async () => {
      const { getHostHTMLElement } = render(
        <CalendarConfigProvider methods={CalendarMethodsMoment}>
          <DatePicker />
        </CalendarConfigProvider>,
      );

      const element = getHostHTMLElement();
      const [inputElement] = element.getElementsByTagName('input');

      act(() => {
        fireEvent.focus(inputElement!);
      });

      await waitFor(() => {
        expect(document.querySelector('.mzn-calendar')).toBeInstanceOf(
          HTMLDivElement,
        );
      });

      act(() => {
        inputElement.focus();
      });

      act(() => {
        fireEvent.keyDown(inputElement, { key: 'Tab', shiftKey: true });
      });

      await waitFor(() => {
        expect(document.querySelector('.mzn-calendar')).toBe(null);
      });
    });

    describe('prop: onCalendarToggle', () => {
      it('should get open state in its argument', async () => {
        const onCalendarToggle = jest.fn();
        const { getHostHTMLElement } = render(
          <CalendarConfigProvider methods={CalendarMethodsMoment}>
            <DatePicker onCalendarToggle={onCalendarToggle} />
          </CalendarConfigProvider>,
        );

        const element = getHostHTMLElement();
        const [inputElement] = element.getElementsByTagName('input');

        await waitFor(() => {
          fireEvent.focus(inputElement!);
        });

        await waitFor(() => {
          expect(onCalendarToggle).toHaveBeenCalledWith(true);
        });

        onCalendarToggle.mockClear();

        await waitFor(() => {
          fireEvent.keyDown(document, { key: 'Escape' });
        });

        await waitFor(() => {
          expect(onCalendarToggle).toHaveBeenCalledWith(false);
        });
      });

      it('should not be invoked if readOnly', async () => {
        const onCalendarToggle = jest.fn();
        const { getHostHTMLElement } = render(
          <CalendarConfigProvider methods={CalendarMethodsMoment}>
            <DatePicker
              referenceDate={moment().format('YYYY-MM-DD')}
              onCalendarToggle={onCalendarToggle}
              readOnly
            />
          </CalendarConfigProvider>,
        );

        const element = getHostHTMLElement();
        const [inputElement] = element.getElementsByTagName('input');

        await waitFor(() => {
          fireEvent.click(inputElement!);
        });

        expect(onCalendarToggle).toHaveBeenCalledTimes(0);
      });
    });
  });

  describe('calendar picking', () => {
    it('should update input value', async () => {
      const referenceDate = '2021-10-20';
      const { getHostHTMLElement, getByText: getByTextWithHostElement } =
        render(
          <CalendarConfigProvider methods={CalendarMethodsMoment}>
            <DatePicker referenceDate={referenceDate} />
          </CalendarConfigProvider>,
        );

      const element = getHostHTMLElement();
      const [inputElement] = element.getElementsByTagName('input');

      await waitFor(() => {
        fireEvent.focus(inputElement);
      });

      await waitFor(() => {
        expect(document.querySelector('.mzn-calendar')).toBeInstanceOf(
          HTMLDivElement,
        );
      });

      const cellElement = getByTextWithHostElement('15');

      await waitFor(() => {
        fireEvent.click(cellElement);
      });

      await waitFor(() => {
        expect(inputElement.value).toBe('2021-10-15');
      });
    });
  });

  describe('guard value string format', () => {
    it('should clear input values when blurred if it does not match the date format', async () => {
      const { getHostHTMLElement } = render(
        <CalendarConfigProvider methods={CalendarMethodsMoment}>
          <DatePicker />
        </CalendarConfigProvider>,
      );

      const element = getHostHTMLElement();
      const [inputElement] = element.getElementsByTagName('input');

      await waitFor(() => {
        fireEvent.change(inputElement!, { target: { value: 'foo' } });
      });

      await waitFor(() => {
        fireEvent.blur(inputElement!);
      });

      expect(inputElement.value).toBe('');
    });
  });

  describe('prop: onChange', () => {
    it('should be invoked when click away', async () => {
      const onChange = jest.fn();
      const { getHostHTMLElement } = render(
        <CalendarConfigProvider methods={CalendarMethodsMoment}>
          <DatePicker onChange={onChange} />
        </CalendarConfigProvider>,
      );

      const element = getHostHTMLElement();
      const [inputElement] = element.getElementsByTagName('input');

      await waitFor(() => {
        fireEvent.focus(inputElement!);
      });

      await waitFor(() => {
        fireEvent.click(document.body);
      });

      expect(onChange).toHaveBeenCalledTimes(1);
    });

    it('should be invoked when calendar date is selected', async () => {
      const onChange = jest.fn();
      const referenceDate = '2021-10-20';
      const { getHostHTMLElement, getByText: getByTextWithHostElement } =
        render(
          <CalendarConfigProvider methods={CalendarMethodsMoment}>
            <DatePicker onChange={onChange} referenceDate={referenceDate} />
          </CalendarConfigProvider>,
        );

      const element = getHostHTMLElement();
      const [inputElement] = element.getElementsByTagName('input');

      await waitFor(() => {
        fireEvent.focus(inputElement!);
      });

      await waitFor(() => {
        expect(document.querySelector('.mzn-calendar')).toBeInstanceOf(
          HTMLDivElement,
        );
      });

      const cellElement = getByTextWithHostElement('15');

      await waitFor(() => {
        fireEvent.click(cellElement);
      });

      await waitFor(() => {
        expect(onChange).toHaveBeenCalledTimes(1);
      });
    });

    it('should be invoked when calendar cell clicked', async () => {
      const onChange = jest.fn();
      const { getHostHTMLElement, getByText: getByTextWithHostElement } =
        render(
          <CalendarConfigProvider methods={CalendarMethodsMoment}>
            <DatePicker onChange={onChange} />
          </CalendarConfigProvider>,
        );

      const element = getHostHTMLElement();
      const [inputElement] = element.getElementsByTagName('input');

      await waitFor(() => {
        fireEvent.focus(inputElement!);
      });

      await waitFor(() => {
        expect(document.querySelector('.mzn-calendar')).toBeInstanceOf(
          HTMLDivElement,
        );
      });

      const testCellElement = getByTextWithHostElement('15');

      await waitFor(() => {
        fireEvent.click(testCellElement!);
      });

      await waitFor(() => {
        expect(onChange).toHaveBeenCalledTimes(1);
      });
    });

    it('should be invoked when using tab to remove focus', async () => {
      const onChange = jest.fn();
      const { getHostHTMLElement } = render(
        <>
          <CalendarConfigProvider methods={CalendarMethodsMoment}>
            <DatePicker onChange={onChange} />
          </CalendarConfigProvider>
          <input />
        </>,
      );

      const element = getHostHTMLElement();
      const [inputElement] = element.getElementsByTagName('input');

      await waitFor(() => {
        fireEvent.focus(inputElement!);
      });

      await waitFor(() => {
        fireEvent.change(inputElement!, { target: { value: '2021-10-20' } });
      });

      await waitFor(() => {
        inputElement.focus();
        fireEvent.keyDown(inputElement, { key: 'Tab', shiftKey: true });
      });

      await waitFor(() => {
        expect(onChange).toHaveBeenCalledTimes(1);
      });
    });
  });

  describe('prop: clearable', () => {
    it('should clear input value when clear button clicked', async () => {
      const referenceDate = '2021-10-20';
      const { getHostHTMLElement, getByText: getByTextWithHostElement } =
        render(
          <CalendarConfigProvider methods={CalendarMethodsMoment}>
            <DatePicker clearable referenceDate={referenceDate} />
          </CalendarConfigProvider>,
        );

      const element = getHostHTMLElement();
      const [inputElement] = element.getElementsByTagName('input');

      // Select a date first
      await waitFor(() => {
        fireEvent.focus(inputElement!);
      });

      await waitFor(() => {
        expect(document.querySelector('.mzn-calendar')).toBeInstanceOf(
          HTMLDivElement,
        );
      });

      const cellElement = getByTextWithHostElement('15');

      await waitFor(() => {
        fireEvent.click(cellElement);
      });

      await waitFor(() => {
        expect(inputElement.value).toBeTruthy();
      });

      // Now clear it
      await waitFor(() => {
        fireEvent.focus(inputElement!);

        const clearButton = element.querySelector('button[aria-label="Close"]');

        expect(clearButton).toBeInstanceOf(HTMLButtonElement);
        fireEvent.click(clearButton!);
      });

      await waitFor(() => {
        expect(inputElement.value).toBe('');
      });
    });

    it('should invoke onChange with undefined when clear button clicked', async () => {
      const onChange = jest.fn();
      const referenceDate = '2021-10-20';
      const { getHostHTMLElement, getByText: getByTextWithHostElement } =
        render(
          <CalendarConfigProvider methods={CalendarMethodsMoment}>
            <DatePicker
              onChange={onChange}
              clearable
              referenceDate={referenceDate}
            />
          </CalendarConfigProvider>,
        );

      const element = getHostHTMLElement();
      const [inputElement] = element.getElementsByTagName('input');

      // Select a date first
      await waitFor(() => {
        fireEvent.focus(inputElement!);
      });

      await waitFor(() => {
        expect(document.querySelector('.mzn-calendar')).toBeInstanceOf(
          HTMLDivElement,
        );
      });

      const cellElement = getByTextWithHostElement('15');

      await waitFor(() => {
        fireEvent.click(cellElement);
      });

      await waitFor(() => {
        expect(onChange).toHaveBeenCalledTimes(1);
      });

      onChange.mockClear();

      // Now clear it
      await waitFor(() => {
        fireEvent.focus(inputElement!);

        const clearButton = element.querySelector('button[aria-label="Close"]');

        fireEvent.click(clearButton!);
      });

      await waitFor(() => {
        expect(onChange).toHaveBeenCalledTimes(1);
        expect(onChange).toHaveBeenCalledWith(undefined);
      });
    });
  });

  describe('prop: inputProps', () => {
    it('should bind focus and blur events to input element', async () => {
      const onBlur = jest.fn();
      const onFocus = jest.fn();
      const inputProps: DatePickerProps['inputProps'] = {
        onBlur,
        onFocus,
      };

      const { getHostHTMLElement } = render(
        <CalendarConfigProvider methods={CalendarMethodsMoment}>
          <DatePicker inputProps={inputProps} />
        </CalendarConfigProvider>,
      );

      const element = getHostHTMLElement();
      const [inputElement] = element.getElementsByTagName('input');

      await waitFor(() => {
        fireEvent.focus(inputElement!);
      });

      expect(onFocus).toHaveBeenCalledTimes(1);

      await waitFor(() => {
        fireEvent.blur(inputElement!);
      });

      expect(onBlur).toHaveBeenCalledTimes(1);
    });
  });

  describe('prop: referenceDate', () => {
    it('should use pass-in referenceDate as initial referenceDate', async () => {
      const referenceDate = '2021-10-20';

      const { getHostHTMLElement } = render(
        <CalendarConfigProvider methods={CalendarMethodsMoment}>
          <DatePicker referenceDate={referenceDate} />
        </CalendarConfigProvider>,
      );

      const element = getHostHTMLElement();
      const [inputElement] = element.getElementsByTagName('input');

      await waitFor(() => {
        fireEvent.focus(inputElement);
      });

      await waitFor(() => {
        const [calendarElement] =
          document.getElementsByClassName('mzn-calendar');
        const monthButton = calendarElement.querySelector(
          '.mzn-calendar-controls__main button',
        );
        const yearButton = calendarElement.querySelectorAll(
          '.mzn-calendar-controls__main button',
        )[1];

        expect(monthButton?.textContent).toBe('Oct');
        expect(yearButton?.textContent).toBe('2021');
      });
    });

    it('should use defaultValue as referenceDate if referenceDate prop is not provided', async () => {
      const defaultValue = '2021-10-20';

      const { getHostHTMLElement } = render(
        <CalendarConfigProvider methods={CalendarMethodsMoment}>
          <DatePicker defaultValue={defaultValue} />
        </CalendarConfigProvider>,
      );

      const element = getHostHTMLElement();
      const [inputElement] = element.getElementsByTagName('input');

      await waitFor(() => {
        fireEvent.focus(inputElement);
      });

      await waitFor(() => {
        const [calendarElement] =
          document.getElementsByClassName('mzn-calendar');
        const monthButton = calendarElement.querySelector(
          '.mzn-calendar-controls__main button',
        );
        const yearButton = calendarElement.querySelectorAll(
          '.mzn-calendar-controls__main button',
        )[1];

        expect(monthButton?.textContent).toBe('Oct');
        expect(yearButton?.textContent).toBe('2021');
      });
    });

    it('should by default set to today', async () => {
      const { getMonthShortName, getYear } = CalendarMethodsMoment;
      const { getHostHTMLElement } = render(
        <CalendarConfigProvider methods={CalendarMethodsMoment}>
          <DatePicker />
        </CalendarConfigProvider>,
      );

      const element = getHostHTMLElement();
      const [inputElement] = element.getElementsByTagName('input');

      await waitFor(() => {
        fireEvent.focus(inputElement);
      });

      await waitFor(() => {
        const [calendarElement] =
          document.getElementsByClassName('mzn-calendar');
        const monthButton = calendarElement.querySelector(
          '.mzn-calendar-controls__main button',
        );
        const yearButton = calendarElement.querySelectorAll(
          '.mzn-calendar-controls__main button',
        )[1];

        expect(monthButton?.textContent).toBe(
          getMonthShortName(moment().month(), 'en-us'),
        );
        expect(yearButton?.textContent).toBe(
          getYear(moment().format('YYYY-MM-DD')).toString(),
        );
      });
    });
  });

  it('should report the hovered date and the pointer leaving the calendar', async () => {
    const onHover = jest.fn();
    const onLeave = jest.fn();
    const error = jest.spyOn(console, 'error').mockImplementation(() => {});
    const { getHostHTMLElement } = render(
      <CalendarConfigProvider methods={CalendarMethodsMoment}>
        <DatePicker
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
