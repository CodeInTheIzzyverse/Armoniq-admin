import type { AxiosError } from 'axios';
import type { ApiErrorPayload } from '@/types/api.types';

export class ApiClientError extends Error {
	public readonly statusCode: number;
	public readonly errorType: string;
	public readonly details: string[];
	public readonly path?: string;
	public readonly timestamp?: string;

	constructor(params: {
		message: string;
		statusCode: number;
		errorType?: string;
		details?: string[];
		path?: string;
		timestamp?: string;
	}) {
		super(params.message);
		this.name = 'ApiClientError';
		this.statusCode = params.statusCode;
		this.errorType = params.errorType ?? 'API_ERROR';
		this.details = params.details ?? [];
		this.path = params.path;
		this.timestamp = params.timestamp;
	}

	public static fromAxiosError(
		error: AxiosError<ApiErrorPayload>,
	): ApiClientError {
		const statusCode = error.response?.status ?? 0;
		const payload = error.response?.data;

		if (payload) {
			const details = Array.isArray(payload.message)
				? payload.message
				: [];
			const message = Array.isArray(payload.message)
				? payload.message[0] || 'Request validation failed'
				: payload.message || error.message || 'Unexpected API error';

			return new ApiClientError({
				message,
				statusCode: payload.statusCode ?? statusCode,
				errorType: payload.error ?? 'HTTP_ERROR',
				details,
				path: payload.path,
				timestamp: payload.timestamp,
			});
		}

		if (error.code === 'ECONNABORTED') {
			return new ApiClientError({
				message: 'The request timed out. Please try again.',
				statusCode: 408,
				errorType: 'TIMEOUT',
			});
		}

		return new ApiClientError({
			message:
				error.message ||
				'Unable to connect to Armoniq API. Check your network connection.',
			statusCode,
			errorType: 'NETWORK_ERROR',
		});
	}
}
