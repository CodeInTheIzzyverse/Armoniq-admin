import { describe, expect, it } from 'vitest';
import {
	buildLoginRedirectUrl,
	sanitizeRedirectPath,
} from '@/lib/auth-redirect';

describe('auth-redirect utilities', () => {
	it('allows valid internal protected paths and rejects unsafe redirects', () => {
		expect(sanitizeRedirectPath('/orders')).toBe('/orders');
		expect(sanitizeRedirectPath('/products/123?tab=inventory')).toBe(
			'/products/123?tab=inventory',
		);

		expect(sanitizeRedirectPath(null)).toBe('/dashboard');
		expect(sanitizeRedirectPath('')).toBe('/dashboard');
		expect(sanitizeRedirectPath('   ')).toBe('/dashboard');
		expect(sanitizeRedirectPath('https://evil.example/phish')).toBe(
			'/dashboard',
		);
		expect(sanitizeRedirectPath('//evil.example/phish')).toBe('/dashboard');
		expect(sanitizeRedirectPath('/\\evil.example')).toBe('/dashboard');
		expect(sanitizeRedirectPath('/login')).toBe('/dashboard');
		expect(sanitizeRedirectPath('/login?reason=expired')).toBe('/dashboard');
		expect(sanitizeRedirectPath('/unauthorized')).toBe('/dashboard');
		expect(sanitizeRedirectPath('/')).toBe('/dashboard');
	});

	it('builds clean login redirect URLs with optional redirect and reason params', () => {
		expect(buildLoginRedirectUrl({ pathname: '/dashboard' })).toBe('/login');
		expect(buildLoginRedirectUrl({ pathname: '/' })).toBe('/login');
		expect(buildLoginRedirectUrl({ pathname: '/orders' })).toBe(
			'/login?redirect=%2Forders',
		);
		expect(
			buildLoginRedirectUrl({ pathname: '/orders', reason: 'expired' }),
		).toBe('/login?reason=expired&redirect=%2Forders');
		expect(
			buildLoginRedirectUrl({
				pathname: '/dashboard',
				reason: 'signed_out',
			}),
		).toBe('/login?reason=signed_out');
	});
});
