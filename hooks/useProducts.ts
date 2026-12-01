'use client';

import {
	keepPreviousData,
	useMutation,
	useQuery,
	useQueryClient,
} from '@tanstack/react-query';
import { QUERY_KEYS } from '@/lib/query-keys';
import { ApiClientError } from '@/services/api/api-error';
import { productsService } from '@/services/api/products.service';
import { useUiStore } from '@/store/ui.store';
import type {
	CreateProductPayload,
	ProductsQueryParams,
	UpdateProductPayload,
} from '@/types/product.types';

export function useProductsList(params: ProductsQueryParams) {
	return useQuery({
		queryKey: QUERY_KEYS.products.list(
			params as unknown as Record<string, unknown>,
		),
		queryFn: () => productsService.list(params),
		placeholderData: keepPreviousData,
	});
}

export function useProductDetail(id: string | undefined) {
	return useQuery({
		queryKey: QUERY_KEYS.products.detail(id ?? ''),
		queryFn: () => productsService.getById(id!),
		enabled: Boolean(id),
	});
}

export function useProductCategories() {
	return useQuery({
		queryKey: QUERY_KEYS.categories.list(),
		queryFn: () => productsService.getCategories(),
		staleTime: 60_000,
	});
}

export function useProductSubcategories(categoryId?: string) {
	return useQuery({
		queryKey: QUERY_KEYS.categories.subcategories(categoryId ?? ''),
		queryFn: () => productsService.getSubcategoriesByCategory(categoryId!),
		enabled: Boolean(categoryId),
		staleTime: 60_000,
	});
}

export function useCreateProduct() {
	const queryClient = useQueryClient();
	const addToast = useUiStore((state) => state.addToast);

	return useMutation({
		mutationFn: (payload: CreateProductPayload) =>
			productsService.create(payload),
		onSuccess: (created) => {
			void queryClient.invalidateQueries({
				queryKey: QUERY_KEYS.products.all,
			});
			void queryClient.invalidateQueries({
				queryKey: QUERY_KEYS.dashboard.all,
			});
			addToast({
				title: 'Product created',
				description: `"${created.name}" has been added to the catalog.`,
				variant: 'success',
			});
		},
		onError: (err) => {
			const message =
				err instanceof ApiClientError
					? err.message
					: 'Could not create the product. Please review the form and try again.';
			addToast({
				title: 'Creation failed',
				description: message,
				variant: 'error',
			});
		},
	});
}

export function useUpdateProduct(id: string) {
	const queryClient = useQueryClient();
	const addToast = useUiStore((state) => state.addToast);

	return useMutation({
		mutationFn: (payload: UpdateProductPayload) =>
			productsService.update(id, payload),
		onSuccess: (updated) => {
			queryClient.setQueryData(QUERY_KEYS.products.detail(id), updated);
			void queryClient.invalidateQueries({
				queryKey: QUERY_KEYS.products.all,
			});
			void queryClient.invalidateQueries({
				queryKey: QUERY_KEYS.dashboard.all,
			});
			addToast({
				title: 'Product updated',
				description: `"${updated.name}" changes were saved.`,
				variant: 'success',
			});
		},
		onError: (err) => {
			const message =
				err instanceof ApiClientError
					? err.message
					: 'Could not update the product. Please try again.';
			addToast({
				title: 'Update failed',
				description: message,
				variant: 'error',
			});
		},
	});
}

export function useDeleteProduct() {
	const queryClient = useQueryClient();
	const addToast = useUiStore((state) => state.addToast);

	return useMutation({
		mutationFn: ({
			id,
			hard = false,
		}: {
			id: string;
			name?: string;
			hard?: boolean;
		}) => productsService.remove(id, hard),
		onSuccess: (_result, variables) => {
			void queryClient.invalidateQueries({
				queryKey: QUERY_KEYS.products.all,
			});
			void queryClient.invalidateQueries({
				queryKey: QUERY_KEYS.dashboard.all,
			});
			addToast({
				title: variables.hard
					? 'Product permanently deleted'
					: 'Product deactivated',
				description: variables.name
					? `"${variables.name}" has been ${variables.hard ? 'permanently removed' : 'archived from the storefront'}.`
					: 'Product removed successfully.',
				variant: 'success',
			});
		},
		onError: (err) => {
			const message =
				err instanceof ApiClientError
					? err.message
					: 'Could not delete the product. Please try again.';
			addToast({
				title: 'Deletion failed',
				description: message,
				variant: 'error',
			});
		},
	});
}

export function useToggleProductFeatured() {
	const queryClient = useQueryClient();
	const addToast = useUiStore((state) => state.addToast);

	return useMutation({
		mutationFn: ({
			id,
			isFeatured,
		}: {
			id: string;
			isFeatured: boolean;
		}) => productsService.setFeatured(id, isFeatured),
		onSuccess: (updated) => {
			queryClient.setQueryData(
				QUERY_KEYS.products.detail(updated.id),
				updated,
			);
			void queryClient.invalidateQueries({
				queryKey: QUERY_KEYS.products.all,
			});
			void queryClient.invalidateQueries({
				queryKey: QUERY_KEYS.dashboard.all,
			});
			addToast({
				title: updated.isFeatured
					? 'Added to featured collection'
					: 'Removed from featured collection',
				description: `"${updated.name}" featured status updated.`,
				variant: 'info',
			});
		},
		onError: (err) => {
			const message =
				err instanceof ApiClientError
					? err.message
					: 'Could not update featured status.';
			addToast({
				title: 'Action failed',
				description: message,
				variant: 'error',
			});
		},
	});
}
