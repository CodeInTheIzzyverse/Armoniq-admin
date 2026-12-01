const DEFAULT_API_URL = 'http://localhost:4000';

function stripTrailingSlashes(value: string): string {
	let end = value.length;
	while (end > 0 && value.codePointAt(end - 1) === 47) {
		end -= 1;
	}
	return value.slice(0, end);
}

export function getApiBaseUrl(): string {
	const raw = process.env.NEXT_PUBLIC_API_URL?.trim();
	const base = raw && raw.length > 0 ? raw : DEFAULT_API_URL;
	const normalized = stripTrailingSlashes(base);

	if (normalized.endsWith('/api/v1')) {
		return normalized;
	}

	return `${normalized}/api/v1`;
}

export function getApiOrigin(): string {
	const raw = process.env.NEXT_PUBLIC_API_URL?.trim();
	const base = raw && raw.length > 0 ? raw : DEFAULT_API_URL;
	const normalized = stripTrailingSlashes(base);
	return normalized.endsWith('/api/v1')
		? normalized.slice(0, -'/api/v1'.length)
		: normalized;
}

export function getStoreCurrency(): string {
	const raw = process.env.NEXT_PUBLIC_STORE_CURRENCY?.trim().toUpperCase();
	if (raw && /^[A-Z]{3}$/.test(raw)) {
		return raw;
	}
	return 'USD';
}
