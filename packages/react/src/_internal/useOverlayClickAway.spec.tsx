import { useRef, useState } from 'react';
import { act, cleanup, fireEvent, render } from '../../__test-utils__';
import CalendarMethodsMoment from '@mezzanine-ui/core/calendarMethodsMoment';
import AutoComplete from '../AutoComplete';
import { CalendarConfigProvider } from '../Calendar';
import Cascader from '../Cascader';
import DatePicker from '../DatePicker';
import DateRangePicker from '../DateRangePicker';
import DateTimePicker from '../DateTimePicker';
import { DateTimeRangePicker } from '../DateTimeRangePicker';
import Input from '../Input';
import MultipleDatePicker from '../MultipleDatePicker';
import OverflowTooltip from '../OverflowTooltip';
import Select from '../Select';
import TimePicker from '../TimePicker';
import TimeRangePicker from '../TimeRangePicker';
import { useOverlayClickAway } from './useOverlayClickAway';

function Overlay({ onClickAway }: { onClickAway?: VoidFunction }) {
  const [open, setOpen] = useState(true);
  const [step, setStep] = useState(0);
  const panelRef = useRef<HTMLDivElement>(null);

  useOverlayClickAway({
    enabled: open,
    isInside: (target) => Boolean(panelRef.current?.contains(target)),
    onClickAway: () => {
      onClickAway?.();
      setOpen(false);
    },
  });

  return (
    <>
      <button onClick={() => setOpen((prev) => !prev)} type="button">
        toggle
      </button>
      <button onClick={(event) => event.stopPropagation()} type="button">
        stopped
      </button>
      {open && (
        <div data-testid="panel" ref={panelRef}>
          <button
            key={step}
            onClick={(event) => {
              event.stopPropagation();
              setStep((prev) => prev + 1);
            }}
            type="button"
          >
            replaced
          </button>
        </div>
      )}
    </>
  );
}

describe('useOverlayClickAway', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    // jsdom does not implement it, and the time panel scrolls to its value.
    Element.prototype.scrollTo = jest.fn();
  });

  afterEach(() => {
    cleanup();
    jest.useRealTimers();
  });

  const click = (element: Element) => {
    fireEvent.click(element);
    act(() => {
      jest.advanceTimersByTime(0);
    });
  };

  it.each(['click', 'touchEnd'] as const)('should close on %s', (name) => {
    const onClickAway = jest.fn();
    const { queryByTestId } = render(<Overlay onClickAway={onClickAway} />);

    fireEvent[name](document.body);

    expect(queryByTestId('panel')).toBeNull();

    act(() => {
      jest.runOnlyPendingTimers();
    });

    expect(onClickAway).toHaveBeenCalledTimes(1);
  });

  it('should close on a click that is stopped', () => {
    const { getByText, queryByTestId } = render(<Overlay />);

    click(getByText('stopped'));

    expect(queryByTestId('panel')).toBeNull();
  });

  it('should stay open when the click replaces its own target', () => {
    const { getByText, queryByTestId } = render(<Overlay />);

    click(getByText('replaced'));

    expect(queryByTestId('panel')).not.toBeNull();
  });

  it('should let a button elsewhere toggle the overlay', () => {
    const { getByText, queryByTestId } = render(<Overlay />);

    click(getByText('toggle'));
    expect(queryByTestId('panel')).toBeNull();

    click(getByText('toggle'));
    expect(queryByTestId('panel')).not.toBeNull();
  });

  const options = [{ id: '1', name: 'Option 1' }];

  it.each([
    ['AutoComplete', <AutoComplete key="overlay" options={options} />],
    ['Cascader', <Cascader key="overlay" options={options} />],
    ['Select', <Select key="overlay" options={options} />],
  ])('should close %s on a click on another field', (_name, overlay) => {
    const { container } = render(
      <>
        {overlay}
        <Input placeholder="other" />
      </>,
    );
    const [field, other] =
      container.querySelectorAll<HTMLElement>('.mzn-text-field');
    const option = () =>
      Array.from(document.querySelectorAll('li, [role="option"]')).find(
        (element) => element.textContent?.includes('Option 1'),
      );

    act(() => field.querySelector('input')?.focus());
    click(field.querySelector('input')!);
    act(() => {
      jest.advanceTimersByTime(100);
    });
    expect(option()).toBeDefined();

    click(other);
    act(() => {
      jest.advanceTimersByTime(1000);
    });
    expect(option()).toBeUndefined();
  });

  const noDates: string[] = [];

  const pickers = [
    ['DatePicker', <DatePicker key="picker" />],
    ['DateRangePicker', <DateRangePicker key="picker" />],
    ['DateTimePicker', <DateTimePicker key="picker" />],
    ['DateTimeRangePicker', <DateTimeRangePicker key="picker" />],
    ['MultipleDatePicker', <MultipleDatePicker key="picker" value={noDates} />],
    ['TimePicker', <TimePicker key="picker" />],
    ['TimeRangePicker', <TimeRangePicker key="picker" />],
  ] as const;

  const panel = () =>
    document.querySelector('.mzn-input-trigger-popper:not([inert])');

  it.each(pickers)(
    'should keep %s open on clicks in its panel, each time it opens',
    (_name, picker) => {
      const { container } = render(
        <CalendarConfigProvider methods={CalendarMethodsMoment}>
          {picker}
        </CalendarConfigProvider>,
      );
      const input = container.querySelector('input')!;

      [1, 2].forEach(() => {
        act(() => input.focus());
        click(input);
        expect(panel()).not.toBeNull();

        click(panel()!.firstElementChild!);
        expect(panel()).not.toBeNull();

        act(() => input.blur());
        click(document.body);
        act(() => {
          jest.advanceTimersByTime(1000);
        });
        expect(panel()).toBeNull();
      });
    },
  );

  it('should keep a picker open when a tag is dismissed in an overflow tooltip', () => {
    const { container } = render(
      <CalendarConfigProvider methods={CalendarMethodsMoment}>
        <MultipleDatePicker value={noDates} />
        <OverflowTooltip
          anchor={null}
          onTagDismiss={jest.fn()}
          open
          tags={['2026-11-02']}
        />
      </CalendarConfigProvider>,
    );

    click(container.querySelector('input')!);
    click(document.querySelector('.mzn-overflow-tooltip button')!);

    expect(panel()).not.toBeNull();
  });
});
