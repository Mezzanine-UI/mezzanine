import {
  ClipboardEventHandler,
  FocusEventHandler,
  KeyboardEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';
import MaskFormat, { getMaskRange } from './MaskFormat';
import { getTemplateWithoutBrackets } from './formatUtils';
import { useCalendarContext } from '../Calendar';
import { useIsomorphicLayoutEffect } from '../hooks/useIsomorphicLayoutEffect';
import Message from '../Message';

export interface UseDateInputFormatterProps {
  /**
   * error messages for different validation scenarios
   * @default { enabled: true, invalidInput: 'Input value is not valid.', invalidPaste: 'Pasted content is not valid.' }
   */
  errorMessages?: {
    enabled?: boolean;
    invalidInput?: string;
    invalidPaste?: string;
  };
  /**
   * Format pattern (e.g., "YYYY-MM-DD", "HH:mm:ss")
   */
  format: string;
  /**
   * Current value
   */
  value?: string;
  /**
   * Change handler receiving formatted value and raw digits.
   * Not called when typed digits reproduce the current `value`.
   */
  onChange?: (formattedValue: string, rawDigits: string) => void;
  /**
   * Input ref for controlling selection
   */
  inputRef?: React.RefObject<HTMLInputElement | null>;
  /**
   * Focus event handler
   */
  onFocus?: FocusEventHandler<HTMLInputElement>;
  /**
   * Blur event handler
   */
  onBlur?: FocusEventHandler<HTMLInputElement>;
  /**
   * Custom validation function. Return true if valid, false to clear the value.
   * Called after format validation passes.
   */
  validate?: (isoDate: string) => boolean;
  /**
   * Callback when a valid ISO date is pasted.
   * This allows parent components to handle cross-field updates
   * (e.g., updating time field when date+time is pasted into date field).
   */
  onPasteIsoValue?: (isoValue: string) => void;
  /**
   * Whether the value is read-only. Typing, Backspace, pasting and the
   * validation on blur then leave the value alone.
   * @default false
   */
  readOnly?: boolean;
}

/**
 * Hook for formatting date/time input with mask format
 */
export function useDateInputFormatter(props: UseDateInputFormatterProps) {
  const {
    errorMessages = {
      enabled: true,
      invalidInput: 'Input value is not valid.',
      invalidPaste: 'Pasted content is not valid.',
    },
    format,
    value: externalValue = '',
    onChange,
    inputRef,
    onFocus: onFocusProp,
    onBlur: onBlurProp,
    validate,
    onPasteIsoValue,
    readOnly = false,
  } = props;

  const { parseFormattedValue, isValid, locale, formatToString } =
    useCalendarContext();

  const maskFormat = useRef(new MaskFormat(format)).current;
  const [internalValue, setInternalValue] = useState(
    externalValue || getTemplateWithoutBrackets(format),
  );

  // Track focus state
  const [focused, setFocused] = useState(false);

  // A new object per request, so typing that leaves the value unchanged still commits
  const [caretRestore, setCaretRestore] = useState<{
    position: number;
  } | null>(null);

  // Keydown reads the caret from the DOM and the next key can arrive within the
  // same frame, so it has to be back in place as soon as the commit lands.
  // `internalValue` re-applies it when the external sync below rewrites the value.
  useIsomorphicLayoutEffect(() => {
    if (caretRestore) {
      inputRef?.current?.setSelectionRange(
        caretRestore.position,
        caretRestore.position,
      );
    }
  }, [caretRestore, inputRef, internalValue]);

  /**
   * Check if value is completely filled and valid
   */
  const isValueComplete = useCallback(
    (val: string): boolean => {
      return maskFormat.match(val);
    },
    [maskFormat],
  );

  // Sync external value - only update internal when external explicitly changes
  const prevExternalValue = useRef(externalValue);
  // Whether the last typed key emitted, so its answer keeps the caret in place
  const awaitingCommit = useRef(false);
  useEffect(() => {
    // Only sync when external value actually changes (not caused by our own onChange)
    if (externalValue !== prevExternalValue.current) {
      prevExternalValue.current = externalValue;

      if (!awaitingCommit.current) {
        setCaretRestore(null);
      }

      awaitingCommit.current = false;

      if (externalValue) {
        setInternalValue(externalValue);
      } else {
        // External cleared - reset to template
        setInternalValue(getTemplateWithoutBrackets(format));
      }
    }
  }, [externalValue, format]);

  /**
   * Trigger value change.
   * `skipIfUnchanged` suppresses onChange when the value equals the committed
   * one; only digit typing passes it, so paste still re-commits for cross-field sync.
   */
  const triggerChange = useCallback(
    (newValue: string, cursorPosition?: number, skipIfUnchanged = false) => {
      setInternalValue(newValue);
      setCaretRestore(
        cursorPosition === undefined ? null : { position: cursorPosition },
      );
      awaitingCommit.current = false;

      // Only trigger onChange if value is complete and valid
      if (
        onChange &&
        isValueComplete(newValue) &&
        !(skipIfUnchanged && newValue === externalValue)
      ) {
        // Try to parse and validate the formatted value
        const isoDate = parseFormattedValue(newValue, format, locale);

        // Validate format and custom validation (e.g., time step)
        if (isoDate && (!validate || validate(isoDate))) {
          const rawDigits = newValue.replace(/[^0-9]/g, '');

          awaitingCommit.current = cursorPosition !== undefined;
          onChange(isoDate, rawDigits);
        } else {
          if (errorMessages.enabled) {
            Message.error(errorMessages.invalidInput);
          }
        }
      }
    },
    [
      errorMessages,
      externalValue,
      onChange,
      isValueComplete,
      parseFormattedValue,
      format,
      validate,
      locale,
    ],
  );

  /**
   * Handle focus event
   */
  const handleFocus: FocusEventHandler<HTMLInputElement> = useCallback(
    (e) => {
      setFocused(true);
      onFocusProp?.(e);
      // If value doesn't match format, fill with format template
      if (!maskFormat.match(internalValue)) {
        triggerChange(getTemplateWithoutBrackets(format));
      }
    },
    [format, internalValue, maskFormat, triggerChange, onFocusProp],
  );

  /**
   * Handle blur event - clear incomplete values
   */
  const handleBlur: FocusEventHandler<HTMLInputElement> = useCallback(
    (e) => {
      setFocused(false);
      setCaretRestore(null);
      onBlurProp?.(e);

      if (readOnly) return;

      // If value is incomplete, clear it and notify parent
      if (!isValueComplete(internalValue)) {
        const templateValue = getTemplateWithoutBrackets(format);
        setInternalValue(templateValue);
        // Notify parent that value is cleared
        if (onChange) {
          onChange('', '');
        }
      } else {
        // Value is complete, validate it
        const isoDate = parseFormattedValue(internalValue, format, locale);

        if (!isoDate) {
          // Invalid date/time format, clear it
          const templateValue = getTemplateWithoutBrackets(format);
          setInternalValue(templateValue);
          if (onChange) {
            onChange('', '');
          }
        } else if (validate && !validate(isoDate)) {
          // Custom validation failed (e.g., time step validation), clear it
          const templateValue = getTemplateWithoutBrackets(format);
          setInternalValue(templateValue);
          if (onChange) {
            onChange('', '');
          }
        }
      }
    },
    [
      format,
      internalValue,
      isValueComplete,
      onChange,
      onBlurProp,
      parseFormattedValue,
      readOnly,
      validate,
      locale,
    ],
  );

  /**
   * Handle key down for mask input
   */
  const handleKeyDown = useCallback(
    (e: KeyboardEvent<HTMLInputElement>) => {
      const { key } = e;
      const templateValue = getTemplateWithoutBrackets(format);

      if (key === 'Tab') {
        e.stopPropagation();
        return;
      }

      if (readOnly) return;

      // Backspace
      if (key === 'Backspace') {
        e.preventDefault();

        const cursorPos = (e.target as HTMLInputElement).selectionStart || 0;
        if (cursorPos === 0) return;

        // Check if cursor is on a separator
        let isSeparatorPos = true;
        for (const cell of maskFormat.maskCells) {
          if (cursorPos > cell.start && cursorPos <= cell.end) {
            isSeparatorPos = false;
            break;
          }
        }

        if (isSeparatorPos) {
          // On separator, move cursor to previous editable position
          let prevPos = cursorPos - 1;
          while (prevPos >= 0) {
            let found = false;
            for (const cell of maskFormat.maskCells) {
              if (prevPos >= cell.start && prevPos < cell.end) {
                // Check if this position has a digit
                if (/\d/.test(internalValue[prevPos])) {
                  found = true;
                  break;
                }
              }
            }
            if (found) break;
            prevPos--;
          }

          if (prevPos < 0) return;

          // Clear that position
          const newValue = internalValue.split('');
          newValue[prevPos] = templateValue[prevPos];
          triggerChange(newValue.join(''), prevPos);
          return;
        }

        // Find which cell the cursor is in
        let targetCellIndex = -1;
        let posInCell = -1;

        for (let i = 0; i < maskFormat.maskCells.length; i++) {
          const cell = maskFormat.maskCells[i];
          if (cursorPos > cell.start && cursorPos <= cell.end) {
            targetCellIndex = i;
            posInCell = cursorPos - cell.start;
            break;
          }
        }

        if (targetCellIndex === -1) return;

        const targetCell = maskFormat.maskCells[targetCellIndex];
        const clearPos = targetCell.start + posInCell - 1;

        // Check if clearing the first position of current cell
        if (posInCell === 1) {
          // Check if entire cell is empty (all format chars)
          let cellIsEmpty = true;
          for (let i = targetCell.start; i < targetCell.end; i++) {
            if (/\d/.test(internalValue[i])) {
              cellIsEmpty = false;
              break;
            }
          }

          if (cellIsEmpty && targetCellIndex > 0) {
            // Jump to previous cell's last position
            const prevCell = maskFormat.maskCells[targetCellIndex - 1];
            let lastDigitPos = prevCell.end - 1;

            // Find last digit in previous cell
            while (lastDigitPos >= prevCell.start) {
              if (/\d/.test(internalValue[lastDigitPos])) {
                break;
              }
              lastDigitPos--;
            }

            if (lastDigitPos >= prevCell.start) {
              const newValue = internalValue.split('');
              newValue[lastDigitPos] = templateValue[lastDigitPos];
              triggerChange(newValue.join(''), lastDigitPos);
              return;
            }
          }
        }

        // Normal clear
        const newValue = internalValue.split('');
        newValue[clearPos] = templateValue[clearPos];
        triggerChange(newValue.join(''), clearPos);
        return;
      }

      // Number input
      if (/^\d$/.test(key)) {
        e.preventDefault();

        const cursorPos = (e.target as HTMLInputElement).selectionStart || 0;

        // Check if cursor is on a separator
        let isSeparatorPos = true;
        let nextEditablePos = cursorPos;

        for (const cell of maskFormat.maskCells) {
          if (cursorPos >= cell.start && cursorPos < cell.end) {
            isSeparatorPos = false;
            break;
          }
        }

        if (isSeparatorPos) {
          // Find next editable position
          for (const cell of maskFormat.maskCells) {
            if (cell.start >= cursorPos) {
              nextEditablePos = cell.start;
              break;
            }
          }
        }

        // Find which cell the cursor is in
        let targetCellIndex = -1;

        for (let i = 0; i < maskFormat.maskCells.length; i++) {
          const cell = maskFormat.maskCells[i];
          if (nextEditablePos >= cell.start && nextEditablePos < cell.end) {
            targetCellIndex = i;
            break;
          }
        }

        if (targetCellIndex === -1) {
          // Not in a valid cell, block input
          return;
        }

        const targetCell = maskFormat.maskCells[targetCellIndex];
        const [minVal, maxVal] = getMaskRange(targetCell.mask || '');

        const posInCell = nextEditablePos - targetCell.start;

        // Typing the first digit of a cell starts a fresh entry (like native
        // date inputs): the old digits are dropped so they are not validated
        // together with the new one, and the cell waits for its remaining digits.
        const baseValue =
          posInCell === 0
            ? internalValue.slice(0, targetCell.start) +
              templateValue.slice(targetCell.start, targetCell.end) +
              internalValue.slice(targetCell.end)
            : internalValue;

        const cellLength = targetCell.end - targetCell.start;
        let digits = key;

        if (posInCell === 0 && cellLength > 1) {
          // No value starting with this digit can reach the minimum
          // (e.g. year 0xxx), block it
          if (parseInt(key.padEnd(cellLength, '9'), 10) < minVal) {
            return;
          }

          // Every value starting with this digit is too large (e.g. month 5x):
          // pad it with leading zeros (5 → 05) to finish the cell, like native
          // date inputs
          if (parseInt(key.padEnd(cellLength, '0'), 10) > maxVal) {
            digits = key.padStart(cellLength, '0');
          }
        }

        // Build the new cell value with the digits at cursor position
        const newCellValue = baseValue
          .slice(targetCell.start, targetCell.end)
          .split('');
        newCellValue.splice(posInCell, digits.length, ...digits);

        // Validate the new cell value
        const newCellStr = newCellValue.join('');

        // Once all positions are filled, validate range
        if (/^\d+$/.test(newCellStr)) {
          const cellNum = parseInt(newCellStr, 10);

          if (cellNum < minVal || cellNum > maxVal) {
            // Invalid, block input
            return;
          }
        }

        const newValue = baseValue.split('');
        newValue.splice(nextEditablePos, digits.length, ...digits);

        // Jump to next cell after filling current cell
        let nextPos = nextEditablePos + digits.length;
        if (
          nextPos >= targetCell.end &&
          targetCellIndex < maskFormat.maskCells.length - 1
        ) {
          // Jump to next cell
          nextPos = maskFormat.maskCells[targetCellIndex + 1].start;
        }

        // Re-typing the committed digits only moves the cursor
        triggerChange(newValue.join(''), nextPos, true);

        return;
      }

      // Block other keys (separators, letters, etc.)
      if (key.length === 1 && !/^\d$/.test(key)) {
        if (!(e.ctrlKey || e.metaKey || e.altKey)) {
          e.preventDefault();
        }
      }
    },
    [format, internalValue, maskFormat, readOnly, triggerChange],
  );

  const handlePaste: ClipboardEventHandler<HTMLInputElement> = useCallback(
    (e) => {
      e.preventDefault();

      if (readOnly) return;

      const pasteData = e.clipboardData.getData('Text');

      if (isValid(pasteData)) {
        // If pasted data is a valid ISO date, format it accordingly
        const parsedDate = formatToString(locale, pasteData, format);

        if (parsedDate) {
          // Notify parent about the full ISO value for cross-field sync
          onPasteIsoValue?.(pasteData);
          triggerChange(parsedDate);

          return;
        }
      }

      const newValueArray = internalValue.split('');

      let pasteIndex = 0;

      for (const cell of maskFormat.maskCells) {
        for (let i = cell.start; i < cell.end; i++) {
          if (pasteIndex >= pasteData.length) {
            break;
          }
          const char = pasteData[pasteIndex];
          if (/\d/.test(char)) {
            newValueArray[i] = char;
            pasteIndex++;
          } else {
            // Skip non-digit characters in paste data
            pasteIndex++;
            i--; // Stay on the same position
          }
        }
        if (pasteIndex >= pasteData.length) {
          break;
        }
      }

      const newValue = newValueArray.join('');

      if (newValue === getTemplateWithoutBrackets(format)) {
        // No valid input from paste
        if (errorMessages.enabled) {
          Message.error(errorMessages.invalidPaste);
        }
      }

      triggerChange(newValue);
    },
    [
      errorMessages,
      internalValue,
      maskFormat,
      onPasteIsoValue,
      readOnly,
      triggerChange,
      isValid,
      format,
      formatToString,
      locale,
    ],
  );

  return {
    value: internalValue,
    focused,
    isComplete: isValueComplete(internalValue),
    handleKeyDown,
    handleFocus,
    handleBlur,
    handlePaste,
  };
}
