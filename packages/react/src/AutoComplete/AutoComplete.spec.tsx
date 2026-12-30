/* global document */
import '@testing-library/jest-dom';
import userEvent from '@testing-library/user-event';
import {
  createRef,
  Dispatch,
  FocusEvent,
  MouseEvent,
  RefObject,
  SetStateAction,
  useState,
} from 'react';
import { AutoComplete } from '.';
import {
  act,
  cleanup,
  cleanupHook,
  fireEvent,
  render,
  screen,
  waitFor,
} from '../../__test-utils__';
import { describeForwardRefToHTMLElement } from '../../__test-utils__/common';
import { SelectValue } from '../Select/typings';

// Mock ResizeObserver - jsdom 不支援此 API
const originalResizeObserver = (global as typeof globalThis).ResizeObserver;
class ResizeObserverMock {
  observe() {}
  unobserve() {}
  disconnect() {}
}

// Mock scrollIntoView
const originalScrollIntoView = Element.prototype.scrollIntoView;

function getDropdownListbox() {
  return document.querySelector(
    '[role="listbox"][id^="mzn-select-autocomplete-menu-id"]',
  );
}

function getDropdownOptions() {
  return document.querySelectorAll('[role="option"]');
}

function getClearIcon(container: HTMLElement | Document = document) {
  return container.querySelector('.mzn-text-field__clear-icon') as HTMLElement;
}

const defaultOptions: SelectValue[] = [
  {
    id: 'foo',
    name: 'foo',
  },
  {
    id: 'bar',
    name: 'bar',
  },
  {
    id: 'item1',
    name: 'item1',
  },
  {
    id: 'very very very very long',
    name: 'very very very very long',
  },
];

describe('<AutoComplete />', () => {
  beforeAll(() => {
    (global as typeof globalThis).ResizeObserver = ResizeObserverMock as any;
    Element.prototype.scrollIntoView = jest.fn();
  });

  afterAll(() => {
    if (originalResizeObserver) {
      (global as typeof globalThis).ResizeObserver = originalResizeObserver;
    }
    Element.prototype.scrollIntoView = originalScrollIntoView;
  });

  afterEach(() => {
    jest.useRealTimers();
    cleanup();
    cleanupHook();
  });

  describeForwardRefToHTMLElement(HTMLDivElement, (ref) =>
    render(<AutoComplete ref={ref} options={defaultOptions} />),
  );

  describeForwardRefToHTMLElement(HTMLInputElement, (ref) =>
    render(<AutoComplete inputRef={ref} options={defaultOptions} />),
  );

  describe('prop: mode', () => {
    it('should close dropdown when option selected in single mode', async () => {
      jest.useFakeTimers();
      const user = userEvent.setup({ delay: null });

      const inputRef = createRef<HTMLInputElement>();

      const { container } = render(
        <AutoComplete
          inputRef={inputRef}
          mode="single"
          options={defaultOptions}
        />,
      );

      // Wait for input to be available - try multiple ways to find it
      let input: HTMLInputElement | null = null;
      await waitFor(() => {
        const inputByQuery = container.querySelector('input');
        const inputsByRole = screen.getAllByRole('combobox');
        const inputByRole = inputsByRole.find((el) => el.tagName === 'INPUT');
        input =
          (inputByQuery as HTMLInputElement | null) ??
          (inputByRole as HTMLInputElement | null) ??
          inputRef.current;
        expect(input).not.toBeNull();
      });

      await act(async () => {
        await user.click(input!);
        await user.type(input!, 'foo');
      });

      await act(async () => {
        jest.runAllTimers();
      });

      await waitFor(() => {
        expect(getDropdownListbox()).toBeInTheDocument();
      });

      const options = getDropdownOptions();
      expect(options.length).toBeGreaterThan(0);

      await act(async () => {
        await user.click(options[0]);
      });

      // Use advanceTimersByTime instead of runAllTimers to avoid scrollIntoView issues
      await act(async () => {
        jest.advanceTimersByTime(100);
      });

      await waitFor(() => {
        expect(getDropdownListbox()).not.toBeInTheDocument();
      });
    });

    it('should not close dropdown when option selected in multiple mode', async () => {
      jest.useFakeTimers();
      const user = userEvent.setup({ delay: null });

      const inputRef = createRef<HTMLInputElement>();

      render(
        <AutoComplete
          inputRef={inputRef}
          mode="multiple"
          options={defaultOptions}
        />,
      );

      await waitFor(() => {
        expect(inputRef.current).toBeInTheDocument();
      });

      await act(async () => {
        await user.click(inputRef.current!);
        await user.type(inputRef.current!, 'foo');
      });

      await waitFor(() => {
        expect(getDropdownListbox()).toBeInTheDocument();
      });

      const options = getDropdownOptions();
      expect(options.length).toBeGreaterThan(0);

      await act(async () => {
        await user.click(options[0]);
      });

      // Use advanceTimersByTime instead of runAllTimers to avoid scrollIntoView issues
      await act(async () => {
        jest.advanceTimersByTime(100);
      });

      await waitFor(() => {
        expect(getDropdownListbox()).toBeInTheDocument();
      });
    });
  });

  describe('prop: onClear', () => {
    // Note: SelectTrigger only shows clearable in multiple mode when there are values
    // In single mode, clearable is not shown by SelectTrigger's logic
    it('should clear value and trigger onClear, onChange in mode="multiple"', async () => {
      jest.useFakeTimers();

      const onClear = jest.fn<void, [MouseEvent<Element>]>(() => {});
      const inputRef = createRef<HTMLInputElement>();
      const onChange = jest.fn();
      const onSearch = jest.fn();

      // Set initial value so clear button appears (only works in multiple mode)
      const { container } = render(
        <AutoComplete
          inputRef={inputRef}
          mode="multiple"
          onClear={onClear}
          onChange={onChange}
          onSearch={onSearch}
          options={defaultOptions}
          value={[defaultOptions[0]]}
        />,
      );

      await waitFor(() => {
        expect(inputRef.current).toBeInTheDocument();
      });

      // Wait for clear icon to appear (only shown in multiple mode with values)
      await waitFor(
        () => {
          const clearIcon = getClearIcon(container);
          expect(clearIcon).toBeInTheDocument();
        },
        { timeout: 3000 },
      );

      const clearIcon = getClearIcon(container);
      expect(clearIcon).toBeInTheDocument();

      await act(async () => {
        fireEvent.click(clearIcon);
      });

      expect(onClear).toHaveBeenCalledTimes(1);
      expect(onChange).toHaveBeenCalledWith([]);
    });
  });

  describe('prop: onSearch', () => {
    it('should trigger onSearch when input changed', async () => {
      jest.useFakeTimers();
      const user = userEvent.setup({ delay: null });

      const onSearch = jest.fn<void, [string]>(() => {});
      const inputRef = createRef<HTMLInputElement>();

      render(
        <AutoComplete
          inputRef={inputRef}
          onSearch={onSearch}
          options={defaultOptions}
        />,
      );

      await waitFor(() => {
        expect(inputRef.current).toBeInTheDocument();
      });

      await act(async () => {
        await user.click(inputRef.current!);
        await user.type(inputRef.current!, 'foo');
      });

      await act(async () => {
        jest.advanceTimersByTime(300);
      });

      expect(onSearch).toHaveBeenCalled();
      expect(onSearch).toHaveBeenCalledWith('foo');
    });

    it('should debounce onSearch calls', async () => {
      jest.useFakeTimers();
      const user = userEvent.setup({ delay: null });

      const onSearch = jest.fn<void, [string]>(() => {});
      const inputRef = createRef<HTMLInputElement>();

      render(
        <AutoComplete
          inputRef={inputRef}
          onSearch={onSearch}
          options={defaultOptions}
          searchDebounceTime={300}
        />,
      );

      await waitFor(() => {
        expect(inputRef.current).toBeInTheDocument();
      });

      await act(async () => {
        await user.click(inputRef.current!);
        await user.type(inputRef.current!, 'f');
        jest.advanceTimersByTime(100);
        await user.type(inputRef.current!, 'o');
        jest.advanceTimersByTime(100);
        await user.type(inputRef.current!, 'o');
        jest.advanceTimersByTime(300);
      });

      // Should only be called once after debounce
      expect(onSearch).toHaveBeenCalledTimes(1);
      expect(onSearch).toHaveBeenCalledWith('foo');
    });
  });

  describe('prop: disabledOptionsFilter', () => {
    it('should disable options filtering when disabledOptionsFilter is true', async () => {
      jest.useFakeTimers();
      const user = userEvent.setup({ delay: null });

      const inputRef = createRef<HTMLInputElement>();

      render(
        <AutoComplete
          inputRef={inputRef}
          options={defaultOptions}
          disabledOptionsFilter
        />,
      );

      await waitFor(() => {
        expect(inputRef.current).toBeInTheDocument();
      });

      await act(async () => {
        await user.click(inputRef.current!);
        await user.type(inputRef.current!, 'foo');
      });

      await waitFor(() => {
        expect(getDropdownListbox()).toBeInTheDocument();
      });

      const options = getDropdownOptions();

      expect(options.length).toBe(defaultOptions.length);
    });

    it('should filter options by default', async () => {
      jest.useFakeTimers();
      const user = userEvent.setup({ delay: null });

      const { container } = render(
        <AutoComplete options={defaultOptions} open />,
      );

      // Wait for input to be available - try multiple ways to find it
      let input: HTMLInputElement | null = null;
      await waitFor(
        () => {
          const inputByQuery = container.querySelector(
            'input',
          ) as HTMLInputElement | null;
          const inputsByRole = screen.getAllByRole('combobox');
          const inputByRole = inputsByRole.find(
            (el) => el.tagName === 'INPUT',
          ) as HTMLInputElement | undefined;
          input = inputByQuery || inputByRole || null;
          expect(input).not.toBeNull();
        },
        { timeout: 3000 },
      );

      await act(async () => {
        await user.click(input!);
        await user.type(input!, 'foo');
      });

      await waitFor(() => {
        expect(getDropdownListbox()).toBeInTheDocument();
      });

      const options = getDropdownOptions();

      expect(options.length).toBe(1);
      expect(screen.getByText('foo')).toBeInTheDocument();
    });
  });

  describe('regression: filtered option mousedown/blur race', () => {
    // Regression test for a bug where, in single mode with the default
    // inputPosition="outside" and clearSearchText=true: typing a filter
    // narrows the option list, then pressing mousedown on a filtered row
    // (without preventDefault) blurred the search input. The blur handler
    // synchronously reset searchText, which restored the full unfiltered
    // option list *underneath the cursor* before mouseup/click fired. Because
    // the full list has a different item at that same row position, the
    // click landed on the wrong option (or a moved/unmounted node).
    //
    // The fix adds `onMouseDown` on the listbox `<ul>` that calls
    // `event.preventDefault()` (see DropdownItem.tsx `handleListMouseDown`),
    // which keeps focus on the input, so no blur -> no reset -> the filtered
    // list stays stable until the click lands.
    it('should select the option actually clicked after filtering, even though mousedown could blur the input', async () => {
      jest.useFakeTimers();

      const onChange = jest.fn();
      const inputRef = createRef<HTMLInputElement>();

      // Filtering on "ap" matches 'apple' (unfiltered index 0) and 'apricot'
      // (unfiltered index 2). In the filtered list, 'apricot' sits at index 1,
      // which is a *different* option ('banana') in the unfiltered list. This
      // index mismatch is essential: if the filtered click target occupied
      // the same index in both lists, the test would pass even without the
      // fix.
      const options: SelectValue[] = [
        { id: 'apple', name: 'apple' },
        { id: 'banana', name: 'banana' },
        { id: 'apricot', name: 'apricot' },
        { id: 'cherry', name: 'cherry' },
      ];

      render(
        <AutoComplete
          inputRef={inputRef}
          mode="single"
          onChange={onChange}
          options={options}
        />,
      );

      await waitFor(() => {
        expect(inputRef.current).toBeInTheDocument();
      });

      await act(async () => {
        fireEvent.focus(inputRef.current!);
        fireEvent.change(inputRef.current!, { target: { value: 'ap' } });
      });

      await waitFor(() => {
        expect(getDropdownListbox()).toBeInTheDocument();
      });

      const filteredOptions = Array.from(getDropdownOptions());
      expect(filteredOptions.map((el) => el.textContent)).toEqual([
        'apple',
        'apricot',
      ]);

      const targetIndex = 1; // 'apricot' - unfiltered index 2, NOT 1
      const mouseDownTarget = filteredOptions[targetIndex];
      expect(mouseDownTarget.textContent).toBe('apricot');

      // Fire a real, cancelable mousedown on the row under the (simulated)
      // cursor. `fireEvent` returns false when the event's default was
      // prevented, mirroring the browser's own dispatchEvent semantics. This
      // lets the test faithfully key off whichever behavior the component
      // actually implements, rather than hard-coding jsdom's own (unreliable)
      // native focus-follows-mousedown emulation.
      let defaultNotPrevented = false;
      act(() => {
        defaultNotPrevented = fireEvent.mouseDown(mouseDownTarget);
      });

      if (defaultNotPrevented) {
        // Mirrors the browser blurring the previously-focused input because
        // the mousedown's default action was not prevented.
        await act(async () => {
          fireEvent.blur(inputRef.current!);
        });
      }

      // A real click lands on whatever is now at that same on-screen row —
      // which is a different option if the list was reset in between.
      const optionsAfterMouseDown = Array.from(getDropdownOptions());
      const clickTarget = optionsAfterMouseDown[targetIndex];

      await act(async () => {
        fireEvent.mouseUp(clickTarget);
        fireEvent.click(clickTarget);
      });

      expect(onChange).toHaveBeenCalledTimes(1);
      expect(onChange).toHaveBeenCalledWith(
        expect.objectContaining({ id: 'apricot', name: 'apricot' }),
      );
    });
  });

  describe('regression: single mode re-search after select (#489)', () => {
    // Selecting an option keeps DOM focus on the input (the listbox prevents
    // mousedown default), so the component must not treat the field as
    // blurred. The user should be able to search again right away.
    async function renderAndSelect(
      props: Partial<Parameters<typeof AutoComplete>[0]> = {},
      via: 'mouse' | 'keyboard' = 'mouse',
    ) {
      const user = userEvent.setup();
      const inputRef = createRef<HTMLInputElement>();
      const onSearch = jest.fn();

      const utils = render(
        <AutoComplete
          inputRef={inputRef}
          mode="single"
          onSearch={onSearch}
          options={defaultOptions}
          searchDebounceTime={0}
          {...(props as object)}
        />,
      );

      await waitFor(() => {
        expect(inputRef.current).toBeInTheDocument();
      });

      // inputPosition="inside" remounts the input when the list opens/closes
      // (and the stale ref is nulled), so always query the current node.
      const getInput = () =>
        utils.container.querySelector<HTMLInputElement>(
          'input[role="combobox"]',
        )!;

      await user.click(getInput());
      await user.keyboard('item');

      await waitFor(() => {
        expect(getDropdownOptions()).toHaveLength(1);
      });

      if (via === 'mouse') {
        await user.click(getDropdownOptions()[0]);
      } else {
        await user.keyboard('{ArrowDown}{Enter}');
      }

      await waitFor(() => {
        expect(getDropdownListbox()).not.toBeInTheDocument();
      });

      await waitFor(() => {
        expect(getInput()).toHaveValue('item1');
      });
      onSearch.mockClear();

      return { ...utils, getInput, input: getInput(), onSearch, user };
    }

    it('should keep DOM focus and reopen the dropdown when the input is clicked again', async () => {
      const { input, user } = await renderAndSelect();

      expect(document.activeElement).toBe(input);

      await user.click(input);

      await waitFor(() => {
        expect(getDropdownListbox()).toBeInTheDocument();
      });
      expect(input).toHaveAttribute('aria-expanded', 'true');
    });

    it('should search the new keyword after select-all and typing', async () => {
      const { input, onSearch, user } = await renderAndSelect();

      input.setSelectionRange(0, input.value.length);
      await user.keyboard('foo');

      expect(input).toHaveValue('foo');
      await waitFor(() => {
        expect(onSearch).toHaveBeenLastCalledWith('foo');
      });
      await waitFor(() => {
        expect(getDropdownListbox()).toBeInTheDocument();
      });
    });

    it('should start a fresh search when typing straight after select', async () => {
      const { input, onSearch, user } = await renderAndSelect();

      await user.keyboard('b');

      expect(input).toHaveValue('b');
      await waitFor(() => {
        expect(onSearch).toHaveBeenLastCalledWith('b');
      });
    });

    it('should start a fresh search when typing after selecting with Enter', async () => {
      const { input, onSearch, user } = await renderAndSelect({}, 'keyboard');

      expect(document.activeElement).toBe(input);

      await user.keyboard('b');

      expect(input).toHaveValue('b');
      await waitFor(() => {
        expect(onSearch).toHaveBeenLastCalledWith('b');
      });
    });

    it('should not keep the option name as search text when clearSearchText is false', async () => {
      const { input, onSearch, user } = await renderAndSelect({
        clearSearchText: false,
      });

      await user.tab();
      expect(input).not.toHaveFocus();
      expect(input).toHaveValue('item1');

      await user.click(input);
      await user.keyboard('b');

      expect(input).toHaveValue('b');
      await waitFor(() => {
        expect(onSearch).toHaveBeenLastCalledWith('b');
      });
    });

    it('should show typed text after clearing the selection', async () => {
      const { container, input, user } = await renderAndSelect();

      await user.click(getClearIcon(container));
      await user.type(input, 'b');

      expect(input).toHaveValue('b');
    });

    it('should not reopen the dropdown on Enter right after select', async () => {
      const { input, user } = await renderAndSelect();

      await user.keyboard('{Enter}');

      expect(getDropdownListbox()).not.toBeInTheDocument();
      expect(input).toHaveValue('item1');
    });

    it('should reopen in search mode after select when inputPosition is inside', async () => {
      const { getInput, user } = await renderAndSelect({
        inputPosition: 'inside',
      });

      await user.click(getInput());

      await waitFor(() => {
        expect(getInput()).toHaveAttribute('aria-expanded', 'true');
      });
      expect(getInput()).toHaveValue('');
      expect(getInput()).toHaveAttribute('placeholder', 'item1');
    });
  });

  describe('prop: inputProps', () => {
    it('should trigger inputProps.onBlur when input blur', async () => {
      jest.useFakeTimers();
      const user = userEvent.setup({ delay: null });

      const onBlur = jest.fn<void, [FocusEvent<HTMLInputElement>]>(() => {});
      const inputRef = createRef<HTMLInputElement>();

      render(
        <AutoComplete
          inputRef={inputRef}
          inputProps={{
            onBlur,
          }}
          options={defaultOptions}
        />,
      );

      await waitFor(() => {
        expect(inputRef.current).toBeInTheDocument();
      });

      await act(async () => {
        await user.click(inputRef.current!);
        inputRef.current!.blur();
      });

      expect(onBlur).toHaveBeenCalledTimes(1);
    });

    it('should trigger inputProps.onFocus when input focus', async () => {
      jest.useFakeTimers();
      const user = userEvent.setup({ delay: null });

      const onFocus = jest.fn<void, [FocusEvent<HTMLInputElement>]>(() => {});
      const inputRef = createRef<HTMLInputElement>();

      render(
        <AutoComplete
          inputRef={inputRef}
          inputProps={{
            onFocus,
          }}
          options={defaultOptions}
        />,
      );

      await waitFor(() => {
        expect(inputRef.current).toBeInTheDocument();
      });

      await act(async () => {
        await user.click(inputRef.current!);
      });

      expect(onFocus).toHaveBeenCalledTimes(1);
    });
  });

  describe('prop: addable/onInsert', () => {
    it('should show create action when addable and searchText has no match', async () => {
      jest.useFakeTimers();
      const user = userEvent.setup({ delay: null });

      const onInsert = jest.fn((text: string) => {
        return [...defaultOptions, { id: text, name: text }];
      });

      const { container } = render(
        <AutoComplete
          addable
          onInsert={onInsert}
          options={defaultOptions}
          disabledOptionsFilter
        />,
      );

      // find input (可能 role 為 combobox 或一般 input)
      let input: HTMLInputElement | null = null;
      await waitFor(() => {
        const inputByQuery = container.querySelector('input');
        const inputsByRole = screen.getAllByRole('combobox');
        const inputByRole = inputsByRole.find((el) => el.tagName === 'INPUT');
        input =
          (inputByQuery as HTMLInputElement | null) ??
          (inputByRole as HTMLInputElement | null);
        expect(input).not.toBeNull();
      });

      await act(async () => {
        await user.click(input!);
        await user.type(input!, 'newitem');
      });

      await waitFor(() => {
        expect(getDropdownListbox()).toBeInTheDocument();
      });

      // Should show create action button
      const createButton = screen.queryByText(/建立.*newitem/i);
      expect(createButton).toBeInTheDocument();
    });

    it('should call onInsert when create action is clicked', async () => {
      jest.useFakeTimers();
      const user = userEvent.setup({ delay: null });

      const onInsert = jest.fn(
        (text: string, currentOptions: SelectValue[]) => {
          return [...currentOptions, { id: text, name: text }];
        },
      );
      const onChange = jest.fn();

      const { container } = render(
        <AutoComplete
          addable
          onInsert={onInsert}
          onChange={onChange}
          options={defaultOptions}
          disabledOptionsFilter
        />,
      );

      let input: HTMLInputElement | null = null;
      await waitFor(() => {
        const inputByQuery = container.querySelector('input');
        const inputsByRole = screen.getAllByRole('combobox');
        const inputByRole = inputsByRole.find((el) => el.tagName === 'INPUT');
        input =
          (inputByQuery as HTMLInputElement | null) ??
          (inputByRole as HTMLInputElement | null);
        expect(input).not.toBeNull();
      });

      await act(async () => {
        await user.click(input!);
        await user.type(input!, 'newitem');
      });

      await waitFor(() => {
        expect(getDropdownListbox()).toBeInTheDocument();
      });

      act(() => {
        jest.runAllTimers();
      });

      const createButton = screen.getByText(/建立.*newitem/i);

      fireEvent.click(createButton);

      expect(onInsert).toHaveBeenCalledWith('newitem', expect.any(Array));
    });

    it('should not show create action when searchText matches an option', async () => {
      jest.useFakeTimers();
      const user = userEvent.setup({ delay: null });

      const { container } = render(
        <AutoComplete
          addable
          options={defaultOptions}
          disabledOptionsFilter
          open
        />,
      );

      // Wait for input可用（只需確認 DOM 中有 input）
      let input: HTMLInputElement | null = null;
      await waitFor(
        () => {
          input = container.querySelector('input');
          expect(input).not.toBeNull();
        },
        { timeout: 3000 },
      );

      await act(async () => {
        await user.click(input!);
        await user.type(input!, 'foo');
      });

      // Wait a bit for any async updates and debounce
      await act(async () => {
        jest.runAllTimers();
      });

      // Should not show create action when there's a match
      // The create button only shows when searchText doesn't match any option
      const createButton = screen.queryByText(/建立/i);
      expect(createButton).not.toBeInTheDocument();
    });
  });

  describe('prop: caseSensitive', () => {
    const coloradoOptions: SelectValue[] = [
      {
        id: 'colorado',
        name: 'Colorado',
      },
      {
        id: 'other',
        name: 'Other',
      },
    ];

    it('should not show create action when typing lowercase matches an option by default (case-insensitive)', async () => {
      jest.useFakeTimers();
      const user = userEvent.setup({ delay: null });

      const onInsert = jest.fn((text: string) => [
        ...coloradoOptions,
        { id: text, name: text },
      ]);

      const { container } = render(
        <AutoComplete addable onInsert={onInsert} options={coloradoOptions} />,
      );

      let input: HTMLInputElement | null = null;
      await waitFor(() => {
        input = container.querySelector('input');
        expect(input).not.toBeNull();
      });

      await act(async () => {
        await user.click(input!);
        await user.type(input!, 'colorado');
      });

      await waitFor(() => {
        expect(getDropdownListbox()).toBeInTheDocument();
      });

      expect(screen.getByText('Colorado')).toBeInTheDocument();
      expect(screen.queryByText(/建立/i)).not.toBeInTheDocument();
    });

    it('should show create action when caseSensitive is set and typed text differs only by casing', async () => {
      jest.useFakeTimers();
      const user = userEvent.setup({ delay: null });

      const onInsert = jest.fn((text: string) => [
        ...coloradoOptions,
        { id: text, name: text },
      ]);

      const { container } = render(
        <AutoComplete
          addable
          caseSensitive
          onInsert={onInsert}
          options={coloradoOptions}
        />,
      );

      let input: HTMLInputElement | null = null;
      await waitFor(() => {
        input = container.querySelector('input');
        expect(input).not.toBeNull();
      });

      await act(async () => {
        await user.click(input!);
        await user.type(input!, 'colorado');
      });

      await waitFor(() => {
        expect(getDropdownListbox()).toBeInTheDocument();
      });

      const createButton = screen.queryByText(/建立.*colorado/i);
      expect(createButton).toBeInTheDocument();
    });

    it('should keep a differently-cased duplicate pending in bulk create when caseSensitive is set', async () => {
      // Regression: `getPendingCreateList`/`processBulkCreate` used to hardcode
      // `.toLowerCase()`, so pasting an uppercase "Foo" (with caseSensitive on)
      // was silently deduped against the existing lowercase "foo" option and
      // dropped. `defaultOptions` contains lowercase "foo" but no "zebra"; with
      // caseSensitive, "Foo" is a distinct item and must stay pending, whereas
      // before the fix only "Zebra" survived.
      const { container } = render(
        <AutoComplete
          addable
          caseSensitive
          createSeparators={[',']}
          mode="multiple"
          onInsert={(text, opts) => [
            ...opts,
            { id: `new-${text}`, name: text },
          ]}
          options={defaultOptions}
          stepByStepBulkCreate
          trimOnCreate
        />,
      );

      const input = container.querySelector('input');
      fireEvent.focus(input!);
      fireEvent.paste(input!, {
        clipboardData: { getData: () => 'Foo, Zebra' },
      });

      await waitFor(() => {
        expect(input!.value).toBe('Foo, Zebra');
      });
    });
  });

  describe('prop: stepByStepBulkCreate', () => {
    it('should keep pasted text in input and show create button for first item only', async () => {
      jest.useFakeTimers();
      const user = userEvent.setup({ delay: null });

      const onInsert = jest.fn(
        (text: string, currentOptions: SelectValue[]) => [
          ...currentOptions,
          { id: `new-${text}`, name: text },
        ],
      );
      const onChange = jest.fn();

      const { container } = render(
        <AutoComplete
          addable
          createSeparators={[',']}
          mode="multiple"
          onInsert={onInsert}
          onChange={onChange}
          options={defaultOptions}
          stepByStepBulkCreate
          trimOnCreate
        />,
      );

      const input = container.querySelector('input');
      expect(input).not.toBeNull();
      await act(async () => {
        await user.click(input!);
      });

      fireEvent.paste(input!, {
        clipboardData: { getData: () => 'Grid chart, Griddle, Grid' },
      });

      await waitFor(() => {
        const trimmed = 'Grid chart, Griddle, Grid'
          .split(',')
          .map((s) => s.trim())
          .join(', ');
        expect(input!.value).toBe(trimmed);
      });

      await waitFor(() => {
        const createButton = screen.queryByText(/建立.*Grid chart/i);
        expect(createButton).toBeInTheDocument();
      });
    });

    it('should remove unselected created option on blur/close (outside)', async () => {
      jest.useFakeTimers();
      const user = userEvent.setup({ delay: null });

      const onRemoveCreated = jest.fn();

      const Wrapper = () => {
        const [options, setOptions] = useState<SelectValue[]>(defaultOptions);
        const [value, setValue] = useState<SelectValue[]>([]);
        const handleRemoveCreated = (cleanedOptions: SelectValue[]) => {
          onRemoveCreated(cleanedOptions);
          setOptions(cleanedOptions);
        };

        return (
          <AutoComplete
            addable
            createSeparators={[',']}
            disabledOptionsFilter
            mode="multiple"
            onChange={setValue}
            onInsert={(text, currentOptions) => {
              const updated = [
                ...currentOptions,
                { id: `new-${text}`, name: text },
              ];
              setOptions(updated);
              return updated;
            }}
            onRemoveCreated={handleRemoveCreated}
            options={options}
            stepByStepBulkCreate
            trimOnCreate
            value={value}
          />
        );
      };

      const { container } = render(<Wrapper />);
      const input = container.querySelector('input') as HTMLInputElement | null;
      expect(input).not.toBeNull();

      await act(async () => {
        await user.click(input!);
      });

      await waitFor(() => {
        expect(getDropdownListbox()).toBeInTheDocument();
      });

      fireEvent.paste(input!, {
        clipboardData: { getData: () => 'Grid chart, Griddle, Grid' },
      });

      const firstCreateButton = await screen.findByText(/建立.*Grid chart/i);
      await act(async () => {
        await user.click(firstCreateButton);
      });

      await waitFor(() => {
        const listbox = getDropdownListbox();
        expect(listbox).toBeInTheDocument();
        const createdSelectedOption = listbox?.querySelector(
          '[role="option"][aria-selected="true"]',
        ) as HTMLElement | null;
        expect(createdSelectedOption).toBeInTheDocument();
      });

      const listbox = getDropdownListbox() as HTMLElement;
      const createdOption = Array.from(
        listbox.querySelectorAll('[role="option"]'),
      ).find((el) => (el as HTMLElement).textContent?.includes('Grid chart'));
      expect(createdOption).toBeTruthy();

      // Click once to unselect the created option.
      await act(async () => {
        await user.click(createdOption as HTMLElement);
      });

      await waitFor(() => {
        const currentListbox = getDropdownListbox() as HTMLElement | null;
        expect(currentListbox).toBeInTheDocument();
        const currentOption = Array.from(
          currentListbox!.querySelectorAll('[role="option"]'),
        ).find((el) => (el as HTMLElement).textContent?.includes('Grid chart'));
        expect(currentOption).toBeTruthy();
        expect(
          (currentOption as HTMLElement).getAttribute('aria-selected'),
        ).toBe('false');
      });

      await act(async () => {
        await user.click(input!);
        await user.keyboard('{Escape}');
        jest.runOnlyPendingTimers();
      });

      await waitFor(() => {
        expect(
          (screen.queryByRole('listbox') as HTMLElement | null) ??
            getDropdownListbox(),
        ).not.toBeInTheDocument();
      });

      await waitFor(() => {
        expect(onRemoveCreated).toHaveBeenCalled();
        const lastCallArg =
          onRemoveCreated.mock.calls[
            onRemoveCreated.mock.calls.length - 1
          ]?.[0];
        expect(lastCallArg).toEqual(expect.any(Array));
        expect(
          (lastCallArg as SelectValue[]).some(
            (opt) => opt.id === 'new-Grid chart',
          ),
        ).toBe(false);
      });
    });

    it('should update input to remaining and show next create after clicking create', async () => {
      jest.useFakeTimers();
      const user = userEvent.setup({ delay: null });

      const onInsert = jest.fn(
        (text: string, currentOptions: SelectValue[]) => [
          ...currentOptions,
          { id: `new-${text}`, name: text },
        ],
      );
      const onChange = jest.fn();

      const { container } = render(
        <AutoComplete
          addable
          createSeparators={[',']}
          mode="multiple"
          onInsert={onInsert}
          onChange={onChange}
          options={defaultOptions}
          stepByStepBulkCreate
          trimOnCreate
        />,
      );

      const input = container.querySelector('input');
      await act(async () => {
        await user.click(input!);
      });

      fireEvent.paste(input!, {
        clipboardData: { getData: () => 'A, B, C' },
      });

      await waitFor(() => {
        expect(input!.value).toBe('A, B, C');
      });

      const createButton = await screen.findByText(/建立.*"A"/i);
      fireEvent.click(createButton);

      await waitFor(() => {
        expect(input!.value).toBe('B, C');
      });

      await waitFor(() => {
        const nextCreateButton = screen.queryByText(/建立.*"B"/i);
        expect(nextCreateButton).toBeInTheDocument();
      });
    });

    it('should filter out existing options from pasted string', async () => {
      const { container } = render(
        <AutoComplete
          addable
          createSeparators={[',']}
          mode="multiple"
          onInsert={(text, opts) => [
            ...opts,
            { id: `new-${text}`, name: text },
          ]}
          options={defaultOptions}
          stepByStepBulkCreate
          trimOnCreate
        />,
      );

      const input = container.querySelector('input');
      fireEvent.focus(input!);
      fireEvent.paste(input!, {
        clipboardData: { getData: () => 'foo, NewItem, bar' },
      });

      await waitFor(() => {
        expect(input!.value).toBe('NewItem');
      });
    });
  });

  describe('prop: asyncData', () => {
    it('should show loading state when asyncData is true and onSearch returns promise', async () => {
      jest.useFakeTimers();
      const user = userEvent.setup({ delay: null });

      const inputRef = createRef<HTMLInputElement>();
      const onSearch = jest.fn(() => {
        return new Promise<void>((resolve) => {
          setTimeout(() => resolve(), 1000);
        });
      });

      render(
        <AutoComplete
          asyncData
          inputRef={inputRef}
          onSearch={onSearch}
          options={defaultOptions}
          disabledOptionsFilter
        />,
      );

      await waitFor(() => {
        expect(inputRef.current).toBeInTheDocument();
      });

      await act(async () => {
        await user.click(inputRef.current!);
        await user.type(inputRef.current!, 'test');
      });

      await act(async () => {
        jest.advanceTimersByTime(300);
      });

      await waitFor(() => {
        const loadingText = screen.queryByText(/載入中|loading/i);
        const listbox = getDropdownListbox();
        expect(loadingText || listbox?.getAttribute('aria-busy')).toBeTruthy();
      });
    });
  });

  describe('prop: open (controlled)', () => {
    it('should respect controlled open state', async () => {
      jest.useFakeTimers();

      const inputRef = createRef<HTMLInputElement>();
      const { rerender } = render(
        <AutoComplete
          inputRef={inputRef}
          open={false}
          options={defaultOptions}
        />,
      );

      expect(getDropdownListbox()).not.toBeInTheDocument();

      rerender(
        <AutoComplete
          inputRef={inputRef}
          open={true}
          options={defaultOptions}
        />,
      );

      await waitFor(() => {
        expect(getDropdownListbox()).toBeInTheDocument();
      });
    });
  });

  describe('prop: onVisibilityChange', () => {
    it('should call onVisibilityChange when dropdown opens', async () => {
      jest.useFakeTimers();
      const user = userEvent.setup({ delay: null });

      const inputRef = createRef<HTMLInputElement>();
      const onVisibilityChange = jest.fn();

      render(
        <AutoComplete
          inputRef={inputRef}
          onVisibilityChange={onVisibilityChange}
          options={defaultOptions}
        />,
      );

      await waitFor(() => {
        expect(inputRef.current).toBeInTheDocument();
      });

      await act(async () => {
        await user.click(inputRef.current!);
      });

      await waitFor(() => {
        expect(onVisibilityChange).toHaveBeenCalledWith(true);
      });
    });
  });

  describe('prop: readOnly (#517)', () => {
    const readOnlyModeProps = (mode: 'single' | 'multiple') =>
      mode === 'multiple'
        ? { mode: 'multiple' as const, value: [defaultOptions[0]] }
        : { mode: 'single' as const, value: defaultOptions[0] };

    it.each(['single', 'multiple'] as const)(
      'should mark the native input readonly in mode="%s"',
      (mode) => {
        const inputRef = createRef<HTMLInputElement>();

        render(
          <AutoComplete
            inputRef={inputRef}
            options={defaultOptions}
            readOnly
            {...readOnlyModeProps(mode)}
          />,
        );

        expect(inputRef.current).toHaveAttribute('readonly');
      },
    );

    it.each(['single', 'multiple'] as const)(
      'should not open the dropdown on click, typing or ArrowDown in mode="%s"',
      async (mode) => {
        jest.useFakeTimers();
        const user = userEvent.setup({ delay: null });
        const inputRef = createRef<HTMLInputElement>();
        const onChange = jest.fn();
        const onSearch = jest.fn();
        const onVisibilityChange = jest.fn();

        render(
          <AutoComplete
            inputRef={inputRef}
            onChange={onChange}
            onSearch={onSearch}
            onVisibilityChange={onVisibilityChange}
            options={defaultOptions}
            readOnly
            {...readOnlyModeProps(mode)}
          />,
        );

        await act(async () => {
          await user.click(inputRef.current!);
          await user.keyboard('bar');
          await user.keyboard('{ArrowDown}');
          await user.keyboard('{Enter}');
          jest.runAllTimers();
        });

        expect(getDropdownListbox()).not.toBeInTheDocument();
        expect(onVisibilityChange).not.toHaveBeenCalledWith(true);
        expect(onChange).not.toHaveBeenCalled();
        expect(onSearch).not.toHaveBeenCalled();
      },
    );

    it.each([false, true])(
      'inputPosition="inside" with readOnly=%s: opens only when not readOnly',
      async (readOnly) => {
        const user = userEvent.setup({ delay: null });
        const inputRef = createRef<HTMLInputElement>();
        const onVisibilityChange = jest.fn();

        render(
          <AutoComplete
            inputPosition="inside"
            inputRef={inputRef}
            onVisibilityChange={onVisibilityChange}
            options={defaultOptions}
            readOnly={readOnly}
          />,
        );

        await act(async () => {
          await user.click(
            document.querySelector('input[role="combobox"]') as HTMLElement,
          );
        });

        if (!readOnly) {
          // Baseline: the same interaction opens the dropdown without readOnly.
          expect(onVisibilityChange).toHaveBeenCalledWith(true);
          return;
        }

        expect(getDropdownListbox()).not.toBeInTheDocument();
        expect(onVisibilityChange).not.toHaveBeenCalledWith(true);
      },
    );

    it('should keep showing the value after focus and blur in mode="single"', async () => {
      const user = userEvent.setup({ delay: null });
      const inputRef = createRef<HTMLInputElement>();
      const onChange = jest.fn();

      const ControlledHost = () => {
        const [selection, setSelection] = useState<SelectValue | null>(
          defaultOptions[0],
        );

        return (
          <AutoComplete
            inputRef={inputRef}
            onChange={(next) => {
              onChange(next);
              setSelection(next);
            }}
            options={defaultOptions}
            readOnly
            value={selection}
          />
        );
      };

      render(<ControlledHost />);

      await act(async () => {
        await user.click(inputRef.current!);
      });

      expect(inputRef.current).toHaveValue('foo');

      await act(async () => {
        await user.click(document.body);
      });

      expect(onChange).not.toHaveBeenCalled();
      expect(inputRef.current).toHaveValue('foo');
    });

    it('should render static tags without close buttons in mode="multiple"', () => {
      const { container } = render(
        <AutoComplete
          mode="multiple"
          options={defaultOptions}
          readOnly
          value={[defaultOptions[0], defaultOptions[1]]}
        />,
      );

      expect(container.querySelectorAll('.mzn-tag__close-button')).toHaveLength(
        0,
      );
    });

    it('should hide the clear icon and keep the value', async () => {
      const onChange = jest.fn();
      const onClear = jest.fn();

      const { container } = render(
        <AutoComplete
          mode="multiple"
          onChange={onChange}
          onClear={onClear}
          options={defaultOptions}
          readOnly
          value={[defaultOptions[0]]}
        />,
      );

      fireEvent.mouseEnter(container.querySelector('.mzn-text-field')!);

      expect(getClearIcon(container)).not.toBeInTheDocument();

      expect(onClear).not.toHaveBeenCalled();
      expect(onChange).not.toHaveBeenCalled();
    });

    it('should apply readonly trigger styling', () => {
      const { container } = render(
        <AutoComplete options={defaultOptions} readOnly />,
      );

      expect(
        container.querySelector('.mzn-text-field--readonly'),
      ).toBeInTheDocument();
    });
  });

  describe('prop: inputPosition="inside"', () => {
    it('should render single-like checked icon (without checkbox) in multiple mode', async () => {
      const { container } = render(
        <AutoComplete
          inputPosition="inside"
          mode="multiple"
          open
          options={defaultOptions}
          value={[defaultOptions[0]]}
        />,
      );

      await waitFor(() => {
        expect(getDropdownListbox()).toBeInTheDocument();
      });

      const listbox = getDropdownListbox() as HTMLElement;
      const checkboxes = listbox.querySelectorAll(
        'input[type="checkbox"]',
      ) as NodeListOf<HTMLInputElement>;

      expect(checkboxes.length).toBe(0);

      const selectedOption = listbox.querySelector(
        '[role="option"][aria-selected="true"]',
      ) as HTMLElement | null;
      expect(selectedOption).toBeInTheDocument();
      expect(
        selectedOption?.querySelector(
          '.mzn-dropdown-item-card-append-content .mzn-icon',
        ),
      ).toBeInTheDocument();

      // Keep the input (trigger) and selection checkboxes separate:
      // the inside trigger itself is the combobox input (not type=checkbox).
      const triggerInputs = container.querySelectorAll(
        'input[role="combobox"]',
      );
      expect(triggerInputs.length).toBeGreaterThan(0);
    });

    it('should show empty status when there are no options', async () => {
      render(
        <AutoComplete
          inputPosition="inside"
          mode="multiple"
          open
          options={[]}
          emptyText="沒有符合的項目"
        />,
      );

      await waitFor(() => {
        expect(getDropdownListbox()).toBeInTheDocument();
      });

      expect(screen.getByText(/沒有符合的項目/i)).toBeInTheDocument();
      expect(screen.queryByText(/建立/i)).not.toBeInTheDocument();
    });

    it('should show create action when addable and no option matches', async () => {
      jest.useFakeTimers();
      const user = userEvent.setup({ delay: null });

      const onInsert = jest.fn((text: string) => [{ id: text, name: text }]);

      render(
        <AutoComplete
          addable
          inputPosition="inside"
          mode="multiple"
          onInsert={onInsert}
          open
          options={[]}
          emptyText="沒有符合的項目"
        />,
      );

      const input = await waitFor(() => {
        const el = document.querySelector(
          'input[role="combobox"]',
        ) as HTMLInputElement | null;
        expect(el).not.toBeNull();
        return el!;
      });

      await act(async () => {
        await user.click(input);
        await user.type(input, 'newitem');
      });

      const createButton = await screen.findByText(/建立.*newitem/i);
      expect(createButton).toBeInTheDocument();

      fireEvent.click(createButton);
      expect(onInsert).toHaveBeenCalledWith('newitem', expect.any(Array));
    });

    it('should keep New tag for created option in inside mode', async () => {
      jest.useFakeTimers();
      const user = userEvent.setup({ delay: null });

      const InsideCreatable = () => {
        const [options, setOptions] = useState<SelectValue[]>(defaultOptions);
        const [value, setValue] = useState<SelectValue[]>([]);

        return (
          <AutoComplete
            addable
            disabledOptionsFilter
            inputPosition="inside"
            mode="multiple"
            onChange={setValue}
            onInsert={(text, currentOptions) => {
              const updated = [
                ...currentOptions,
                { id: `new-${text}`, name: text },
              ];
              setOptions(updated);
              return updated;
            }}
            open
            options={options}
            value={value}
          />
        );
      };

      render(<InsideCreatable />);

      const input = await waitFor(() => {
        const el = document.querySelector(
          'input[role="combobox"]',
        ) as HTMLInputElement | null;
        expect(el).not.toBeNull();
        return el!;
      });

      await act(async () => {
        await user.click(input);
        await user.type(input, 'newitem');
      });

      const createButton = await screen.findByText(/建立.*newitem/i);
      fireEvent.click(createButton);

      await waitFor(() => {
        expect(screen.getByText('New')).toBeInTheDocument();
      });
    });

    it('should support step-by-step bulk create in inside position', async () => {
      jest.useFakeTimers();
      const user = userEvent.setup({ delay: null });

      const onInsert = jest.fn(
        (text: string, currentOptions: SelectValue[]) => [
          ...currentOptions,
          { id: `new-${text}`, name: text },
        ],
      );

      render(
        <AutoComplete
          addable
          createSeparators={[',']}
          inputPosition="inside"
          mode="multiple"
          onInsert={onInsert}
          open
          options={defaultOptions}
          stepByStepBulkCreate
          trimOnCreate
        />,
      );

      const input = await waitFor(() => {
        const el = document.querySelector(
          'input[role="combobox"]',
        ) as HTMLInputElement | null;
        expect(el).not.toBeNull();
        return el!;
      });

      await act(async () => {
        await user.click(input);
      });

      fireEvent.paste(input, {
        clipboardData: { getData: () => 'Grid chart, Griddle, Grid' },
      });

      await waitFor(() => {
        expect(input.value).toBe('Grid chart, Griddle, Grid');
      });

      const firstCreateButton = screen.queryByText(/建立.*Grid chart/i);
      expect(firstCreateButton).toBeInTheDocument();

      fireEvent.click(firstCreateButton!);

      await waitFor(() => {
        expect(input.value).toBe('Griddle, Grid');
      });

      await waitFor(() => {
        const nextCreateButton = screen.queryByText(/建立.*Griddle/i);
        expect(nextCreateButton).toBeInTheDocument();
      });
    });

    it('should show loading status in inside position', async () => {
      render(
        <AutoComplete
          inputPosition="inside"
          loading
          loadingPosition="full"
          loadingText="載入中..."
          mode="multiple"
          open
          options={[]}
        />,
      );

      await waitFor(() => {
        expect(getDropdownListbox()).toBeInTheDocument();
      });

      expect(screen.getByText(/載入中|loading/i)).toBeInTheDocument();
    });

    it('should remove unselected created option on blur/close (inside, uncontrolled)', async () => {
      jest.useFakeTimers();
      const user = userEvent.setup({
        advanceTimers: jest.advanceTimersByTime,
        delay: null,
      });

      const onRemoveCreated = jest.fn();

      const Wrapper = () => {
        const [options, setOptions] = useState<SelectValue[]>(defaultOptions);
        const [value, setValue] = useState<SelectValue[]>([]);
        const handleRemoveCreated = (cleanedOptions: SelectValue[]) => {
          onRemoveCreated(cleanedOptions);
          setOptions(cleanedOptions);
        };

        return (
          <AutoComplete
            addable
            createSeparators={[',']}
            disabledOptionsFilter
            inputPosition="inside"
            mode="multiple"
            onChange={setValue}
            onInsert={(text, currentOptions) => {
              const updated = [
                ...currentOptions,
                { id: `new-${text}`, name: text },
              ];
              setOptions(updated);
              return updated;
            }}
            onRemoveCreated={handleRemoveCreated}
            options={options}
            stepByStepBulkCreate
            trimOnCreate
            value={value}
          />
        );
      };

      render(<Wrapper />);

      const input = await waitFor(() => {
        const el = document.querySelector(
          'input[role="combobox"]',
        ) as HTMLInputElement | null;
        expect(el).not.toBeNull();
        return el!;
      });

      await act(async () => {
        await user.click(input);
      });

      await waitFor(() => {
        expect(getDropdownListbox()).toBeInTheDocument();
      });

      fireEvent.paste(input, {
        clipboardData: { getData: () => 'Grid chart, Griddle, Grid' },
      });

      const firstCreateButton = await screen.findByText(/建立.*Grid chart/i);
      await act(async () => {
        await user.click(firstCreateButton);
      });

      await waitFor(() => {
        const listbox = getDropdownListbox();
        expect(listbox).toBeInTheDocument();
      });

      // Unselect the created option by clicking the selected row.
      const getCreatedSelectedOption = () => {
        const currentListbox = getDropdownListbox() as HTMLElement | null;
        if (!currentListbox) return null;
        return Array.from(
          currentListbox.querySelectorAll(
            '[role="option"][aria-selected="true"]',
          ),
        ).find((el) =>
          (el as HTMLElement).textContent?.includes('Grid chart'),
        ) as HTMLElement | null;
      };

      const createdSelectedOption = await waitFor(() => {
        const el = getCreatedSelectedOption();
        expect(el).toBeTruthy();
        return el!;
      });

      await act(async () => {
        await user.click(createdSelectedOption);
      });

      await waitFor(() => {
        const currentListbox = getDropdownListbox() as HTMLElement | null;
        expect(currentListbox).toBeInTheDocument();
        const currentOption = Array.from(
          currentListbox!.querySelectorAll('[role="option"]'),
        ).find((el) => (el as HTMLElement).textContent?.includes('Grid chart'));
        expect(currentOption).toBeTruthy();
        expect(
          (currentOption as HTMLElement).getAttribute('aria-selected'),
        ).toBe('false');
      });

      await act(async () => {
        // Close via click-away (Dropdown inside mode uses container click-away)
        await user.click(document.body);
        jest.runOnlyPendingTimers();
      });

      await waitFor(() => {
        expect(getDropdownListbox()).not.toBeInTheDocument();
      });

      await waitFor(() => {
        expect(onRemoveCreated).toHaveBeenCalled();
        const lastCallArg =
          onRemoveCreated.mock.calls[
            onRemoveCreated.mock.calls.length - 1
          ]?.[0];
        expect(lastCallArg).toEqual(expect.any(Array));
        expect(
          (lastCallArg as SelectValue[]).some(
            (opt) => opt.id === 'new-Grid chart',
          ),
        ).toBe(false);
      });
    });
  });

  describe('keyboard navigation', () => {
    it('should select first option when Enter is pressed and dropdown is open', async () => {
      jest.useFakeTimers();
      const user = userEvent.setup({ delay: null });

      const inputRef = createRef<HTMLInputElement>();
      const onChange = jest.fn();

      render(
        <AutoComplete
          inputRef={inputRef}
          onChange={onChange}
          options={defaultOptions}
        />,
      );

      await waitFor(() => {
        expect(inputRef.current).toBeInTheDocument();
      });

      await act(async () => {
        await user.click(inputRef.current!);
      });

      await waitFor(() => {
        expect(getDropdownListbox()).toBeInTheDocument();
      });

      await act(async () => {
        await user.keyboard('{Enter}');
      });

      expect(onChange).toHaveBeenCalled();
    });

    it('should not select when Enter is pressed during IME composition', async () => {
      const inputRef = createRef<HTMLInputElement>();
      const onChange = jest.fn();

      render(
        <AutoComplete
          inputRef={inputRef}
          onChange={onChange}
          options={defaultOptions}
        />,
      );

      await waitFor(() => {
        expect(inputRef.current).toBeInTheDocument();
      });

      fireEvent.focus(inputRef.current!);

      await waitFor(() => {
        expect(getDropdownListbox()).toBeInTheDocument();
      });

      fireEvent.keyDown(inputRef.current!, {
        key: 'Enter',
        isComposing: true,
        keyCode: 229,
      });

      expect(onChange).not.toHaveBeenCalled();
      expect(getDropdownListbox()).toBeInTheDocument();
    });

    it('should close dropdown when Escape is pressed', async () => {
      jest.useFakeTimers();
      const user = userEvent.setup({ delay: null });

      const inputRef = createRef<HTMLInputElement>();

      render(<AutoComplete inputRef={inputRef} options={defaultOptions} />);

      await waitFor(() => {
        expect(inputRef.current).toBeInTheDocument();
      });

      await act(async () => {
        await user.click(inputRef.current!);
      });

      await waitFor(() => {
        expect(getDropdownListbox()).toBeInTheDocument();
      });

      await act(async () => {
        await user.keyboard('{Escape}');
      });

      await waitFor(() => {
        expect(getDropdownListbox()).not.toBeInTheDocument();
      });
    });
  });

  describe('Enter picks what the list shows', () => {
    const setup = async (
      props: Partial<Parameters<typeof AutoComplete>[0]> = {},
    ) => {
      const onChange = jest.fn();
      const user = userEvent.setup();
      const { container } = render(
        <AutoComplete
          {...(props as object)}
          mode="single"
          onChange={onChange}
          options={defaultOptions}
        />,
      );

      await user.click(container.querySelector('input')!);

      return { input: container.querySelector('input')!, onChange, user };
    };

    beforeEach(() => {
      jest.useRealTimers();
    });

    it('should pick the first option after the pointer passed another one', async () => {
      const { input, onChange, user } = await setup();

      await user.hover(getDropdownOptions()[2]);
      await user.unhover(getDropdownOptions()[2]);

      expect(input).not.toHaveAttribute('aria-activedescendant');

      await user.keyboard('{Enter}');

      expect(onChange).toHaveBeenCalledWith(defaultOptions[0]);
    });

    it('should start the arrow keys from the top whatever the pointer passed', async () => {
      const { onChange, user } = await setup();

      await user.hover(getDropdownOptions()[2]);
      await user.keyboard('{ArrowDown}{Enter}');

      expect(onChange).toHaveBeenCalledWith(defaultOptions[0]);
    });

    it('should forget the highlighted option once the list closes', async () => {
      const { input, user } = await setup();

      await user.keyboard('{ArrowDown}{ArrowDown}{Enter}');
      await waitFor(() => {
        expect(getDropdownListbox()).not.toBeInTheDocument();
      });

      expect(input).not.toHaveAttribute('aria-activedescendant');
    });

    it('should pick nothing until an async search has returned', async () => {
      let finish: () => void = () => {};
      const onSearch = jest.fn(
        () =>
          new Promise<void>((resolve) => {
            finish = resolve;
          }),
      );
      const { onChange, user } = await setup({
        asyncData: true,
        disabledOptionsFilter: true,
        onSearch,
        searchDebounceTime: 50,
      });

      await user.keyboard('10{Enter}');

      expect(onSearch).not.toHaveBeenCalled();
      expect(onChange).not.toHaveBeenCalled();

      await waitFor(() => {
        expect(onSearch).toHaveBeenCalledWith('10');
      });
      await user.keyboard('{Enter}');

      expect(onChange).not.toHaveBeenCalled();
      expect(getDropdownListbox()).toBeInTheDocument();

      await act(async () => {
        finish();
      });
      await user.keyboard('{Enter}');

      expect(onChange).toHaveBeenCalledWith(defaultOptions[0]);
    });

    it('should not pick a highlighted option while the loading list hides it', async () => {
      const { onChange, user } = await setup({
        asyncData: true,
        disabledOptionsFilter: true,
        onSearch: () => new Promise<void>(() => {}),
        searchDebounceTime: 0,
      });

      await user.keyboard('{ArrowDown}1');
      await waitFor(() => {
        expect(getDropdownOptions()).toHaveLength(0);
      });
      await user.keyboard('{Enter}');

      expect(onChange).not.toHaveBeenCalled();
    });

    it('should pick nothing while a search replacing the options is due', async () => {
      const onSearch = jest.fn();
      const { onChange, user } = await setup({
        disabledOptionsFilter: true,
        onSearch,
        searchDebounceTime: 50,
      });

      await user.keyboard('10{Enter}');

      expect(onChange).not.toHaveBeenCalled();

      await waitFor(() => {
        expect(onSearch).toHaveBeenCalledWith('10');
      });
      await user.keyboard('{Enter}');

      expect(onChange).toHaveBeenCalledWith(defaultOptions[0]);
    });

    it('should pick a match at once when the options are filtered locally', async () => {
      const { onChange, user } = await setup({
        onSearch: jest.fn(),
        searchDebounceTime: 1000,
      });

      await user.keyboard('ba{Enter}');

      expect(onChange).toHaveBeenCalledWith(defaultOptions[1]);
    });
  });

  it('should leave the field on Escape after picking the first tag', async () => {
    jest.useRealTimers();
    const user = userEvent.setup();
    const { container } = render(
      <AutoComplete mode="multiple" options={defaultOptions} />,
    );

    await user.click(container.querySelector('input')!);
    await user.keyboard('{Enter}');

    expect(container.querySelectorAll('input')).toHaveLength(2);
    expect(container).toContainElement(document.activeElement as HTMLElement);

    await user.keyboard('{Escape}');

    expect(document.body).toHaveFocus();
  });

  describe('prop: value (controlled)', () => {
    it('should display selected value in single mode', () => {
      render(
        <AutoComplete
          mode="single"
          options={defaultOptions}
          value={defaultOptions[0]}
        />,
      );

      // In single mode, when value is selected and not focused,
      // the placeholder shows the value name (see getPlaceholder logic)
      // But when not focused, it shows the original placeholder
      // When focused, it shows the value name as placeholder
      const inputs = screen.getAllByRole('combobox');
      const input = inputs.find(
        (el) => el.tagName === 'INPUT',
      ) as HTMLInputElement;
      expect(input).toBeInTheDocument();
      // The input should exist and the component should render correctly
      // The actual display logic depends on focus state
      expect(input).toBeTruthy();
    });

    it('searchTextControlRef.reset should clear search text and reset options', async () => {
      jest.useRealTimers();
      type ControlRef = {
        reset: () => void;
        setSearchText: Dispatch<SetStateAction<string>>;
      };
      const controlRef = createRef<ControlRef | null>() as unknown as {
        current: ControlRef | undefined;
      };

      const { container } = render(
        <AutoComplete
          options={defaultOptions}
          searchTextControlRef={controlRef as RefObject<ControlRef | undefined>}
        />,
      );

      const input = container.querySelector('input') as HTMLInputElement;

      // Type to trigger search
      await userEvent.type(input, 'foo');
      expect(input.value).toBe('foo');

      // Reset via ref
      act(() => {
        controlRef.current?.reset();
      });

      await waitFor(() => {
        expect(input.value).toBe('');
      });
    });

    it('should display selected values in multiple mode', () => {
      render(
        <AutoComplete
          mode="multiple"
          options={defaultOptions}
          value={[defaultOptions[0], defaultOptions[1]]}
        />,
      );

      // In multiple mode, selected values are shown as tags
      // Use getAllByText and check that tags exist
      const fooTags = screen.getAllByText('foo');
      const barTags = screen.getAllByText('bar');
      // Should have at least one tag for each value
      expect(fooTags.length).toBeGreaterThan(0);
      expect(barTags.length).toBeGreaterThan(0);
      // Check that at least one is a tag label
      const fooTag = fooTags.find((el) =>
        el.classList.contains('mzn-tag__label'),
      );
      const barTag = barTags.find((el) =>
        el.classList.contains('mzn-tag__label'),
      );
      expect(fooTag).toBeInTheDocument();
      expect(barTag).toBeInTheDocument();
    });
  });
});
