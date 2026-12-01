export type CategorySortBy = 'name' | 'createdAt' | 'subcategories' | 'products';

export type CategoryStatusFilter = 'all' | 'active' | 'inactive';

export interface CreateCategoryPayload {
	name: string;
	description?: string;
	image?: string;
	isActive?: boolean;
}

export type UpdateCategoryPayload = Partial<CreateCategoryPayload>;

export interface CreateSubcategoryPayload {
	name: string;
	categoryId: string;
	description?: string;
	image?: string;
	isActive?: boolean;
}

export type UpdateSubcategoryPayload = Partial<CreateSubcategoryPayload>;

export interface CategoryDependencyCheck {
	allowed: boolean;
	reasons: string[];
}
