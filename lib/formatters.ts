import { format, formatDistanceToNow, isValid, parseISO } from 'date-fns';
import { getStoreCurrency } from '@/lib/env';

export function formatCurrency(
	amount: number,
	currency: string = getStoreCurrency(),
): string {
	const safeAmount = Number.isFinite(amount) ? amount : 0;
	return new Intl.NumberFormat('en-US', {
		style: 'currency',
		currency,
		minimumFractionDigits: 2,
		maximumFractionDigits: 2,
	}).format(safeAmount);
}

export function formatCompactCurrency(
	amount: number,
	currency: string = getStoreCurrency(),
): string {
	const safeAmount = Number.isFinite(amount) ? amount : 0;
	if (Math.abs(safeAmount) < 1000) {
		return formatCurrency(safeAmount, currency);
	}
	return new Intl.NumberFormat('en-US', {
		style: 'currency',
		currency,
		notation: 'compact',
		maximumFractionDigits: 1,
	}).format(safeAmount);
}

export function formatNumber(value: number): string {
	const safeValue = Number.isFinite(value) ? value : 0;
	return new Intl.NumberFormat('en-US').format(safeValue);
}

export function formatPercent(value: number): string {
	const safeValue = Number.isFinite(value) ? value : 0;
	return `${safeValue.toFixed(1)}%`;
}

export function formatShortDate(value: string | Date): string {
	const date = typeof value === 'string' ? parseISO(value) : value;
	if (!isValid(date)) {
		return '—';
	}
	return format(date, 'MMM d, yyyy');
}

export function formatRelativeTime(value: string | Date): string {
	const date = typeof value === 'string' ? parseISO(value) : value;
	if (!isValid(date)) {
		return 'just now';
	}
	return formatDistanceToNow(date, { addSuffix: true });
}

export function formatOrderCode(orderId: string): string {
	const clean = orderId.trim();
	if (clean.length <= 8) {
		return `#${clean.toUpperCase()}`;
	}
	return `#${clean.slice(-8).toUpperCase()}`;
}
