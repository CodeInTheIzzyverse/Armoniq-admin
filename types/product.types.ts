export type ProductSortBy = 'createdAt' | 'name' | 'price' | 'rating';

export type SortOrder = 'asc' | 'desc';

export type MediaFolder =
	| 'products'
	| 'banners'
	| 'slides'
	| 'blog'
	| 'branding'
	| 'users'
	| 'general';

export interface ProductImageItem {
	url: string;
	publicId: string;
	alt?: string;
	order: number;
	width?: number;
	height?: number;
	format?: string;
	bytes?: number;
}

export interface ProductDetail {
	id: string;
	name: string;
	slug: string;
	description?: string;
	price: number;
	stock: number;
	images: ProductImageItem[];
	categoryId: string;
	subcategoryId?: string;
	specifications?: Record<string, unknown>;
	rating: number;
	reviewCount: number;
	isFeatured: boolean;
	isActive: boolean;
	createdAt: string;
	updatedAt: string;
}

export interface ProductsQueryParams {
	page?: number;
	limit?: number;
	search?: string;
	categoryId?: string;
	subcategoryId?: string;
	minPrice?: number;
	maxPrice?: number;
	minRating?: number;
	inStock?: boolean;
	isFeatured?: boolean;
	isActive?: boolean;
	sortBy?: ProductSortBy;
	sortOrder?: SortOrder;
}

export interface CreateProductPayload {
	name: string;
	description?: string;
	price: number;
	stock: number;
	categoryId: string;
	subcategoryId?: string;
	images?: ProductImageItem[];
	specifications?: Record<string, unknown>;
	isFeatured?: boolean;
	isActive?: boolean;
}

export type UpdateProductPayload = Partial<CreateProductPayload>;

export interface SubcategoryRecord {
	id: string;
	name: string;
	slug: string;
	categoryId: string;
	description?: string;
	image?: string;
	isActive: boolean;
	createdAt?: string;
	updatedAt?: string;
}

export interface UploadSignatureRequest {
	folder?: MediaFolder;
	customPublicId?: string;
	transformation?: string;
	tags?: string;
}

export interface UploadSignatureResponse {
	signature: string;
	timestamp: number;
	apiKey: string;
	cloudName: string;
	folder: string;
	uploadUrl: string;
	publicId?: string;
	transformation?: string;
	tags?: string;
}

export interface DeleteMediaResponse {
	result: string;
	publicId: string;
}
