import { describe, expect, it } from 'vitest';
import {
	formatCompactCurrency,
	formatCurrency,
	formatNumber,
	formatOrderCode,
	formatPercent,
	formatRelativeTime,
	formatShortDate,
} from '@/lib/formatters';

describe('formatters utilities', () => {
	it('formats currencies, compact currencies, numbers, and percentages safely', () => {
		expect(formatCurrency(1499.99, 'USD')).toBe('$1,499.99');
		expect(formatCurrency(Number.NaN, 'USD')).toBe('$0.00');

		expect(formatCompactCurrency(850, 'USD')).toBe('$850.00');
		expect(formatCompactCurrency(12500, 'USD')).toBe('$12.5K');

		expect(formatNumber(12345)).toBe('12,345');
		expect(formatNumber(Number.POSITIVE_INFINITY)).toBe('0');

		expect(formatPercent(87.456)).toBe('87.5%');
		expect(formatPercent(Number.NaN)).toBe('0.0%');
	});

	it('formats dates, relative timestamps, and order codes cleanly', () => {
		expect(formatShortDate('2026-11-15T12:00:00.000Z')).toMatch(
			/Nov 1[45], 2026/,
		);
		expect(formatShortDate('invalid-date')).toBe('—');

		expect(formatRelativeTime(new Date(Date.now() - 60_000))).toContain(
			'ago',
		);
		expect(formatRelativeTime('not-a-date')).toBe('just now');

		expect(formatOrderCode('507f1f77bcf86cd799439077')).toBe('#99439077');
		expect(formatOrderCode('ord123')).toBe('#ORD123');
	});
});
