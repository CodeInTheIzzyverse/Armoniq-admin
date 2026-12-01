'use client';

import { useMemo } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { computeTaxonomyProductCounts } from '@/lib/category-validation';
import { QUERY_KEYS } from '@/lib/query-keys';
import { ApiClientError } from '@/services/api/api-error';
import { categoriesService } from '@/services/api/categories.service';
import { dashboardService } from '@/services/api/dashboard.service';
import { useUiStore } from '@/store/ui.store';
import type {
	CreateCategoryPayload,
	CreateSubcategoryPayload,
	UpdateCategoryPayload,
	UpdateSubcategoryPayload,
} from '@/types/category.types';
import type { SubcategoryRecord } from '@/types/product.types';

export function useCategoriesData() {
	const categoriesQuery = useQuery({
		queryKey: QUERY_KEYS.categories.list(),
		queryFn: () => categoriesService.listCategories(),
	});

	const subcategoriesQuery = useQuery({
		queryKey: QUERY_KEYS.categories.allSubcategories(),
		queryFn: () => categoriesService.listAllSubcategories(),
	});

	const productsQuery = useQuery({
		queryKey: QUERY_KEYS.dashboard.products(),
		queryFn: () => dashboardService.getProducts(100),
		staleTime: 60_000,
	});

	const categories = useMemo(
		() => categoriesQuery.data ?? [],
		[categoriesQuery.data],
	);
	const subcategories = useMemo(
		() => subcategoriesQuery.data ?? [],
		[subcategoriesQuery.data],
	);
	const products = useMemo(
		() => productsQuery.data?.data ?? [],
		[productsQuery.data],
	);

	const subcategoriesByCategory = useMemo(() => {
		const map = new Map<string, SubcategoryRecord[]>();
		for (const sub of subcategories) {
			const existing = map.get(sub.categoryId) ?? [];
			existing.push(sub);
			map.set(sub.categoryId, existing);
		}
		return map;
	}, [subcategories]);

	const subcategoryCounts = useMemo(() => {
		const map = new Map<string, number>();
		for (const [categoryId, list] of subcategoriesByCategory.entries()) {
			map.set(categoryId, list.length);
		}
		return map;
	}, [subcategoriesByCategory]);

	const productCounts = useMemo(
		() => computeTaxonomyProductCounts(products),
		[products],
	);

	return {
		categoriesQuery,
		subcategoriesQuery,
		productsQuery,
		categories,
		subcategories,
		subcategoriesByCategory,
		subcategoryCounts,
		categoryProductCounts: productCounts.byCategory,
		subcategoryProductCounts: productCounts.bySubcategory,
		totalCatalogProducts: products.length,
	};
}

export function useCreateCategory() {
	const queryClient = useQueryClient();
	const addToast = useUiStore((state) => state.addToast);

	return useMutation({
		mutationFn: (payload: CreateCategoryPayload) =>
			categoriesService.createCategory(payload),
		onSuccess: (created) => {
			void queryClient.invalidateQueries({
				queryKey: QUERY_KEYS.categories.all,
			});
			void queryClient.invalidateQueries({
				queryKey: QUERY_KEYS.dashboard.all,
			});
			addToast({
				title: 'Category created',
				description: `"${created.name}" is now available in the taxonomy.`,
				variant: 'success',
			});
		},
		onError: (err) => {
			addToast({
				title: 'Could not create category',
				description:
					err instanceof ApiClientError
						? err.message
						: 'Please verify the category name is unique and try again.',
				variant: 'error',
			});
		},
	});
}

export function useUpdateCategory() {
	const queryClient = useQueryClient();
	const addToast = useUiStore((state) => state.addToast);

	return useMutation({
		mutationFn: ({
			id,
			payload,
		}: {
			id: string;
			payload: UpdateCategoryPayload;
		}) => categoriesService.updateCategory(id, payload),
		onSuccess: (updated) => {
			void queryClient.invalidateQueries({
				queryKey: QUERY_KEYS.categories.all,
			});
			void queryClient.invalidateQueries({
				queryKey: QUERY_KEYS.dashboard.all,
			});
			addToast({
				title: 'Category updated',
				description: `"${updated.name}" changes were saved.`,
				variant: 'success',
			});
		},
		onError: (err) => {
			addToast({
				title: 'Update failed',
				description:
					err instanceof ApiClientError
						? err.message
						: 'Could not update category.',
				variant: 'error',
			});
		},
	});
}

export function useDeleteCategory() {
	const queryClient = useQueryClient();
	const addToast = useUiStore((state) => state.addToast);

	return useMutation({
		mutationFn: ({ id }: { id: string; name?: string }) =>
			categoriesService.deleteCategory(id),
		onSuccess: (_res, variables) => {
			void queryClient.invalidateQueries({
				queryKey: QUERY_KEYS.categories.all,
			});
			void queryClient.invalidateQueries({
				queryKey: QUERY_KEYS.dashboard.all,
			});
			addToast({
				title: 'Category deleted',
				description: variables.name
					? `"${variables.name}" was removed from the catalog.`
					: 'Category removed.',
				variant: 'success',
			});
		},
		onError: (err) => {
			addToast({
				title: 'Cannot delete category',
				description:
					err instanceof ApiClientError
						? err.message
						: 'Ensure no subcategories or products depend on this category.',
				variant: 'error',
			});
		},
	});
}

export function useCreateSubcategory() {
	const queryClient = useQueryClient();
	const addToast = useUiStore((state) => state.addToast);

	return useMutation({
		mutationFn: (payload: CreateSubcategoryPayload) =>
			categoriesService.createSubcategory(payload),
		onSuccess: (created) => {
			void queryClient.invalidateQueries({
				queryKey: QUERY_KEYS.categories.all,
			});
			addToast({
				title: 'Subcategory created',
				description: `"${created.name}" has been assigned to its category.`,
				variant: 'success',
			});
		},
		onError: (err) => {
			addToast({
				title: 'Could not create subcategory',
				description:
					err instanceof ApiClientError
						? err.message
						: 'Verify the subcategory name and parent category.',
				variant: 'error',
			});
		},
	});
}

export function useUpdateSubcategory() {
	const queryClient = useQueryClient();
	const addToast = useUiStore((state) => state.addToast);

	return useMutation({
		mutationFn: ({
			id,
			payload,
		}: {
			id: string;
			payload: UpdateSubcategoryPayload;
		}) => categoriesService.updateSubcategory(id, payload),
		onSuccess: (updated) => {
			void queryClient.invalidateQueries({
				queryKey: QUERY_KEYS.categories.all,
			});
			addToast({
				title: 'Subcategory updated',
				description: `"${updated.name}" changes were saved.`,
				variant: 'success',
			});
		},
		onError: (err) => {
			addToast({
				title: 'Update failed',
				description:
					err instanceof ApiClientError
						? err.message
						: 'Could not update subcategory.',
				variant: 'error',
			});
		},
	});
}

export function useDeleteSubcategory() {
	const queryClient = useQueryClient();
	const addToast = useUiStore((state) => state.addToast);

	return useMutation({
		mutationFn: ({ id }: { id: string; name?: string }) =>
			categoriesService.deleteSubcategory(id),
		onSuccess: (_res, variables) => {
			void queryClient.invalidateQueries({
				queryKey: QUERY_KEYS.categories.all,
			});
			addToast({
				title: 'Subcategory deleted',
				description: variables.name
					? `"${variables.name}" was removed.`
					: 'Subcategory removed.',
				variant: 'success',
			});
		},
		onError: (err) => {
			addToast({
				title: 'Cannot delete subcategory',
				description:
					err instanceof ApiClientError
						? err.message
						: 'Ensure no products are assigned to this subcategory.',
				variant: 'error',
			});
		},
	});
}
