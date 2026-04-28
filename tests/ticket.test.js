const { getDeadline, isBreached, timeRemaining } = require('../services/slaService');
const { CATEGORIES, SLA_HOURS } = require('../utils/constants');

describe('slaService', () => {
  test('getDeadline returns a future Date', () => {
    const deadline = getDeadline('Hostel');
    expect(deadline).toBeInstanceOf(Date);
    expect(deadline.getTime()).toBeGreaterThan(Date.now());
  });

  test('getDeadline adds correct hours per category', () => {
    CATEGORIES.forEach((cat) => {
      const before   = Date.now();
      const deadline = getDeadline(cat);
      const diffHrs  = (deadline.getTime() - before) / (1000 * 60 * 60);
      const expected = SLA_HOURS[cat] ?? 48;
      // Allow 1-second tolerance for test execution time
      expect(diffHrs).toBeCloseTo(expected, 1);
    });
  });

  test('isBreached returns false for a future deadline', () => {
    const future = new Date(Date.now() + 60 * 60 * 1000); // 1 hour from now
    expect(isBreached(future)).toBe(false);
  });

  test('isBreached returns true for a past deadline', () => {
    const past = new Date(Date.now() - 60 * 60 * 1000); // 1 hour ago
    expect(isBreached(past)).toBe(true);
  });

  test('timeRemaining returns "SLA breached" for past deadline', () => {
    const past = new Date(Date.now() - 1000);
    expect(timeRemaining(past)).toBe('SLA breached');
  });

  test('timeRemaining returns a string with hours and minutes for future deadline', () => {
    const future = new Date(Date.now() + 2 * 60 * 60 * 1000 + 30 * 60 * 1000); // 2h 30m
    const result = timeRemaining(future);
    expect(result).toMatch(/\d+h \d+m remaining/);
  });
});
