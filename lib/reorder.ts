import type {
	BannerRecord,
	BannerScheduleState,
} from '@/types/marketing.types';

export function reorderArray<T>(
	items: readonly T[],
	fromIndex: number,
	toIndex: number,
): T[] {
	if (
		fromIndex === toIndex ||
		fromIndex < 0 ||
		toIndex < 0 ||
		fromIndex >= items.length ||
		toIndex >= items.length
	) {
		return [...items];
	}

	const next = [...items];
	const [moved] = next.splice(fromIndex, 1);
	if (moved === undefined) {
		return [...items];
	}
	next.splice(toIndex, 0, moved);
	return next;
}

export function computeOrderUpdates<T extends { id: string }>(
	orderedItems: readonly T[],
	getCurrentOrder: (item: T) => number,
): Array<{ id: string; order: number }> {
	const updates: Array<{ id: string; order: number }> = [];
	orderedItems.forEach((item, index) => {
		if (getCurrentOrder(item) !== index) {
			updates.push({ id: item.id, order: index });
		}
	});
	return updates;
}

export function getBannerScheduleState(
	banner: Pick<BannerRecord, 'isActive' | 'startAt' | 'endAt'>,
	referenceDate: Date = new Date(),
): BannerScheduleState {
	if (!banner.isActive) {
		return 'inactive';
	}
	const now = referenceDate.getTime();
	if (banner.startAt) {
		const start = new Date(banner.startAt).getTime();
		if (Number.isFinite(start) && start > now) {
			return 'scheduled';
		}
	}
	if (banner.endAt) {
		const end = new Date(banner.endAt).getTime();
		if (Number.isFinite(end) && end < now) {
			return 'expired';
		}
	}
	return 'live';
}

export function toDateTimeLocalValue(iso?: string): string {
	if (!iso) {
		return '';
	}
	const date = new Date(iso);
	if (Number.isNaN(date.getTime())) {
		return '';
	}
	const pad = (n: number) => String(n).padStart(2, '0');
	return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function fromDateTimeLocalValue(localValue?: string): string | undefined {
	const trimmed = localValue?.trim();
	if (!trimmed) {
		return undefined;
	}
	const parsed = new Date(trimmed);
	if (Number.isNaN(parsed.getTime())) {
		return undefined;
	}
	return parsed.toISOString();
}
