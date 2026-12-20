import { formatDuration, formatKm, formatPace } from './format';

describe('format', () => {
  it('formats durations', () => {
    expect(formatDuration(0)).toBe('0:00');
    expect(formatDuration(75)).toBe('1:15');
    expect(formatDuration(3725)).toBe('1:02:05');
  });

  it('formats pace, rounding to the second', () => {
    expect(formatPace(320)).toBe('5:20');
    expect(formatPace(359.6)).toBe('6:00');
    expect(formatPace(null)).toBe('--:--');
    expect(formatPace(Infinity)).toBe('--:--');
  });

  it('formats km without rounding up', () => {
    expect(formatKm(5021)).toBe('5.02');
    expect(formatKm(999)).toBe('0.99');
    expect(formatKm(2489.9999)).toBe('2.49');
  });
});
