export interface HateoasLink {
	href: string;
	method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
}

export type HateoasLinks = Record<string, HateoasLink>;

export interface PaginationMeta {
	total: number;
	page: number;
	limit: number;
	totalPages: number;
	hasNextPage: boolean;
	hasPrevPage: boolean;
}

export interface PaginatedResponse<T> {
	data: T[];
	meta: PaginationMeta;
	_links?: HateoasLinks;
}

export interface ApiErrorPayload {
	statusCode: number;
	message: string | string[];
	error?: string;
	path?: string;
	timestamp?: string;
}

export interface BaseQueryParams {
	page?: number;
	limit?: number;
	search?: string;
	sortBy?: string;
	sortOrder?: 'asc' | 'desc';
}
