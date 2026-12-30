import {
  Dispatch,
  KeyboardEvent,
  KeyboardEventHandler,
  Ref,
  SetStateAction,
  useCallback,
} from 'react';

import { DropdownOption } from '@mezzanine-ui/core/dropdown/dropdown';
import { isImeComposing } from '@mezzanine-ui/core/utils';

import { createDropdownKeydownHandler } from '../Dropdown/dropdownKeydownHandler';
import { SelectValue } from '../Select/typings';

type UseAutoCompleteKeyboardParams = {
  activeIndex: number | null;
  addable: boolean;
  createSeparators: string[];
  dropdownOptions: DropdownOption[];
  handleActionCustom: () => void;
  handleBulkCreate: (texts: string[]) => void;
  handleDropdownSelect: (option: DropdownOption) => void;
  /** Whether the options on screen are about to be replaced by a search. */
  hasOutdatedOptions: () => boolean;
  inputRef?: Ref<HTMLInputElement>;
  inputPropsOnKeyDown?: KeyboardEventHandler<HTMLInputElement>;
  /** Whether the loading status hides the options. */
  isListHidden: boolean;
  mode: 'single' | 'multiple';
  open: boolean;
  processBulkCreate: (text: string) => string[];
  searchText: string;
  searchTextExistWithoutOption: boolean;
  setActiveIndex: Dispatch<SetStateAction<number | null>>;
  setListboxHasVisualFocus: (focus: boolean) => void;
  setInsertText: (value: string) => void;
  setSearchText: (value: string) => void;
  stepByStepBulkCreate?: boolean;
  toggleOpen: (newOpen: boolean | ((prev: boolean) => boolean)) => void;
  value: SelectValue[] | SelectValue | null | undefined;
  wrappedOnChange: (
    chooseOption: SelectValue | null,
  ) => SelectValue[] | SelectValue | null;
};

function isMultipleValue(
  value: SelectValue[] | SelectValue | null | undefined,
): value is SelectValue[] {
  return Array.isArray(value);
}

export function useAutoCompleteKeyboard({
  activeIndex,
  addable,
  createSeparators,
  dropdownOptions,
  handleActionCustom,
  handleBulkCreate,
  handleDropdownSelect,
  hasOutdatedOptions,
  inputPropsOnKeyDown,
  inputRef,
  isListHidden,
  mode,
  open,
  processBulkCreate,
  searchText,
  searchTextExistWithoutOption,
  setActiveIndex,
  setInsertText,
  setListboxHasVisualFocus,
  setSearchText,
  stepByStepBulkCreate = false,
  toggleOpen,
  value,
  wrappedOnChange,
}: UseAutoCompleteKeyboardParams) {
  const handleKeyDown = useCallback(
    (e: KeyboardEvent<HTMLInputElement>) =>
      createDropdownKeydownHandler({
        activeIndex,
        onEnterSelect: handleDropdownSelect,
        onEscape: () => {
          toggleOpen(false);
          setActiveIndex(null);
          setListboxHasVisualFocus(false);
          if (inputRef && typeof inputRef !== 'function') {
            inputRef.current?.blur();
          }
        },
        open,
        options: dropdownOptions,
        setActiveIndex,
        setListboxHasVisualFocus,
        setOpen: (newOpen) => {
          if (newOpen && !open) {
            toggleOpen(true);
          } else if (!newOpen && open) {
            toggleOpen(false);
          }
        },
      })(e),
    [
      activeIndex,
      dropdownOptions,
      handleDropdownSelect,
      inputRef,
      open,
      setActiveIndex,
      setListboxHasVisualFocus,
      toggleOpen,
    ],
  );

  const handleEnterKey = useCallback(
    (e: KeyboardEvent<HTMLInputElement>) => {
      if (e.key === 'Enter' && open) {
        if (addable && searchText) {
          const hasSeparator = createSeparators.some((sep) =>
            searchText.includes(sep),
          );

          if (hasSeparator && mode === 'multiple') {
            if (stepByStepBulkCreate) {
              e.preventDefault();
              e.stopPropagation();
              handleActionCustom();
              return true;
            }
            e.preventDefault();
            e.stopPropagation();
            const textsToCreate = processBulkCreate(searchText);
            if (textsToCreate.length > 0) {
              handleBulkCreate(textsToCreate);
              setSearchText('');
              setInsertText('');
              return true;
            }
          }

          if (!hasSeparator && searchTextExistWithoutOption) {
            e.preventDefault();
            e.stopPropagation();
            const textsToCreate = processBulkCreate(searchText);
            if (textsToCreate.length > 0) {
              handleBulkCreate(textsToCreate);
              setSearchText('');
              setInsertText('');
            }
            return true;
          }
        }

        if (isListHidden || (activeIndex === null && hasOutdatedOptions())) {
          e.preventDefault();
          e.stopPropagation();
          return true;
        }

        if (activeIndex === null && dropdownOptions.length > 0) {
          e.preventDefault();
          e.stopPropagation();
          const optionToSelect = dropdownOptions[0];
          if (optionToSelect) {
            handleDropdownSelect(optionToSelect);
          }
          return true;
        }
      }

      return false;
    },
    [
      activeIndex,
      addable,
      createSeparators,
      dropdownOptions,
      handleActionCustom,
      handleBulkCreate,
      handleDropdownSelect,
      hasOutdatedOptions,
      isListHidden,
      mode,
      open,
      processBulkCreate,
      searchText,
      searchTextExistWithoutOption,
      setInsertText,
      setSearchText,
      stepByStepBulkCreate,
    ],
  );

  const handleInputKeyDown = useCallback(
    (e: KeyboardEvent<HTMLInputElement>) => {
      if (isImeComposing(e)) return;

      if (handleEnterKey(e)) return;

      if (
        mode === 'multiple' &&
        isMultipleValue(value) &&
        value.length > 0 &&
        !searchText
      ) {
        if (e.key === 'Backspace') {
          e.preventDefault();
          const lastValue = value[value.length - 1];
          if (lastValue) {
            wrappedOnChange(lastValue);
          }
          return;
        }

        if (e.key === 'Delete') {
          e.preventDefault();
          const firstValue = value[0];
          if (firstValue) {
            wrappedOnChange(firstValue);
          }
          return;
        }
      }

      handleKeyDown(e);
      inputPropsOnKeyDown?.(e);
    },
    [
      handleEnterKey,
      handleKeyDown,
      inputPropsOnKeyDown,
      mode,
      searchText,
      value,
      wrappedOnChange,
    ],
  );

  return {
    handleInputKeyDown,
  };
}
