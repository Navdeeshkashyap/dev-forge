const { checkEscalation } = require('../services/escalationService');

// Mock the Ticket model so tests don't need a real DB connection
jest.mock('../models/Ticket', () => ({
  findByIdAndUpdate: jest.fn().mockResolvedValue({}),
}));

describe('escalationService.checkEscalation', () => {
  test('returns "none" for count below trending threshold (10)', async () => {
    const level = await checkEscalation('fakeId', 5);
    expect(level).toBe('none');
  });

  test('returns "trending" at exactly 10 votes', async () => {
    const level = await checkEscalation('fakeId', 10);
    expect(level).toBe('trending');
  });

  test('returns "dean" at exactly 25 votes', async () => {
    const level = await checkEscalation('fakeId', 25);
    expect(level).toBe('dean');
  });

  test('returns "grievance" at exactly 50 votes', async () => {
    const level = await checkEscalation('fakeId', 50);
    expect(level).toBe('grievance');
  });

  test('returns "grievance" for counts beyond 50', async () => {
    const level = await checkEscalation('fakeId', 200);
    expect(level).toBe('grievance');
  });
});
