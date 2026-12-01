import { afterEach, describe, expect, it } from 'vitest';
import { getApiBaseUrl, getApiOrigin } from '@/lib/env';

describe('env helpers', () => {
	const originalUrl = process.env.NEXT_PUBLIC_API_URL;

	afterEach(() => {
		if (originalUrl === undefined) {
			delete process.env.NEXT_PUBLIC_API_URL;
		} else {
			process.env.NEXT_PUBLIC_API_URL = originalUrl;
		}
	});

	it('falls back to localhost:4000 when NEXT_PUBLIC_API_URL is unset', () => {
		delete process.env.NEXT_PUBLIC_API_URL;
		expect(getApiBaseUrl()).toBe('http://localhost:4000/api/v1');
		expect(getApiOrigin()).toBe('http://localhost:4000');
	});

	it('normalizes trailing slashes and avoids duplicating /api/v1', () => {
		process.env.NEXT_PUBLIC_API_URL = 'https://armoniq-api.onrender.com///';
		expect(getApiBaseUrl()).toBe('https://armoniq-api.onrender.com/api/v1');
		expect(getApiOrigin()).toBe('https://armoniq-api.onrender.com');

		process.env.NEXT_PUBLIC_API_URL =
			'https://armoniq-api.onrender.com/api/v1/';
		expect(getApiBaseUrl()).toBe('https://armoniq-api.onrender.com/api/v1');
		expect(getApiOrigin()).toBe('https://armoniq-api.onrender.com');
	});
});
