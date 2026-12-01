import { describe, expect, it } from 'vitest';
import {
	computeOrderUpdates,
	fromDateTimeLocalValue,
	getBannerScheduleState,
	reorderArray,
	toDateTimeLocalValue,
} from '@/lib/reorder';
import {
	bannerFormSchema,
	slideFormSchema,
} from '@/lib/validations/marketing.schema';

describe('marketing validation schemas and reorder helpers', () => {
	it('validates banner form schema including link and schedule date ordering', () => {
		expect(
			bannerFormSchema.safeParse({
				title: 'Summer Sale',
				description: 'Save 20% on acoustic guitars',
				image: 'https://res.cloudinary.com/armoniq/image/upload/v1/sale.webp',
				link: '/products?category=guitars',
				position: '1',
				isActive: true,
				startAt: '2026-11-01T10:00',
				endAt: '2026-12-01T10:00',
			}).success,
		).toBe(true);

		// End date before start date rejected
		expect(
			bannerFormSchema.safeParse({
				title: 'Bad Dates',
				image: 'https://example.com/b.webp',
				position: 0,
				isActive: true,
				startAt: '2026-12-10T10:00',
				endAt: '2026-12-01T10:00',
			}).success,
		).toBe(false);

		// Protocol-relative link rejected
		expect(
			bannerFormSchema.safeParse({
				title: 'Bad Link',
				image: 'https://example.com/b.webp',
				link: '//evil.example',
				position: 0,
				isActive: true,
			}).success,
		).toBe(false);

		// Valid http(s) link accepted, invalid/non-http link and invalid image rejected
		expect(
			bannerFormSchema.safeParse({
				title: 'External Promo',
				image: 'http://example.com/b.webp',
				link: 'https://armoniq.com/sale',
				position: 0,
				isActive: true,
			}).success,
		).toBe(true);

		expect(
			bannerFormSchema.safeParse({
				title: 'Malformed Link',
				image: 'https://example.com/b.webp',
				link: 'not a valid url',
				position: 0,
				isActive: true,
			}).success,
		).toBe(false);

		expect(
			bannerFormSchema.safeParse({
				title: 'Bad Image',
				image: 'ftp://example.com/b.webp',
				link: 'javascript:alert(1)',
				position: 0,
				isActive: true,
			}).success,
		).toBe(false);

		expect(
			bannerFormSchema.safeParse({
				title: 'Not a URL Image',
				image: 'relative-image.png',
				position: 0,
				isActive: true,
			}).success,
		).toBe(false);
	});

	it('validates slide form schema requiring destination link when CTA text is provided', () => {
		expect(
			slideFormSchema.safeParse({
				title: 'Craft Your Sound',
				image: 'https://example.com/hero.webp',
				ctaText: 'Shop Now',
				ctaLink: '/products',
				order: '0',
				isActive: true,
			}).success,
		).toBe(true);

		expect(
			slideFormSchema.safeParse({
				title: 'Missing CTA Link',
				image: 'https://example.com/hero.webp',
				ctaText: 'Shop Now',
				ctaLink: '',
				link: '',
				order: 0,
				isActive: true,
			}).success,
		).toBe(false);
	});

	it('reorders arrays cleanly and computes minimal position updates', () => {
		const list = [
			{ id: 'a', order: 0 },
			{ id: 'b', order: 1 },
			{ id: 'c', order: 2 },
		];

		const moved = reorderArray(list, 2, 0);
		expect(moved.map((i) => i.id)).toEqual(['c', 'a', 'b']);
		expect(reorderArray(list, -1, 1).map((i) => i.id)).toEqual([
			'a',
			'b',
			'c',
		]);

		const updates = computeOrderUpdates(moved, (item) => item.order);
		expect(updates).toEqual([
			{ id: 'c', order: 0 },
			{ id: 'a', order: 1 },
			{ id: 'b', order: 2 },
		]);
		expect(computeOrderUpdates(list, (item) => item.order)).toEqual([]);
	});

	it('computes banner schedule states and converts datetime-local strings', () => {
		const now = new Date('2026-12-01T12:00:00.000Z');

		expect(
			getBannerScheduleState(
				{ isActive: false, startAt: undefined, endAt: undefined },
				now,
			),
		).toBe('inactive');

		expect(
			getBannerScheduleState(
				{ isActive: true, startAt: '2026-12-10T00:00:00.000Z' },
				now,
			),
		).toBe('scheduled');

		expect(
			getBannerScheduleState(
				{ isActive: true, endAt: '2026-11-01T00:00:00.000Z' },
				now,
			),
		).toBe('expired');

		expect(
			getBannerScheduleState(
				{
					isActive: true,
					startAt: '2026-11-01T00:00:00.000Z',
					endAt: '2026-12-31T23:59:59.000Z',
				},
				now,
			),
		).toBe('live');

		const local = toDateTimeLocalValue('2026-12-01T12:30:00.000Z');
		expect(local).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/);
		expect(toDateTimeLocalValue('invalid')).toBe('');
		expect(toDateTimeLocalValue(undefined)).toBe('');
		expect(fromDateTimeLocalValue('')).toBeUndefined();
		expect(fromDateTimeLocalValue('not-a-date')).toBeUndefined();
		expect(fromDateTimeLocalValue('2026-12-01T12:30')).toContain('2026-12');
	});
});
