import type {
	CategoryDependencyCheck,
	CategorySortBy,
	CategoryStatusFilter,
} from '@/types/category.types';
import type { CategoryRecord, ProductRecord } from '@/types/dashboard.types';
import type { SortOrder } from '@/types/product.types';

const nameCollator = new Intl.Collator(undefined, {
	numeric: true,
	sensitivity: 'base',
});

function trimBoundaryDashes(value: string): string {
	let start = 0;
	let end = value.length;
	while (start < end && value.codePointAt(start) === 45) {
		start += 1;
	}
	while (end > start && value.codePointAt(end - 1) === 45) {
		end -= 1;
	}
	return value.slice(start, end);
}

export function toSlugPreview(value: string): string {
	const collapsed = value
		.normalize('NFD')
		.replace(/[\u0300-\u036f]/g, '')
		.toLowerCase()
		.trim()
		.replace(/[^a-z0-9]+/g, '-');
	return trimBoundaryDashes(collapsed);
}

export function hasDuplicateName(
	name: string,
	items: ReadonlyArray<{ id: string; name: string; slug: string }>,
	excludeId?: string,
): boolean {
	const candidateSlug = toSlugPreview(name);
	if (!candidateSlug) {
		return false;
	}
	return items.some(
		(item) =>
			item.id !== excludeId &&
			(item.slug.toLowerCase() === candidateSlug ||
				toSlugPreview(item.name) === candidateSlug),
	);
}

export function canDeleteCategory(params: {
	subcategoryCount: number;
	productCount: number;
}): CategoryDependencyCheck {
	const reasons: string[] = [];

	if (params.subcategoryCount > 0) {
		reasons.push(
			`This category still has ${params.subcategoryCount} ${
				params.subcategoryCount === 1 ? 'subcategory' : 'subcategories'
			}. Remove or reassign them first.`,
		);
	}

	if (params.productCount > 0) {
		reasons.push(
			`This category is assigned to ${params.productCount} ${
				params.productCount === 1 ? 'product' : 'products'
			}. Reassign or archive those products first.`,
		);
	}

	return {
		allowed: reasons.length === 0,
		reasons,
	};
}

export function canDeleteSubcategory(params: {
	productCount: number;
}): CategoryDependencyCheck {
	const reasons: string[] = [];

	if (params.productCount > 0) {
		reasons.push(
			`This subcategory is assigned to ${params.productCount} ${
				params.productCount === 1 ? 'product' : 'products'
			}. Reassign or remove those products first.`,
		);
	}

	return {
		allowed: reasons.length === 0,
		reasons,
	};
}

export function computeTaxonomyProductCounts(
	products: readonly ProductRecord[],
): {
	byCategory: Map<string, number>;
	bySubcategory: Map<string, number>;
} {
	const byCategory = new Map<string, number>();
	const bySubcategory = new Map<string, number>();

	for (const product of products) {
		if (product.categoryId) {
			byCategory.set(
				product.categoryId,
				(byCategory.get(product.categoryId) ?? 0) + 1,
			);
		}
		if (product.subcategoryId) {
			bySubcategory.set(
				product.subcategoryId,
				(bySubcategory.get(product.subcategoryId) ?? 0) + 1,
			);
		}
	}

	return { byCategory, bySubcategory };
}

export function filterAndSortCategories(
	categories: readonly CategoryRecord[],
	options: {
		search: string;
		status: CategoryStatusFilter;
		sortBy: CategorySortBy;
		sortOrder: SortOrder;
		subcategoryCounts: ReadonlyMap<string, number>;
		productCounts: ReadonlyMap<string, number>;
	},
): CategoryRecord[] {
	const query = options.search.trim().toLowerCase();

	const filtered = categories.filter((category) => {
		if (options.status === 'active' && !category.isActive) {
			return false;
		}
		if (options.status === 'inactive' && category.isActive) {
			return false;
		}
		if (!query) {
			return true;
		}
		const haystack = `${category.name} ${category.slug} ${category.description ?? ''}`.toLowerCase();
		return haystack.includes(query);
	});

	const factor = options.sortOrder === 'asc' ? 1 : -1;

	return [...filtered].sort((a, b) => {
		switch (options.sortBy) {
			case 'name':
				return factor * nameCollator.compare(a.name, b.name);
			case 'subcategories': {
				const countA = options.subcategoryCounts.get(a.id) ?? 0;
				const countB = options.subcategoryCounts.get(b.id) ?? 0;
				return factor * (countA - countB);
			}
			case 'products': {
				const countA = options.productCounts.get(a.id) ?? 0;
				const countB = options.productCounts.get(b.id) ?? 0;
				return factor * (countA - countB);
			}
			case 'createdAt': {
				const timeA = new Date(a.createdAt).getTime() || 0;
				const timeB = new Date(b.createdAt).getTime() || 0;
				return factor * (timeA - timeB);
			}
		}
	});
}
