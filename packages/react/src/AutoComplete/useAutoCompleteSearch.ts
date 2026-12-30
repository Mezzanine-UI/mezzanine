import debounce from 'lodash/debounce';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

type UseAutoCompleteSearchParams = {
  asyncData: boolean;
  loading: boolean;
  onSearch?: (input: string) => void | Promise<void>;
  searchDebounceTime: number;
};

type RunSearchOptions = {
  immediate?: boolean;
};

export function useAutoCompleteSearch({
  asyncData,
  loading,
  onSearch,
  searchDebounceTime,
}: UseAutoCompleteSearchParams) {
  const [internalLoading, setInternalLoading] = useState(false);
  const requestSeqRef = useRef(0);
  const isSearchDueRef = useRef(false);

  const executeSearch = useCallback(
    (searchValue: string) => {
      isSearchDueRef.current = false;

      if (!onSearch) {
        if (asyncData) setInternalLoading(false);
        return;
      }

      if (!asyncData) {
        onSearch(searchValue);
        return;
      }

      const currentSeq = requestSeqRef.current + 1;
      requestSeqRef.current = currentSeq;
      setInternalLoading(true);

      try {
        const result = onSearch(searchValue);
        const finalize = () => {
          if (requestSeqRef.current === currentSeq) {
            setInternalLoading(false);
          }
        };

        if (result instanceof Promise) {
          result.finally(finalize);
        } else {
          finalize();
        }
      } catch (error) {
        // Handle synchronous errors that occur before Promise creation
        // Reset loading state to prevent UI from being stuck in loading state
        if (requestSeqRef.current === currentSeq) {
          setInternalLoading(false);
        }
        // Re-throw error to allow calling code to handle it
        // This is necessary because the error occurred synchronously and the caller
        // should be aware of it (e.g., for error logging or user notification)
        throw error;
      }
    },
    [asyncData, onSearch],
  );

  const debouncedSearch = useMemo(
    () => debounce((value: string) => executeSearch(value), searchDebounceTime),
    [executeSearch, searchDebounceTime],
  );

  const cancelSearch = useCallback(() => {
    isSearchDueRef.current = false;
    debouncedSearch.cancel();
  }, [debouncedSearch]);

  useEffect(() => cancelSearch, [cancelSearch]);

  const runSearch = useCallback(
    (searchValue: string, options?: RunSearchOptions) => {
      if (options?.immediate) {
        debouncedSearch.cancel();
        executeSearch(searchValue);
        return;
      }

      if (!searchValue) {
        debouncedSearch.cancel();
        executeSearch(searchValue);
        return;
      }

      isSearchDueRef.current = true;
      debouncedSearch(searchValue);
    },
    [debouncedSearch, executeSearch],
  );

  return {
    cancelSearch,
    internalLoading,
    isLoading: asyncData ? internalLoading || loading : loading,
    /** Whether a typed search still waits for its debounce. */
    isSearchDueRef,
    runSearch,
  };
}
