const DEFAULT_API_URL = 'http://localhost:4000';

export function getApiBaseUrl(): string {
	const raw = process.env.NEXT_PUBLIC_API_URL?.trim();
	const base = raw && raw.length > 0 ? raw : DEFAULT_API_URL;
	const normalized = base.replace(/\/+$/, '');

	if (normalized.endsWith('/api/v1')) {
		return normalized;
	}

	return `${normalized}/api/v1`;
}

export function getApiOrigin(): string {
	const raw = process.env.NEXT_PUBLIC_API_URL?.trim();
	const base = raw && raw.length > 0 ? raw : DEFAULT_API_URL;
	return base.replace(/\/+$/, '').replace(/\/api\/v1$/, '');
}
