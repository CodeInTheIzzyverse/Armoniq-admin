import type { ReactNode } from 'react';
import { renderHook } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
	useCreateBanner,
	useDeleteBanner,
	useReorderBanners,
	useUpdateBanner,
} from '@/hooks/useBanners';
import {
	useCreateBlogPost,
	useDeleteBlogPost,
	useUpdateBlogPost,
} from '@/hooks/useBlogPosts';
import {
	useCreateCategory,
	useCreateSubcategory,
	useDeleteCategory,
	useDeleteSubcategory,
	useUpdateCategory,
	useUpdateSubcategory,
} from '@/hooks/useCategories';
import {
	useUpdateOrderStatus,
	useUpdateOrderTracking,
} from '@/hooks/useOrders';
import {
	useCreateProduct,
	useDeleteProduct,
	useToggleProductFeatured,
	useUpdateProduct,
} from '@/hooks/useProducts';
import {
	useCreateSlide,
	useDeleteSlide,
	useReorderSlides,
	useUpdateSlide,
} from '@/hooks/useSlides';
import { useDeleteReview, useModerateReview } from '@/hooks/useReviews';
import { useUpdateStoreSettings } from '@/hooks/useStoreSettings';
import { useUpdateUser } from '@/hooks/useUsers';
import { QUERY_KEYS } from '@/lib/query-keys';
import { ApiClientError } from '@/services/api/api-error';
import { bannersService } from '@/services/api/banners.service';
import { blogService } from '@/services/api/blog.service';
import { categoriesService } from '@/services/api/categories.service';
import { ordersService } from '@/services/api/orders.service';
import { productsService } from '@/services/api/products.service';
import { reviewsService } from '@/services/api/reviews.service';
import { settingsService } from '@/services/api/settings.service';
import { slidesService } from '@/services/api/slides.service';
import { usersService } from '@/services/api/users.service';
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

	it('emits error toasts for banner and slide mutation failures', async () => {
		const apiErr = new ApiClientError({
			message: 'Forbidden',
			statusCode: 403,
		});
		const genericErr = new Error('Timeout');

		vi.spyOn(bannersService, 'create').mockRejectedValueOnce(apiErr);
		vi.spyOn(bannersService, 'update').mockRejectedValue(genericErr);
		vi.spyOn(bannersService, 'remove').mockRejectedValueOnce(apiErr);
		vi.spyOn(slidesService, 'create').mockRejectedValueOnce(genericErr);
		vi.spyOn(slidesService, 'update').mockRejectedValue(apiErr);
		vi.spyOn(slidesService, 'remove').mockRejectedValueOnce(genericErr);

		const wrapper = createWrapper();
		const { result: cBanner } = renderHook(() => useCreateBanner(), {
			wrapper,
		});
		const { result: uBanner } = renderHook(() => useUpdateBanner(), {
			wrapper,
		});
		const { result: dBanner } = renderHook(() => useDeleteBanner(), {
			wrapper,
		});
		const { result: rBanner } = renderHook(() => useReorderBanners(), {
			wrapper,
		});
		const { result: cSlide } = renderHook(() => useCreateSlide(), {
			wrapper,
		});
		const { result: uSlide } = renderHook(() => useUpdateSlide(), {
			wrapper,
		});
		const { result: dSlide } = renderHook(() => useDeleteSlide(), {
			wrapper,
		});
		const { result: rSlide } = renderHook(() => useReorderSlides(), {
			wrapper,
		});

		await expect(
			cBanner.current.mutateAsync({
				title: 'B',
				image: 'https://example.com/b.webp',
			}),
		).rejects.toThrow();
		await expect(
			uBanner.current.mutateAsync({ id: 'b1', payload: { title: 'B2' } }),
		).rejects.toThrow();
		await expect(
			dBanner.current.mutateAsync({ id: 'b1' }),
		).rejects.toThrow();
		await expect(
			rBanner.current.mutateAsync([
				{
					id: 'b2',
					title: 'B2',
					image: 'https://example.com/b2.webp',
					position: 1,
					isActive: true,
					createdAt: '',
					updatedAt: '',
				},
			]),
		).rejects.toThrow();
		await expect(
			cSlide.current.mutateAsync({
				title: 'S',
				image: 'https://example.com/s.webp',
			}),
		).rejects.toThrow();
		await expect(
			uSlide.current.mutateAsync({ id: 's1', payload: { title: 'S2' } }),
		).rejects.toThrow();
		await expect(
			dSlide.current.mutateAsync({ id: 's1' }),
		).rejects.toThrow();
		await expect(
			rSlide.current.mutateAsync([
				{
					id: 's2',
					title: 'S2',
					image: 'https://example.com/s2.webp',
					order: 1,
					isActive: true,
					createdAt: '',
					updatedAt: '',
				},
			]),
		).rejects.toThrow();

		expect(useUiStore.getState().toasts.length).toBeGreaterThanOrEqual(4);
	});

	it('rolls back optimistic banner and slide reorder caches on failure and skips no-op reorders', async () => {
		const client = new QueryClient({
			defaultOptions: {
				queries: { retry: false },
				mutations: { retry: false },
			},
		});
		const wrapper = ({ children }: { children: ReactNode }) => (
			<QueryClientProvider client={client}>{children}</QueryClientProvider>
		);

		const existingBanners = [
			{
				id: 'b1',
				title: 'B1',
				image: 'https://example.com/b1.webp',
				position: 0,
				isActive: true,
				createdAt: '',
				updatedAt: '',
			},
			{
				id: 'b2',
				title: 'B2',
				image: 'https://example.com/b2.webp',
				position: 1,
				isActive: true,
				createdAt: '',
				updatedAt: '',
			},
		];
		const existingSlides = [
			{
				id: 's1',
				title: 'S1',
				image: 'https://example.com/s1.webp',
				order: 0,
				isActive: true,
				createdAt: '',
				updatedAt: '',
			},
			{
				id: 's2',
				title: 'S2',
				image: 'https://example.com/s2.webp',
				order: 1,
				isActive: true,
				createdAt: '',
				updatedAt: '',
			},
		];

		client.setQueryData(QUERY_KEYS.banners.list(), {
			data: existingBanners,
			meta: {
				page: 1,
				limit: 100,
				total: 2,
				pages: 1,
				hasNextPage: false,
				hasPreviousPage: false,
			},
		});
		client.setQueryData(QUERY_KEYS.slides.list(), {
			data: existingSlides,
			meta: {
				page: 1,
				limit: 100,
				total: 2,
				pages: 1,
				hasNextPage: false,
				hasPreviousPage: false,
			},
		});

		const bannerUpdateSpy = vi
			.spyOn(bannersService, 'update')
			.mockRejectedValue(
				new ApiClientError({ message: 'Reorder denied', statusCode: 403 }),
			);
		const slideUpdateSpy = vi
			.spyOn(slidesService, 'update')
			.mockRejectedValue(new Error('Slide reorder timeout'));

		const { result: rBanner } = renderHook(() => useReorderBanners(), {
			wrapper,
		});
		const { result: rSlide } = renderHook(() => useReorderSlides(), {
			wrapper,
		});

		// No-op reorder returns immediately without calling update
		await rBanner.current.mutateAsync(existingBanners);
		await rSlide.current.mutateAsync(existingSlides);
		expect(bannerUpdateSpy).not.toHaveBeenCalled();
		expect(slideUpdateSpy).not.toHaveBeenCalled();

		// Failing reorder rolls back cached lists
		await expect(
			rBanner.current.mutateAsync([
				existingBanners[1]!,
				existingBanners[0]!,
			]),
		).rejects.toThrow();
		await expect(
			rSlide.current.mutateAsync([
				existingSlides[1]!,
				existingSlides[0]!,
			]),
		).rejects.toThrow();

		const cachedBanners = client.getQueryData<{
			data: typeof existingBanners;
		}>(QUERY_KEYS.banners.list());
		expect(cachedBanners?.data[0]?.id).toBe('b1');

		const cachedSlides = client.getQueryData<{
			data: typeof existingSlides;
		}>(QUERY_KEYS.slides.list());
		expect(cachedSlides?.data[0]?.id).toBe('s1');
	});

	it('emits error toasts for order status and tracking mutation failures', async () => {
		const apiErr = new ApiClientError({
			message: 'Invalid order status transition',
			statusCode: 400,
		});
		const genericErr = new Error('Tracking update offline');

		vi.spyOn(ordersService, 'updateStatus')
			.mockRejectedValueOnce(apiErr)
			.mockRejectedValueOnce(genericErr);
		vi.spyOn(ordersService, 'updateTracking')
			.mockRejectedValueOnce(apiErr)
			.mockRejectedValueOnce(genericErr);

		const wrapper = createWrapper();
		const { result: statusHook } = renderHook(() => useUpdateOrderStatus(), {
			wrapper,
		});
		const { result: trackingHook } = renderHook(
			() => useUpdateOrderTracking(),
			{ wrapper },
		);

		await expect(
			statusHook.current.mutateAsync({
				id: 'ord-1',
				payload: { status: 'DELIVERED' },
			}),
		).rejects.toThrow();
		await expect(
			statusHook.current.mutateAsync({
				id: 'ord-1',
				payload: { status: 'CONFIRMED' },
			}),
		).rejects.toThrow();
		await expect(
			trackingHook.current.mutateAsync({
				id: 'ord-1',
				payload: { trackingNumber: 'TRK-100' },
			}),
		).rejects.toThrow();
		await expect(
			trackingHook.current.mutateAsync({
				id: 'ord-1',
				payload: { trackingNumber: 'TRK-101' },
			}),
		).rejects.toThrow();

		expect(useUiStore.getState().toasts.length).toBe(4);
	});

	it('emits error toasts for user management mutation failures', async () => {
		vi.spyOn(usersService, 'update')
			.mockRejectedValueOnce(
				new ApiClientError({ message: 'Forbidden', statusCode: 403 }),
			)
			.mockRejectedValueOnce(new Error('Network down'));

		const wrapper = createWrapper();
		const { result } = renderHook(() => useUpdateUser(), { wrapper });

		await expect(
			result.current.mutateAsync({
				id: 'u2',
				payload: { role: 'ADMIN' },
			}),
		).rejects.toThrow();
		await expect(
			result.current.mutateAsync({
				id: 'u2',
				payload: { isActive: false },
			}),
		).rejects.toThrow();

		expect(useUiStore.getState().toasts.length).toBe(2);
	});

	it('emits error toasts for review and blog mutation failures', async () => {
		const apiErr = new ApiClientError({
			message: 'Slug conflict',
			statusCode: 409,
		});
		const genericErr = new Error('Offline');

		vi.spyOn(reviewsService, 'moderate').mockRejectedValueOnce(apiErr);
		vi.spyOn(reviewsService, 'remove').mockRejectedValueOnce(genericErr);
		vi.spyOn(blogService, 'create').mockRejectedValueOnce(apiErr);
		vi.spyOn(blogService, 'update').mockRejectedValueOnce(genericErr);
		vi.spyOn(blogService, 'remove').mockRejectedValueOnce(apiErr);

		const wrapper = createWrapper();
		const { result: modRev } = renderHook(() => useModerateReview(), {
			wrapper,
		});
		const { result: delRev } = renderHook(() => useDeleteReview(), {
			wrapper,
		});
		const { result: cBlog } = renderHook(() => useCreateBlogPost(), {
			wrapper,
		});
		const { result: uBlog } = renderHook(() => useUpdateBlogPost(), {
			wrapper,
		});
		const { result: dBlog } = renderHook(() => useDeleteBlogPost(), {
			wrapper,
		});

		await expect(
			modRev.current.mutateAsync({ id: 'r1', isApproved: false }),
		).rejects.toThrow();
		await expect(
			delRev.current.mutateAsync({ id: 'r1' }),
		).rejects.toThrow();
		await expect(
			cBlog.current.mutateAsync({
				title: 'Dup',
				content: 'Long enough body text for create.',
			}),
		).rejects.toThrow();
		await expect(
			uBlog.current.mutateAsync({
				id: 'b1',
				payload: { status: 'PUBLISHED' },
			}),
		).rejects.toThrow();
		await expect(
			dBlog.current.mutateAsync({ id: 'b1' }),
		).rejects.toThrow();

		expect(useUiStore.getState().toasts.length).toBeGreaterThanOrEqual(4);
	});

	it('emits error toasts for store settings update failures', async () => {
		vi.spyOn(settingsService, 'update')
			.mockRejectedValueOnce(
				new ApiClientError({ message: 'Invalid URL', statusCode: 400 }),
			)
			.mockRejectedValueOnce(new Error('Settings save failed'));

		const wrapper = createWrapper();
		const { result } = renderHook(() => useUpdateStoreSettings(), {
			wrapper,
		});

		await expect(
			result.current.mutateAsync({ storeName: 'Armoniq' }),
		).rejects.toThrow();
		await expect(
			result.current.mutateAsync({ storeName: 'Armoniq' }),
		).rejects.toThrow();

		expect(useUiStore.getState().toasts.length).toBe(2);
	});
});
