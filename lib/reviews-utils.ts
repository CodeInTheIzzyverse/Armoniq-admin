import { endOfDay, isValid, parseISO, startOfDay } from 'date-fns';
import type {
	AdminReviewRecord,
	ReviewsFilterCriteria,
	ReviewSortBy,
	ReviewSummaryMetrics,
} from '@/types/review.types';

export function formatReviewAuthorName(
	review: Pick<AdminReviewRecord, 'author' | 'userId'>,
): string {
	if (!review.author) {
		return `Customer ${review.userId.slice(-6).toUpperCase()}`;
	}
	const full =
		`${review.author.firstName} ${review.author.lastName}`.trim();
	return full || `Customer ${review.userId.slice(-6).toUpperCase()}`;
}

function matchesReviewStatus(
	isApproved: boolean,
	status: 'all' | 'approved' | 'hidden',
): boolean {
	if (status === 'approved') {
		return isApproved;
	}
	if (status === 'hidden') {
		return !isApproved;
	}
	return true;
}

function matchesReviewText(
	review: AdminReviewRecord,
	customerNeedle: string,
	searchNeedle: string,
): boolean {
	if (customerNeedle) {
		const customerHaystack = `${formatReviewAuthorName(review)} ${review.userId}`.toLowerCase();
		if (!customerHaystack.includes(customerNeedle)) {
			return false;
		}
	}

	if (searchNeedle) {
		const searchHaystack = `${review.title} ${review.comment ?? ''} ${review.productName ?? ''} ${review.id}`.toLowerCase();
		if (!searchHaystack.includes(searchNeedle)) {
			return false;
		}
	}

	return true;
}

function matchesReviewDateRange(
	createdAt: string,
	fromDate: Date | null,
	toDate: Date | null,
): boolean {
	if (!fromDate && !toDate) {
		return true;
	}
	const created = parseISO(createdAt);
	if (!isValid(created)) {
		return false;
	}
	const time = created.getTime();
	if (fromDate && time < fromDate.getTime()) {
		return false;
	}
	return !toDate || time <= toDate.getTime();
}

function parseReviewDate(
	iso: string | undefined,
	boundary: 'start' | 'end',
): Date | null {
	if (!iso) {
		return null;
	}
	const parsed = parseISO(iso);
	if (!isValid(parsed)) {
		return null;
	}
	return boundary === 'start' ? startOfDay(parsed) : endOfDay(parsed);
}

export function filterReviewsByCriteria(
	reviews: readonly AdminReviewRecord[],
	criteria: ReviewsFilterCriteria,
): AdminReviewRecord[] {
	const searchNeedle = criteria.search?.trim().toLowerCase() ?? '';
	const customerNeedle = criteria.customer?.trim().toLowerCase() ?? '';
	const productId = criteria.productId?.trim() ?? '';
	const rating = criteria.rating ?? 'all';
	const status = criteria.status ?? 'all';
	const fromDate = parseReviewDate(criteria.dateFrom, 'start');
	const toDate = parseReviewDate(criteria.dateTo, 'end');

	return reviews.filter((review) => {
		if (productId && review.productId !== productId) {
			return false;
		}
		if (rating !== 'all' && review.rating !== rating) {
			return false;
		}
		return (
			matchesReviewStatus(review.isApproved, status) &&
			matchesReviewText(review, customerNeedle, searchNeedle) &&
			matchesReviewDateRange(review.createdAt, fromDate, toDate)
		);
	});
}

export function sortReviews(
	reviews: readonly AdminReviewRecord[],
	sortBy: ReviewSortBy,
): AdminReviewRecord[] {
	return [...reviews].sort((a, b) => {
		const timeA = parseISO(a.createdAt).getTime() || 0;
		const timeB = parseISO(b.createdAt).getTime() || 0;
		switch (sortBy) {
			case 'oldest':
				return timeA - timeB;
			case 'highest':
				return b.rating - a.rating || timeB - timeA;
			case 'lowest':
				return a.rating - b.rating || timeB - timeA;
			case 'newest':
			default:
				return timeB - timeA;
		}
	});
}

export function computeReviewSummaryMetrics(
	reviews: readonly AdminReviewRecord[],
): ReviewSummaryMetrics {
	if (reviews.length === 0) {
		return {
			totalReviews: 0,
			averageRating: 0,
			approvedCount: 0,
			hiddenCount: 0,
			fiveStarPercent: 0,
		};
	}

	let sumRating = 0;
	let approvedCount = 0;
	let hiddenCount = 0;
	let fiveStarCount = 0;

	for (const review of reviews) {
		sumRating += review.rating;
		if (review.isApproved) {
			approvedCount += 1;
		} else {
			hiddenCount += 1;
		}
		if (review.rating === 5) {
			fiveStarCount += 1;
		}
	}

	return {
		totalReviews: reviews.length,
		averageRating: Math.round((sumRating / reviews.length) * 10) / 10,
		approvedCount,
		hiddenCount,
		fiveStarPercent: Math.round((fiveStarCount / reviews.length) * 100),
	};
}
