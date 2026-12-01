import { describe, expect, it } from 'vitest';
import {
	canDeleteCategory,
	canDeleteSubcategory,
	computeTaxonomyProductCounts,
	filterAndSortCategories,
	hasDuplicateName,
	toSlugPreview,
} from '@/lib/category-validation';
import {
	categoryFormSchema,
	subcategoryFormSchema,
} from '@/lib/validations/category.schema';
import type { CategoryRecord, ProductRecord } from '@/types/dashboard.types';

const SAMPLE_CATEGORIES: CategoryRecord[] = [
	{
		id: 'cat-1',
		name: 'Guitars',
		slug: 'guitars',
		description: 'Electric and acoustic guitars',
		isActive: true,
		createdAt: '2026-10-01T00:00:00.000Z',
		updatedAt: '2026-10-01T00:00:00.000Z',
	},
	{
		id: 'cat-2',
		name: 'Audio Interfaces',
		slug: 'audio-interfaces',
		description: 'Studio recording gear',
		isActive: false,
		createdAt: '2026-11-15T00:00:00.000Z',
		updatedAt: '2026-11-15T00:00:00.000Z',
	},
];

describe('category validation schemas and pure helpers', () => {
	it('validates category and subcategory forms including optional URL validation', () => {
		expect(
			categoryFormSchema.safeParse({
				name: 'Keyboards',
				description: 'Digital pianos and synths',
				image: 'https://example.com/keyboards.webp',
				isActive: true,
			}).success,
		).toBe(true);

		expect(
			categoryFormSchema.safeParse({
				name: 'A',
				image: 'ftp://invalid',
				isActive: true,
			}).success,
		).toBe(false);

		expect(
			subcategoryFormSchema.safeParse({
				name: 'Synthesizers',
				categoryId: 'cat-1',
				isActive: true,
			}).success,
		).toBe(true);

		expect(
			subcategoryFormSchema.safeParse({
				name: 'Synthesizers',
				categoryId: '',
				isActive: true,
			}).success,
		).toBe(false);
	});

	it('normalizes slugs and detects duplicate names excluding edited record', () => {
		expect(toSlugPreview('  Guitarras Eléctricas! ')).toBe(
			'guitarras-electricas',
		);

		expect(hasDuplicateName('Guitars', SAMPLE_CATEGORIES)).toBe(true);
		expect(hasDuplicateName('  guitars ', SAMPLE_CATEGORIES, 'cat-1')).toBe(
			false,
		);
		expect(hasDuplicateName('Drums', SAMPLE_CATEGORIES)).toBe(false);
	});

	it('enforces referential integrity checks before deleting categories or subcategories', () => {
		const blockedBoth = canDeleteCategory({
			subcategoryCount: 2,
			productCount: 5,
		});
		expect(blockedBoth.allowed).toBe(false);
		expect(blockedBoth.reasons).toHaveLength(2);

		const allowedCat = canDeleteCategory({
			subcategoryCount: 0,
			productCount: 0,
		});
		expect(allowedCat.allowed).toBe(true);
		expect(allowedCat.reasons).toEqual([]);

		expect(canDeleteSubcategory({ productCount: 1 }).allowed).toBe(false);
		expect(canDeleteSubcategory({ productCount: 0 }).allowed).toBe(true);
	});

	it('computes product counts and filters/sorts categories deterministically', () => {
		const products: ProductRecord[] = [
			{
				id: 'p1',
				name: 'Strat',
				slug: 'strat',
				price: 900,
				stock: 5,
				images: [],
				categoryId: 'cat-1',
				subcategoryId: 'sub-1',
				rating: 5,
				reviewCount: 1,
				isFeatured: true,
				isActive: true,
				createdAt: '2026-10-01T00:00:00.000Z',
				updatedAt: '2026-10-01T00:00:00.000Z',
			},
		];

		const counts = computeTaxonomyProductCounts(products);
		expect(counts.byCategory.get('cat-1')).toBe(1);
		expect(counts.bySubcategory.get('sub-1')).toBe(1);

		const subCounts = new Map([
			['cat-1', 3],
			['cat-2', 0],
		]);

		const byName = filterAndSortCategories(SAMPLE_CATEGORIES, {
			search: '',
			status: 'all',
			sortBy: 'name',
			sortOrder: 'asc',
			subcategoryCounts: subCounts,
			productCounts: counts.byCategory,
		});
		expect(byName.map((c) => c.id)).toEqual(['cat-2', 'cat-1']);

		const activeOnly = filterAndSortCategories(SAMPLE_CATEGORIES, {
			search: 'guitar',
			status: 'active',
			sortBy: 'products',
			sortOrder: 'desc',
			subcategoryCounts: subCounts,
			productCounts: counts.byCategory,
		});
		expect(activeOnly.map((c) => c.id)).toEqual(['cat-1']);

		const bySub = filterAndSortCategories(SAMPLE_CATEGORIES, {
			search: '',
			status: 'all',
			sortBy: 'subcategories',
			sortOrder: 'desc',
			subcategoryCounts: subCounts,
			productCounts: counts.byCategory,
		});
		expect(bySub[0]?.id).toBe('cat-1');

		const byDate = filterAndSortCategories(SAMPLE_CATEGORIES, {
			search: '',
			status: 'all',
			sortBy: 'createdAt',
			sortOrder: 'desc',
			subcategoryCounts: subCounts,
			productCounts: counts.byCategory,
		});
		expect(byDate[0]?.id).toBe('cat-2');
	});
});
