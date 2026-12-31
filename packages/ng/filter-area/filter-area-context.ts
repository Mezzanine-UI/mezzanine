import { InjectionToken } from '@angular/core';
import type { FilterAreaSize } from '@mezzanine-ui/core/filter-area';

export interface FilterAreaContextValue {
  readonly size: FilterAreaSize;
}

/** Provided by FilterArea to hand its size to the filters inside. */
export const MZN_FILTER_AREA_CONTEXT =
  new InjectionToken<FilterAreaContextValue>('MZN_FILTER_AREA_CONTEXT');
