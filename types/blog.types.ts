import type { PaginatedResponse } from '@/types/dashboard.types';

export type { PaginatedResponse };

export type BlogPostStatus = 'DRAFT' | 'PUBLISHED' | 'ARCHIVED';
export type BlogSortBy = 'publishedAt' | 'createdAt' | 'title';
export type BlogSortOrder = 'asc' | 'desc';

export interface BlogPostAuthor {
	id: string;
	firstName: string;
	lastName: string;
	email: string;
}

export interface BlogPostRecord {
	id: string;
	authorId: string;
	author?: BlogPostAuthor;
	title: string;
	slug: string;
	excerpt?: string;
	content: string;
	coverImage?: string;
	status: BlogPostStatus;
	tags: string[];
	metaTitle?: string;
	metaDescription?: string;
	publishedAt?: string;
	createdAt: string;
	updatedAt: string;
}

export interface BlogPostsQueryParams {
	page?: number;
	limit?: number;
	status?: BlogPostStatus;
	tag?: string;
	search?: string;
	sortBy?: BlogSortBy;
	sortOrder?: BlogSortOrder;
}

export interface CreateBlogPostPayload {
	title: string;
	slug?: string;
	excerpt?: string;
	content: string;
	coverImage?: string;
	status?: BlogPostStatus;
	tags?: string[];
	metaTitle?: string;
	metaDescription?: string;
}

export type UpdateBlogPostPayload = Partial<CreateBlogPostPayload>;

export interface BlogSummaryMetrics {
	totalPosts: number;
	publishedCount: number;
	draftCount: number;
	archivedCount: number;
}
