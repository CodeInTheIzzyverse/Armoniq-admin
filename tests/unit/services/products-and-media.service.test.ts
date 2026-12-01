import { afterEach, describe, expect, it, vi } from 'vitest';
import { API_ENDPOINTS } from '@/constants/routes';
import { httpClient } from '@/services/api/http-client';
import { mediaService } from '@/services/api/media.service';
import { productsService } from '@/services/api/products.service';

describe('productsService and mediaService', () => {
	afterEach(() => {
		vi.restoreAllMocks();
		vi.unstubAllGlobals();
	});

	it('calls all product CRUD, featured, and taxonomy endpoints accurately', async () => {
		const getSpy = vi.spyOn(httpClient, 'get').mockResolvedValue({
			data: { data: [], meta: { total: 0 } },
		});
		const postSpy = vi
			.spyOn(httpClient, 'post')
			.mockResolvedValue({ data: { id: 'p1', name: 'Strat' } });
		const patchSpy = vi
			.spyOn(httpClient, 'patch')
			.mockResolvedValue({ data: { id: 'p1', isFeatured: true } });
		const deleteSpy = vi
			.spyOn(httpClient, 'delete')
			.mockResolvedValue({ data: { message: 'Deleted' } });

		await productsService.list({
			page: 2,
			limit: 10,
			search: 'guitar',
			categoryId: '',
			isFeatured: true,
		});
		expect(getSpy).toHaveBeenCalledWith(API_ENDPOINTS.PRODUCTS, {
			params: {
				page: 2,
				limit: 10,
				search: 'guitar',
				isFeatured: true,
			},
		});

		await productsService.getById('p1');
		expect(getSpy).toHaveBeenCalledWith('/products/p1');

		await productsService.create({
			name: 'Strat',
			price: 900,
			stock: 5,
			categoryId: 'cat-1',
		});
		expect(postSpy).toHaveBeenCalledWith(API_ENDPOINTS.PRODUCTS, {
			name: 'Strat',
			price: 900,
			stock: 5,
			categoryId: 'cat-1',
		});

		await productsService.update('p1', { price: 950 });
		expect(patchSpy).toHaveBeenCalledWith('/products/p1', { price: 950 });

		await productsService.setFeatured('p1', true);
		expect(patchSpy).toHaveBeenCalledWith('/products/p1/featured', {
			isFeatured: true,
		});

		await productsService.remove('p1', false);
		expect(deleteSpy).toHaveBeenCalledWith('/products/p1', {
			params: undefined,
		});

		await productsService.remove('p1', true);
		expect(deleteSpy).toHaveBeenCalledWith('/products/p1', {
			params: { hard: true },
		});

		await productsService.getCategories();
		expect(getSpy).toHaveBeenCalledWith(API_ENDPOINTS.CATEGORIES, {
			params: { activeOnly: false },
		});

		await productsService.getSubcategoriesByCategory('cat-1');
		expect(getSpy).toHaveBeenCalledWith('/categories/cat-1/subcategories');
	});

	it('signs uploads, posts FormData to Cloudinary, handles errors, and deletes assets', async () => {
		vi.spyOn(httpClient, 'post').mockResolvedValue({
			data: {
				signature: 'sig-123',
				timestamp: 1733000000,
				apiKey: 'key-abc',
				cloudName: 'armoniq',
				folder: 'armoniq/products',
				uploadUrl: 'https://api.cloudinary.com/v1_1/armoniq/image/upload',
				publicId: 'custom-id',
				transformation: 'w_1200,c_limit',
				tags: 'guitar',
			},
		});
		const deleteSpy = vi
			.spyOn(httpClient, 'delete')
			.mockResolvedValue({ data: { result: 'ok', publicId: 'armoniq/products/p1' } });

		const fetchMock = vi.fn().mockResolvedValue({
			ok: true,
			status: 200,
			json: async () => ({
				secure_url: 'https://res.cloudinary.com/armoniq/image/upload/v1/guitar.webp',
				public_id: 'armoniq/products/guitar',
				width: 1200,
				height: 800,
				format: 'webp',
				bytes: 95000,
			}),
		});
		vi.stubGlobal('fetch', fetchMock);

		const file = new File(['image-bytes'], 'fender-strat.webp', {
			type: 'image/webp',
		});
		const result = await mediaService.uploadImage(file, {
			folder: 'products',
			order: 1,
		});

		expect(fetchMock).toHaveBeenCalledWith(
			'https://api.cloudinary.com/v1_1/armoniq/image/upload',
			expect.objectContaining({ method: 'POST' }),
		);
		expect(result).toMatchObject({
			url: 'https://res.cloudinary.com/armoniq/image/upload/v1/guitar.webp',
			publicId: 'armoniq/products/guitar',
			alt: 'fender strat',
			order: 1,
			width: 1200,
		});

		// Verify error mapping on failed Cloudinary response
		fetchMock.mockResolvedValueOnce({
			ok: false,
			status: 400,
			json: async () => ({ error: { message: 'Invalid signature' } }),
		});
		await expect(mediaService.uploadImage(file)).rejects.toThrow(
			'Invalid signature',
		);

		await mediaService.deleteAsset('armoniq/products/p1');
		expect(deleteSpy).toHaveBeenCalledWith(API_ENDPOINTS.MEDIA.BASE, {
			params: { publicId: 'armoniq/products/p1' },
		});
	});
});
