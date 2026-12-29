import { formatQuantity, scaleQuantity } from '@/utils/scaleQuantity';

describe('scaleQuantity', () => {
  it('doubles quantities when servings double', () => {
    expect(scaleQuantity(200, 2, 4)).toBe(400);
  });

  it('scales and rounds a quantity to at most two decimal places', () => {
    expect(scaleQuantity(1, 3, 2)).toBe(0.67);
  });

  it('returns the original quantity when the base serving count is not positive', () => {
    expect(scaleQuantity(125, 0, 4)).toBe(125);
  });
});

describe('formatQuantity', () => {
  it('removes unnecessary trailing zeroes', () => {
    expect(formatQuantity(2)).toBe('2');
    expect(formatQuantity(0.5)).toBe('0.5');
    expect(formatQuantity(1.25)).toBe('1.25');
  });
});
