import { afterEach, describe, expect, it } from 'vitest';
import {
	getApiBaseUrl,
	getApiOrigin,
	getAppName,
	getAppVersion,
	getPublicEnvConfig,
	getSiteUrl,
	getStoreCurrency,
} from '@/lib/env';

describe('env helpers', () => {
	const originalEnv = {
		NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL,
		NEXT_PUBLIC_STORE_CURRENCY: process.env.NEXT_PUBLIC_STORE_CURRENCY,
		NEXT_PUBLIC_APP_NAME: process.env.NEXT_PUBLIC_APP_NAME,
		NEXT_PUBLIC_APP_VERSION: process.env.NEXT_PUBLIC_APP_VERSION,
		NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL,
	};

	afterEach(() => {
		for (const [key, value] of Object.entries(originalEnv)) {
			if (value === undefined) {
				delete process.env[key];
			} else {
				process.env[key] = value;
			}
		}
	});

	it('falls back to localhost defaults when NEXT_PUBLIC variables are unset', () => {
		delete process.env.NEXT_PUBLIC_API_URL;
		delete process.env.NEXT_PUBLIC_APP_NAME;
		delete process.env.NEXT_PUBLIC_APP_VERSION;
		delete process.env.NEXT_PUBLIC_SITE_URL;
		delete process.env.NEXT_PUBLIC_STORE_CURRENCY;

		expect(getApiBaseUrl()).toBe('http://localhost:4000/api/v1');
		expect(getApiOrigin()).toBe('http://localhost:4000');
		expect(getAppName()).toBe('Armoniq Admin');
		expect(getAppVersion()).toBe('0.1.0');
		expect(getSiteUrl()).toBe('http://localhost:3001');
		expect(getPublicEnvConfig()).toEqual({
			apiBaseUrl: 'http://localhost:4000/api/v1',
			apiOrigin: 'http://localhost:4000',
			storeCurrency: 'USD',
			appName: 'Armoniq Admin',
			appVersion: '0.1.0',
			siteUrl: 'http://localhost:3001',
		});
	});

	it('normalizes trailing slashes and avoids duplicating /api/v1', () => {
		process.env.NEXT_PUBLIC_API_URL = 'https://armoniq-api.onrender.com///';
		expect(getApiBaseUrl()).toBe('https://armoniq-api.onrender.com/api/v1');
		expect(getApiOrigin()).toBe('https://armoniq-api.onrender.com');

		process.env.NEXT_PUBLIC_API_URL =
			'https://armoniq-api.onrender.com/api/v1/';
		expect(getApiBaseUrl()).toBe('https://armoniq-api.onrender.com/api/v1');
		expect(getApiOrigin()).toBe('https://armoniq-api.onrender.com');

		process.env.NEXT_PUBLIC_SITE_URL = 'https://admin.armoniq.com///';
		process.env.NEXT_PUBLIC_APP_NAME = 'Armoniq Console';
		process.env.NEXT_PUBLIC_APP_VERSION = '1.0.0';
		expect(getSiteUrl()).toBe('https://admin.armoniq.com');
		expect(getAppName()).toBe('Armoniq Console');
		expect(getAppVersion()).toBe('1.0.0');
	});

	it('resolves store currency with validation and USD default', () => {
		delete process.env.NEXT_PUBLIC_STORE_CURRENCY;
		expect(getStoreCurrency()).toBe('USD');

		process.env.NEXT_PUBLIC_STORE_CURRENCY = 'cop';
		expect(getStoreCurrency()).toBe('COP');

		process.env.NEXT_PUBLIC_STORE_CURRENCY = 'invalid';
		expect(getStoreCurrency()).toBe('USD');
	});
});
