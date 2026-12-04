import { calculateFine } from './fine-calculator';

describe('calculateFine', () => {
  it('returns zero for an on-time return', () => {
    const dueDate = new Date('2026-01-10T12:00:00Z');
    const returnDate = new Date('2026-01-10T12:00:00Z');

    expect(calculateFine(dueDate, returnDate, 2)).toBe(0);
  });

  it('charges one rate per late day', () => {
    const dueDate = new Date('2026-01-10T12:00:00Z');
    const returnDate = new Date('2026-01-13T12:00:00Z');

    expect(calculateFine(dueDate, returnDate, 2)).toBe(6);
  });
});
