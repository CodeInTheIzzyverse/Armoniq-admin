import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ApiClientError } from '@/services/api/api-error';
import { blogService } from '@/services/api/blog.service';
import { httpClient } from '@/services/api/http-client';
import { reviewsService } from '@/services/api/reviews.service';

describe('reviewsService and blogService', () => {
	beforeEach(() => {
		vi.restoreAllMocks();
	});

	it('aggregates admin reviews with fallback, moderates, and deletes reviews', async () => {
		const getSpy = vi.spyOn(httpClient, 'get');
		const patchSpy = vi.spyOn(httpClient, 'patch');
		const deleteSpy = vi.spyOn(httpClient, 'delete');

		// 404 on /reviews/admin falls back to fetching per product
		getSpy
			.mockRejectedValueOnce(
				new ApiClientError({ message: 'Not found', statusCode: 404 }),
			)
			.mockResolvedValueOnce({
				data: {
					data: [
						{
							id: 'r1',
							userId: 'u1',
							productId: 'p1',
							rating: 5,
							title: 'Great!',
							isApproved: true,
							createdAt: '2026-11-01T00:00:00.000Z',
							updatedAt: '2026-11-01T00:00:00.000Z',
						},
					],
					meta: {
						page: 1,
						limit: 50,
						total: 1,
						pages: 1,
						hasNextPage: false,
						hasPreviousPage: false,
					},
				},
			} as never);

		const list = await reviewsService.listAllAdmin([
			{ id: 'p1', name: 'Stratocaster', slug: 'stratocaster' },
		]);
		expect(list).toHaveLength(1);
		expect(list[0]?.productName).toBe('Stratocaster');

		// Direct /reviews/admin succeeds
		getSpy.mockResolvedValueOnce({
			data: { data: [{ id: 'r2', productId: 'p1', rating: 4 }] },
		} as never);
		const direct = await reviewsService.listAllAdmin([
			{ id: 'p1', name: 'Stratocaster', slug: 'stratocaster' },
		]);
		expect(direct[0]?.productName).toBe('Stratocaster');

		patchSpy.mockResolvedValueOnce({
			data: { id: 'r1', isApproved: false },
		} as never);
		const mod = await reviewsService.moderate('r1', false);
		expect(mod.isApproved).toBe(false);
		expect(patchSpy).toHaveBeenCalledWith('/reviews/r1/moderate', {
			isApproved: false,
		});

		deleteSpy.mockResolvedValueOnce({ data: undefined } as never);
		await reviewsService.remove('r1');
		expect(deleteSpy).toHaveBeenCalledWith('/reviews/r1');
	});

	it('performs full CRUD and cleaned admin listing in blogService', async () => {
		const getSpy = vi.spyOn(httpClient, 'get');
		const postSpy = vi.spyOn(httpClient, 'post');
		const patchSpy = vi.spyOn(httpClient, 'patch');
		const deleteSpy = vi.spyOn(httpClient, 'delete');

		getSpy.mockResolvedValueOnce({
			data: {
				data: [],
				meta: {
					page: 1,
					limit: 10,
					total: 0,
					pages: 1,
					hasNextPage: false,
					hasPreviousPage: false,
				},
			},
		} as never);
		await blogService.listAdmin({
			page: 1,
			limit: 10,
			status: 'PUBLISHED',
			tag: '  Guitars  ',
			search: '  Fender  ',
			sortBy: 'publishedAt',
			sortOrder: 'desc',
		});
		expect(getSpy).toHaveBeenCalledWith('/blog/admin', {
			params: {
				page: 1,
				limit: 10,
				status: 'PUBLISHED',
				tag: 'Guitars',
				search: 'Fender',
				sortBy: 'publishedAt',
				sortOrder: 'desc',
			},
		});

		getSpy.mockResolvedValueOnce({ data: { id: 'b1' } } as never);
		await blogService.getByIdOrSlug('b1');
		expect(getSpy).toHaveBeenLastCalledWith('/blog/b1');

		postSpy.mockResolvedValueOnce({ data: { id: 'b2' } } as never);
		await blogService.create({
			title: 'New Article',
			content: 'Full markdown body for the new article.',
			status: 'DRAFT',
		});
		expect(postSpy).toHaveBeenCalledWith(
			'/blog',
			expect.objectContaining({ title: 'New Article' }),
		);

		patchSpy.mockResolvedValueOnce({
			data: { id: 'b2', status: 'PUBLISHED' },
		} as never);
		await blogService.update('b2', { status: 'PUBLISHED' });
		expect(patchSpy).toHaveBeenCalledWith('/blog/b2', {
			status: 'PUBLISHED',
		});

		deleteSpy.mockResolvedValueOnce({ data: undefined } as never);
		await blogService.remove('b2');
		expect(deleteSpy).toHaveBeenCalledWith('/blog/b2');
	});
});
