import { describe, expect, it } from 'vitest';
import { createQueryClient, shouldRetryRequest } from '@/lib/query-client';
import { QUERY_KEYS } from '@/lib/query-keys';
import { ApiClientError } from '@/services/api/api-error';

describe('query client & query keys', () => {
	it('creates a configured QueryClient instance', () => {
		const client = createQueryClient();
		expect(client.getDefaultOptions().queries?.staleTime).toBe(60_000);
		expect(client.getDefaultOptions().queries?.refetchOnWindowFocus).toBe(
			false,
		);
	});

	it('skips retries for non-retryable HTTP errors and limits retry count', () => {
		const unauthorized = new ApiClientError({
			message: 'Unauthorized',
			statusCode: 401,
		});
		const serverError = new ApiClientError({
			message: 'Server Error',
			statusCode: 500,
		});

		expect(shouldRetryRequest(0, unauthorized)).toBe(false);
		expect(shouldRetryRequest(0, serverError)).toBe(true);
		expect(shouldRetryRequest(1, serverError)).toBe(true);
		expect(shouldRetryRequest(2, serverError)).toBe(false);
	});

	it('builds deterministic query keys', () => {
		expect(QUERY_KEYS.auth.me()).toEqual(['auth', 'me']);
		expect(QUERY_KEYS.dashboard.summary()).toEqual([
			'dashboard',
			'summary',
		]);
		expect(QUERY_KEYS.products.list({ page: 2 })).toEqual([
			'products',
			'list',
			{ page: 2 },
		]);
		expect(QUERY_KEYS.products.detail('p1')).toEqual([
			'products',
			'detail',
			'p1',
		]);
		expect(QUERY_KEYS.categories.list()).toEqual(['categories', 'list']);
		expect(QUERY_KEYS.orders.list()).toEqual(['orders', 'list', {}]);
		expect(QUERY_KEYS.orders.detail('o1')).toEqual([
			'orders',
			'detail',
			'o1',
		]);
		expect(QUERY_KEYS.users.list()).toEqual(['users', 'list', {}]);
		expect(QUERY_KEYS.users.detail('u1')).toEqual(['users', 'detail', 'u1']);
		expect(QUERY_KEYS.banners.list()).toEqual(['banners', 'list', {}]);
		expect(QUERY_KEYS.slides.list()).toEqual(['slides', 'list', {}]);
		expect(QUERY_KEYS.blog.list()).toEqual(['blog', 'list', {}]);
		expect(QUERY_KEYS.blog.detail('b1')).toEqual(['blog', 'detail', 'b1']);
		expect(QUERY_KEYS.settings.store()).toEqual(['settings', 'store']);
	});
});
