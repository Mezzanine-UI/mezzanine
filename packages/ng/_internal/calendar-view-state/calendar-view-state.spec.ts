import { MznCalendarViewState } from './calendar-view-state';

describe('MznCalendarViewState', () => {
  it('turns to the first reference date it is given', () => {
    const state = new MznCalendarViewState();

    state.syncReferenceDate('2026-12-23');

    expect(state.referenceDate()).toBe('2026-12-23');
  });

  it('keeps the navigated date when the same reference date is given again', () => {
    const state = new MznCalendarViewState();

    state.syncReferenceDate('2026-12-23');
    state.referenceDate.set('2027-02-23');
    state.syncReferenceDate('2026-12-23');

    expect(state.referenceDate()).toBe('2027-02-23');
  });

  it('turns to a reference date that differs from the last one given', () => {
    const state = new MznCalendarViewState();

    state.syncReferenceDate('2026-12-23');
    state.referenceDate.set('2027-02-23');
    state.syncReferenceDate('2026-06-01');

    expect(state.referenceDate()).toBe('2026-06-01');
  });

  it('turns back to an earlier reference date once another one came between', () => {
    const state = new MznCalendarViewState();

    state.syncReferenceDate('2026-12-23');
    state.syncReferenceDate('2026-06-01');
    state.syncReferenceDate('2026-12-23');

    expect(state.referenceDate()).toBe('2026-12-23');
  });

  it('ignores an empty reference date', () => {
    const state = new MznCalendarViewState();

    state.syncReferenceDate('2026-12-23');
    state.syncReferenceDate('');

    expect(state.referenceDate()).toBe('2026-12-23');
  });
});
