import { APP_ROUTES, PUBLIC_ROUTES } from '@/constants/routes';

export type AuthRedirectReason = 'expired' | 'signed_out';

/**
 * Validates that a redirect target is a safe internal application path
 * and prevents open-redirect attacks (protocol-relative or external URLs).
 */
export function sanitizeRedirectPath(
	candidate: string | null | undefined,
): string {
	if (!candidate) {
		return APP_ROUTES.DASHBOARD;
	}

	const trimmed = candidate.trim();
	if (!trimmed.startsWith('/') || trimmed.startsWith('//')) {
		return APP_ROUTES.DASHBOARD;
	}

	if (trimmed.includes('\\') || /^\/[a-z]+:/i.test(trimmed)) {
		return APP_ROUTES.DASHBOARD;
	}

	const pathOnly = trimmed.split('?')[0];
	const isPublic = PUBLIC_ROUTES.some(
		(route) => pathOnly === route || pathOnly.startsWith(`${route}/`),
	);
	if (isPublic || pathOnly === APP_ROUTES.HOME) {
		return APP_ROUTES.DASHBOARD;
	}

	return trimmed;
}

export function buildLoginRedirectUrl(options?: {
	pathname?: string | null;
	reason?: AuthRedirectReason;
}): string {
	const params = new URLSearchParams();

	if (options?.reason) {
		params.set('reason', options.reason);
	}

	if (options?.pathname) {
		const safePath = sanitizeRedirectPath(options.pathname);
		if (safePath !== APP_ROUTES.DASHBOARD) {
			params.set('redirect', safePath);
		}
	}

	const query = params.toString();
	return query ? `${APP_ROUTES.LOGIN}?${query}` : APP_ROUTES.LOGIN;
}
