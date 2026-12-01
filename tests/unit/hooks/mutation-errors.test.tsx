import type { ReactNode } from 'react';
import { renderHook } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
	useCreateCategory,
	useCreateSubcategory,
	useDeleteCategory,
	useDeleteSubcategory,
	useUpdateCategory,
	useUpdateSubcategory,
} from '@/hooks/useCategories';
import {
	useCreateProduct,
	useDeleteProduct,
	useToggleProductFeatured,
	useUpdateProduct,
} from '@/hooks/useProducts';
import { ApiClientError } from '@/services/api/api-error';
import { categoriesService } from '@/services/api/categories.service';
import { productsService } from '@/services/api/products.service';
import { useUiStore } from '@/store/ui.store';

function createWrapper() {
	const client = new QueryClient({
		defaultOptions: {
			queries: { retry: false },
			mutations: { retry: false },
		},
	});
	return function Wrapper({ children }: { children: ReactNode }) {
		return (
			<QueryClientProvider client={client}>
				{children}
			</QueryClientProvider>
		);
	};
}

describe('Category and Product mutation error toast handlers', () => {
	beforeEach(() => {
		vi.restoreAllMocks();
		useUiStore.setState({
			sidebarCollapsed: false,
			mobileDrawerOpen: false,
			theme: 'system',
			toasts: [],
		});
	});

	it('emits error toasts for category and subcategory mutation failures', async () => {
		const apiErr = new ApiClientError({
			message: 'Conflict error',
			statusCode: 409,
		});
		const genericErr = new Error('Network failed');

		vi.spyOn(categoriesService, 'createCategory').mockRejectedValueOnce(
			apiErr,
		);
		vi.spyOn(categoriesService, 'updateCategory').mockRejectedValueOnce(
			genericErr,
		);
		vi.spyOn(categoriesService, 'deleteCategory').mockRejectedValueOnce(
			apiErr,
		);
		vi.spyOn(categoriesService, 'createSubcategory').mockRejectedValueOnce(
			genericErr,
		);
		vi.spyOn(categoriesService, 'updateSubcategory').mockRejectedValueOnce(
			apiErr,
		);
		vi.spyOn(categoriesService, 'deleteSubcategory').mockRejectedValueOnce(
			genericErr,
		);

		const wrapper = createWrapper();
		const { result: createCat } = renderHook(() => useCreateCategory(), {
			wrapper,
		});
		const { result: updateCat } = renderHook(() => useUpdateCategory(), {
			wrapper,
		});
		const { result: deleteCat } = renderHook(() => useDeleteCategory(), {
			wrapper,
		});
		const { result: createSub } = renderHook(() => useCreateSubcategory(), {
			wrapper,
		});
		const { result: updateSub } = renderHook(() => useUpdateSubcategory(), {
			wrapper,
		});
		const { result: deleteSub } = renderHook(() => useDeleteSubcategory(), {
			wrapper,
		});

		await expect(
			createCat.current.mutateAsync({ name: 'Dup' }),
		).rejects.toThrow();
		await expect(
			updateCat.current.mutateAsync({ id: '1', payload: { name: 'X' } }),
		).rejects.toThrow();
		await expect(
			deleteCat.current.mutateAsync({ id: '1' }),
		).rejects.toThrow();
		await expect(
			createSub.current.mutateAsync({ name: 'Sub', categoryId: '1' }),
		).rejects.toThrow();
		await expect(
			updateSub.current.mutateAsync({ id: '1', payload: { name: 'Y' } }),
		).rejects.toThrow();
		await expect(
			deleteSub.current.mutateAsync({ id: '1' }),
		).rejects.toThrow();

		expect(useUiStore.getState().toasts.length).toBeGreaterThanOrEqual(4);
	});

	it('emits error toasts for product mutation failures', async () => {
		const apiErr = new ApiClientError({
			message: 'Validation failed',
			statusCode: 400,
		});
		const genericErr = new Error('Offline');

		vi.spyOn(productsService, 'create').mockRejectedValueOnce(apiErr);
		vi.spyOn(productsService, 'update').mockRejectedValueOnce(genericErr);
		vi.spyOn(productsService, 'remove').mockRejectedValueOnce(apiErr);
		vi.spyOn(productsService, 'setFeatured').mockRejectedValueOnce(
			genericErr,
		);

		const wrapper = createWrapper();
		const { result: createProd } = renderHook(() => useCreateProduct(), {
			wrapper,
		});
		const { result: updateProd } = renderHook(() => useUpdateProduct('p1'), {
			wrapper,
		});
		const { result: deleteProd } = renderHook(() => useDeleteProduct(), {
			wrapper,
		});
		const { result: toggleFeat } = renderHook(
			() => useToggleProductFeatured(),
			{ wrapper },
		);

		await expect(
			createProd.current.mutateAsync({
				name: 'Bad',
				price: 10,
				stock: 1,
				categoryId: '1',
			}),
		).rejects.toThrow();
		await expect(
			updateProd.current.mutateAsync({ price: 20 }),
		).rejects.toThrow();
		await expect(
			deleteProd.current.mutateAsync({ id: 'p1' }),
		).rejects.toThrow();
		await expect(
			toggleFeat.current.mutateAsync({ id: 'p1', isFeatured: true }),
		).rejects.toThrow();

		expect(useUiStore.getState().toasts.length).toBe(4);
	});
});
