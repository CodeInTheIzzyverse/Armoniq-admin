import type { PaginatedResponse } from '@/types/dashboard.types';

export type { PaginatedResponse };

export interface ReviewAuthor {
	id: string;
	firstName: string;
	lastName: string;
	avatar?: string;
}

export interface AdminReviewRecord {
	id: string;
	userId: string;
	productId: string;
	productName?: string;
	productSlug?: string;
	rating: number;
	title: string;
	comment?: string;
	isApproved: boolean;
	author?: ReviewAuthor;
	createdAt: string;
	updatedAt: string;
}

export type ReviewStatusFilter = 'all' | 'approved' | 'hidden';
export type ReviewSortBy = 'newest' | 'oldest' | 'highest' | 'lowest';

export interface ReviewsFilterCriteria {
	search?: string;
	productId?: string;
	rating?: number | 'all';
	customer?: string;
	status?: ReviewStatusFilter;
	dateFrom?: string;
	dateTo?: string;
}

export interface ReviewSummaryMetrics {
	totalReviews: number;
	averageRating: number;
	approvedCount: number;
	hiddenCount: number;
	fiveStarPercent: number;
}
