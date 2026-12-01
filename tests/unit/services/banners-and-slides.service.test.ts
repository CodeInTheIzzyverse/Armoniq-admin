import { afterEach, describe, expect, it, vi } from 'vitest';
import { API_ENDPOINTS } from '@/constants/routes';
import { bannersService } from '@/services/api/banners.service';
import { httpClient } from '@/services/api/http-client';
import { slidesService } from '@/services/api/slides.service';

describe('bannersService and slidesService', () => {
	afterEach(() => {
		vi.restoreAllMocks();
	});

	it('calls all banner CRUD endpoints with expected paths and payloads', async () => {
		const getSpy = vi.spyOn(httpClient, 'get').mockResolvedValue({
			data: { data: [], meta: { total: 0 } },
		});
		const postSpy = vi
			.spyOn(httpClient, 'post')
			.mockResolvedValue({ data: { id: 'b1', title: 'Sale' } });
		const patchSpy = vi
			.spyOn(httpClient, 'patch')
			.mockResolvedValue({ data: { id: 'b1', position: 2 } });
		const deleteSpy = vi
			.spyOn(httpClient, 'delete')
			.mockResolvedValue({ data: undefined });

		await bannersService.list({ page: 1, limit: 50 });
		expect(getSpy).toHaveBeenCalledWith(API_ENDPOINTS.BANNERS, {
			params: { page: 1, limit: 50 },
		});

		await bannersService.getById('b1');
		expect(getSpy).toHaveBeenCalledWith('/banners/b1');

		await bannersService.create({
			title: 'Sale',
			image: 'https://example.com/sale.webp',
		});
		expect(postSpy).toHaveBeenCalledWith(API_ENDPOINTS.BANNERS, {
			title: 'Sale',
			image: 'https://example.com/sale.webp',
		});

		await bannersService.update('b1', { position: 2 });
		expect(patchSpy).toHaveBeenCalledWith('/banners/b1', { position: 2 });

		await bannersService.remove('b1');
		expect(deleteSpy).toHaveBeenCalledWith('/banners/b1');
	});

	it('calls all slide CRUD endpoints with expected paths and payloads', async () => {
		const getSpy = vi.spyOn(httpClient, 'get').mockResolvedValue({
			data: { data: [], meta: { total: 0 } },
		});
		const postSpy = vi
			.spyOn(httpClient, 'post')
			.mockResolvedValue({ data: { id: 's1', title: 'Hero' } });
		const patchSpy = vi
			.spyOn(httpClient, 'patch')
			.mockResolvedValue({ data: { id: 's1', order: 1 } });
		const deleteSpy = vi
			.spyOn(httpClient, 'delete')
			.mockResolvedValue({ data: undefined });

		await slidesService.list({ page: 1, limit: 50 });
		expect(getSpy).toHaveBeenCalledWith(API_ENDPOINTS.SLIDES, {
			params: { page: 1, limit: 50 },
		});

		await slidesService.getById('s1');
		expect(getSpy).toHaveBeenCalledWith('/slides/s1');

		await slidesService.create({
			title: 'Hero',
			image: 'https://example.com/hero.webp',
			ctaText: 'Shop',
			ctaLink: '/products',
		});
		expect(postSpy).toHaveBeenCalledWith(API_ENDPOINTS.SLIDES, {
			title: 'Hero',
			image: 'https://example.com/hero.webp',
			ctaText: 'Shop',
			ctaLink: '/products',
		});

		await slidesService.update('s1', { order: 1 });
		expect(patchSpy).toHaveBeenCalledWith('/slides/s1', { order: 1 });

		await slidesService.remove('s1');
		expect(deleteSpy).toHaveBeenCalledWith('/slides/s1');
	});
});
