import { describe, it, expect } from 'vitest';
import { formatUSD, formatDateTime } from '../../lib/format';

describe('formatUSD', () => {
  it('formats_zero: formats 0 as $0.00', () => {
    expect(formatUSD(0)).toBe('$0.00');
  });

  it('formats_decimal: formats 12.5 as $12.50', () => {
    expect(formatUSD(12.5)).toBe('$12.50');
  });

  it('formats_thousands: formats 1234.56 as $1,234.56', () => {
    expect(formatUSD(1234.56)).toBe('$1,234.56');
  });
});

describe('formatDateTime', () => {
  it('returns a non-empty string for a valid date', () => {
    const result = formatDateTime(new Date('2024-01-15T10:30:00Z'));
    expect(typeof result).toBe('string');
    expect(result.length).toBeGreaterThan(0);
  });
});
