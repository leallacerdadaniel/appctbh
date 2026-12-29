import { formatLongDate, plannedCleanings, weekdayName } from '../cleaning';
import { buildEvents } from '../events';

jest.mock('../bh-time', () => ({ ...jest.requireActual('../bh-time'), bhToday: () => '2026-12-29' }));

describe('plannedCleanings', () => {
  it('keeps the usual dates from today on', () => {
    expect(plannedCleanings(['2026-12-29', '2027-01-12'])).toEqual({ dates: ['2026-12-29', '2027-01-12'], late: false });
  });

  it('says "to confirm" when the usual day went by without a date, and never shows a past day', () => {
    expect(plannedCleanings(['2026-12-21', '2027-01-04'])).toEqual({ dates: ['2027-01-04'], late: true });
  });

  it('is empty on offline copies from before the planned dates', () => {
    expect(plannedCleanings(undefined)).toEqual({ dates: [], late: false });
  });
});

describe('weekdayName', () => {
  it('names the usual day in both languages', () => {
    expect([weekdayName(1, 'fr'), weekdayName(2, 'en'), weekdayName(6, 'fr')]).toEqual(['lundi', 'Tuesday', 'samedi']);
  });

  it('is null without a day', () => {
    expect([weekdayName(null, 'fr'), weekdayName(undefined, 'en'), weekdayName(9, 'fr')]).toEqual([null, null, null]);
  });
});

describe('formatLongDate', () => {
  it('writes the first of the month the French way', () => {
    expect([formatLongDate('2027-02-01', 'fr'), formatLongDate('2027-02-11', 'fr'), formatLongDate('2027-02-01', 'en')]).toEqual([
      'lundi 1er février',
      'jeudi 11 février',
      'Monday, February 1',
    ]);
  });
});

describe('Agenda', () => {
  const stay = { arrival: null, departure: null, moveIn: '2027-01-01', moveOut: '2027-05-01' };

  it('marks a planned cleaning as "to confirm", without a time', () => {
    const planned = buildEvents([2027], { cleanings: [], plannedCleanings: ['2027-01-05'], ...stay }).filter((e) => e.kind === 'cleaning');
    expect(planned).toHaveLength(1);
    expect(planned[0]).toMatchObject({ date: '2027-01-05', title: { fr: 'Ménage prévu (date à confirmer)' } });
    expect(planned[0].time).toBeUndefined();
  });

  it('only shows confirmed cleanings when no planned dates are given (Home)', () => {
    expect(buildEvents([2027], { cleanings: [], ...stay }).some((e) => e.kind === 'cleaning')).toBe(false);
  });
});
