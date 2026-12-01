import { QueryClient } from '@tanstack/react-query';
import { ApiClientError } from '@/services/api/api-error';

const NON_RETRYABLE_STATUS_CODES = new Set([400, 401, 403, 404, 422, 429]);

export function shouldRetryRequest(
	failureCount: number,
	error: unknown,
): boolean {
	if (failureCount >= 2) {
		return false;
	}

	if (
		error instanceof ApiClientError &&
		NON_RETRYABLE_STATUS_CODES.has(error.statusCode)
	) {
		return false;
	}

	return true;
}

export function createQueryClient(): QueryClient {
	return new QueryClient({
		defaultOptions: {
			queries: {
				staleTime: 60_000,
				gcTime: 5 * 60_000,
				refetchOnWindowFocus: false,
				retry: shouldRetryRequest,
			},
			mutations: {
				retry: false,
			},
		},
	});
}
