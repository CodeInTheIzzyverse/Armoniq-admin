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

export function filterReviewsByCriteria(
	reviews: readonly AdminReviewRecord[],
	criteria: ReviewsFilterCriteria,
): AdminReviewRecord[] {
	const searchNeedle = criteria.search?.trim().toLowerCase() ?? '';
	const customerNeedle = criteria.customer?.trim().toLowerCase() ?? '';
	const productId = criteria.productId?.trim() ?? '';
	const rating = criteria.rating ?? 'all';
	const status = criteria.status ?? 'all';

	const fromDate =
		criteria.dateFrom && isValid(parseISO(criteria.dateFrom))
			? startOfDay(parseISO(criteria.dateFrom))
			: null;
	const toDate =
		criteria.dateTo && isValid(parseISO(criteria.dateTo))
			? endOfDay(parseISO(criteria.dateTo))
			: null;

	return reviews.filter((review) => {
		if (productId && review.productId !== productId) {
			return false;
		}
		if (rating !== 'all' && review.rating !== rating) {
			return false;
		}
		if (status === 'approved' && !review.isApproved) {
			return false;
		}
		if (status === 'hidden' && review.isApproved) {
			return false;
		}

		if (customerNeedle) {
			const authorName = formatReviewAuthorName(review).toLowerCase();
			const userId = review.userId.toLowerCase();
			if (
				!authorName.includes(customerNeedle) &&
				!userId.includes(customerNeedle)
			) {
				return false;
			}
		}

		if (searchNeedle) {
			const titleMatch = review.title.toLowerCase().includes(searchNeedle);
			const commentMatch = (review.comment ?? '')
				.toLowerCase()
				.includes(searchNeedle);
			const productMatch = (review.productName ?? '')
				.toLowerCase()
				.includes(searchNeedle);
			const idMatch = review.id.toLowerCase().includes(searchNeedle);
			if (!titleMatch && !commentMatch && !productMatch && !idMatch) {
				return false;
			}
		}

		if (fromDate || toDate) {
			const created = parseISO(review.createdAt);
			if (!isValid(created)) {
				return false;
			}
			if (fromDate && created.getTime() < fromDate.getTime()) {
				return false;
			}
			if (toDate && created.getTime() > toDate.getTime()) {
				return false;
			}
		}

		return true;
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
