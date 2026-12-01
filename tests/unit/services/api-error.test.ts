import type { AxiosError } from 'axios';
import { describe, expect, it } from 'vitest';
import { ApiClientError } from '@/services/api/api-error';
import type { ApiErrorPayload } from '@/types/api.types';

describe('ApiClientError', () => {
	it('parses structured NestJS validation array errors', () => {
		const axiosError = {
			message: 'Request failed with status code 400',
			response: {
				status: 400,
				data: {
					statusCode: 400,
					message: ['email must be an email', 'password is too short'],
					error: 'Bad Request',
					path: '/api/v1/auth/login',
					timestamp: '2026-11-30T00:00:00.000Z',
				},
			},
		} as AxiosError<ApiErrorPayload>;

		const normalized = ApiClientError.fromAxiosError(axiosError);
		expect(normalized).toBeInstanceOf(ApiClientError);
		expect(normalized.statusCode).toBe(400);
		expect(normalized.message).toBe('email must be an email');
		expect(normalized.details).toHaveLength(2);
		expect(normalized.errorType).toBe('Bad Request');
		expect(normalized.path).toBe('/api/v1/auth/login');
	});

	it('parses single string API error messages', () => {
		const axiosError = {
			message: 'Request failed',
			response: {
				status: 401,
				data: {
					statusCode: 401,
					message: 'Invalid email or password.',
					error: 'Unauthorized',
				},
			},
		} as AxiosError<ApiErrorPayload>;

		const normalized = ApiClientError.fromAxiosError(axiosError);
		expect(normalized.statusCode).toBe(401);
		expect(normalized.message).toBe('Invalid email or password.');
		expect(normalized.details).toEqual([]);
	});

	it('handles timeout and network errors cleanly', () => {
		const timeoutError = {
			code: 'ECONNABORTED',
			message: 'timeout of 15000ms exceeded',
		} as AxiosError<ApiErrorPayload>;

		const networkError = {
			message: 'Network Error',
		} as AxiosError<ApiErrorPayload>;

		expect(ApiClientError.fromAxiosError(timeoutError).statusCode).toBe(408);
		expect(ApiClientError.fromAxiosError(timeoutError).errorType).toBe(
			'TIMEOUT',
		);
		expect(ApiClientError.fromAxiosError(networkError).statusCode).toBe(0);
		expect(ApiClientError.fromAxiosError(networkError).errorType).toBe(
			'NETWORK_ERROR',
		);
	});
});
