import { Injectable, signal } from '@angular/core';
import type { CalendarMode, DateType } from '@mezzanine-ui/core/calendar';

/**
 * The view state of one `MznCalendar`: the date it is turned to and its
 * drill-down mode stack. It is the state React keeps in `useCalendarControls`.
 *
 * `MznCalendar` creates its own unless an ancestor provides one. A picker that
 * renders its calendar only while open provides one, so the calendar comes
 * back where the user left it, as in React, where the hook lives in a
 * component that stays mounted while the popper unmounts.
 *
 * @example
 * ```ts
 * import { MznCalendarViewState } from '@mezzanine-ui/ng/_internal';
 *
 * @Component({
 *   providers: [MznCalendarViewState],
 *   template: `
 *     @if (open()) {
 *       <div mznCalendar [referenceDate]="referenceDate()"></div>
 *     }
 *   `,
 * })
 * class Picker {}
 * ```
 *
 * @see {@link MznCalendar}
 */
@Injectable()
export class MznCalendarViewState {
  /** Drill-down modes above the calendar's base mode, innermost first. */
  readonly modeStack = signal<ReadonlyArray<CalendarMode>>([]);

  /** The date the calendar is turned to. */
  readonly referenceDate = signal<DateType>('');

  private syncedReferenceDate: DateType | undefined;

  /**
   * Turns the calendar to `date` when it differs from the date last given
   * here, so a calendar created again with an unchanged `referenceDate` keeps
   * the date the user navigated to. An empty date is ignored.
   */
  syncReferenceDate(date: DateType): void {
    if (!date || date === this.syncedReferenceDate) return;

    this.syncedReferenceDate = date;
    this.referenceDate.set(date);
  }
}
