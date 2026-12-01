'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
	Calendar,
	CheckCircle2,
	EyeOff,
	FilterX,
	MessageSquareQuote,
	Package,
	RefreshCw,
	Search,
	Star,
	Trash2,
	UserSearch,
} from 'lucide-react';
import { ADMIN_PERMISSIONS } from '@/constants/permissions';
import { APP_ROUTES } from '@/constants/routes';
import {
	useAdminReviews,
	useDeleteReview,
	useModerateReview,
} from '@/hooks/useReviews';
import { formatRelativeTime, formatShortDate } from '@/lib/formatters';
import { isDateRangeValid } from '@/lib/order-lifecycle';
import {
	computeReviewSummaryMetrics,
	filterReviewsByCriteria,
	formatReviewAuthorName,
	sortReviews,
} from '@/lib/reviews-utils';
import { PermissionGate } from '@/components/Feature/Auth/PermissionGate';
import { Button } from '@/components/UI/Button/Button';
import { ConfirmDialog } from '@/components/UI/ConfirmDialog/ConfirmDialog';
import { Pagination } from '@/components/UI/Pagination/Pagination';
import { StatusBadge } from '@/components/UI/StatusBadge/StatusBadge';
import {
	WidgetEmpty,
	WidgetError,
	WidgetSkeleton,
} from '@/components/UI/WidgetState/WidgetState';
import type {
	AdminReviewRecord,
	ReviewSortBy,
	ReviewStatusFilter,
} from '@/types/review.types';
import './ReviewsManager.scss';

const PAGE_SIZE = 10;

function StarRatingDisplay({ rating }: { rating: number }) {
	return (
		<div
			className="review-stars"
			aria-label={`${rating} out of 5 stars`}
			title={`${rating} / 5`}
		>
			{[1, 2, 3, 4, 5].map((value) => (
				<Star
					key={value}
					size={14}
					aria-hidden="true"
					className={
						value <= rating
							? 'review-stars__icon review-stars__icon--filled'
							: 'review-stars__icon'
					}
				/>
			))}
			<span className="review-stars__score font-mono">{rating}.0</span>
		</div>
	);
}

export function ReviewsManager() {
	const [page, setPage] = useState(1);
	const [search, setSearch] = useState('');
	const [productFilter, setProductFilter] = useState('');
	const [ratingFilter, setRatingFilter] = useState<number | 'all'>('all');
	const [customerFilter, setCustomerFilter] = useState('');
	const [statusFilter, setStatusFilter] = useState<ReviewStatusFilter>('all');
	const [dateFrom, setDateFrom] = useState('');
	const [dateTo, setDateTo] = useState('');
	const [sortBy, setSortBy] = useState<ReviewSortBy>('newest');
	const [deletingReview, setDeletingReview] =
		useState<AdminReviewRecord | null>(null);

	const { products, reviews, isLoading, isFetching, isError, refetch } =
		useAdminReviews();
	const moderateMutation = useModerateReview();
	const deleteMutation = useDeleteReview();

	const dateRangeValid = isDateRangeValid(dateFrom, dateTo);

	const filteredReviews = useMemo(() => {
		if (!dateRangeValid) {
			return [];
		}
		const matched = filterReviewsByCriteria(reviews, {
			search,
			productId: productFilter,
			rating: ratingFilter,
			customer: customerFilter,
			status: statusFilter,
			dateFrom,
			dateTo,
		});
		return sortReviews(matched, sortBy);
	}, [
		dateRangeValid,
		reviews,
		search,
		productFilter,
		ratingFilter,
		customerFilter,
		statusFilter,
		dateFrom,
		dateTo,
		sortBy,
	]);

	const summary = useMemo(
		() => computeReviewSummaryMetrics(filteredReviews),
		[filteredReviews],
	);

	const totalPages = Math.max(1, Math.ceil(filteredReviews.length / PAGE_SIZE));
	const safePage = Math.min(page, totalPages);
	const pagedReviews = filteredReviews.slice(
		(safePage - 1) * PAGE_SIZE,
		safePage * PAGE_SIZE,
	);

	const activeFilterCount = [
		search.trim(),
		productFilter,
		ratingFilter !== 'all' ? String(ratingFilter) : '',
		customerFilter.trim(),
		statusFilter !== 'all' ? statusFilter : '',
		dateFrom,
		dateTo,
	].filter(Boolean).length;

	const handleResetFilters = () => {
		setSearch('');
		setProductFilter('');
		setRatingFilter('all');
		setCustomerFilter('');
		setStatusFilter('all');
		setDateFrom('');
		setDateTo('');
		setSortBy('newest');
		setPage(1);
	};

	const handleConfirmDelete = async () => {
		if (!deletingReview) {
			return;
		}
		await deleteMutation.mutateAsync({ id: deletingReview.id });
		setDeletingReview(null);
	};

	return (
		<div className="reviews-manager">
			<header className="reviews-manager__header">
				<div>
					<h2 className="reviews-manager__title">
						Reviews Moderation
					</h2>
					<p className="reviews-manager__subtitle">
						Monitor customer product ratings, filter feedback by
						instrument, star score, or date, and approve, hide, or
						remove inappropriate reviews.
					</p>
				</div>

				<Button
					variant="secondary"
					size="sm"
					onClick={() => void refetch()}
					loading={isFetching}
				>
					<RefreshCw size={15} aria-hidden="true" />
					<span>Refresh</span>
				</Button>
			</header>

			<section
				className="reviews-stats"
				aria-label="Review summary metrics"
			>
				<div className="reviews-stat-card">
					<span className="reviews-stat-card__label">
						Matching Reviews
					</span>
					<strong className="reviews-stat-card__value font-mono">
						{summary.totalReviews}
					</strong>
				</div>
				<div className="reviews-stat-card reviews-stat-card--accent">
					<span className="reviews-stat-card__label">
						Average Rating
					</span>
					<strong className="reviews-stat-card__value font-mono">
						{summary.averageRating.toFixed(1)} ★
					</strong>
				</div>
				<div className="reviews-stat-card">
					<span className="reviews-stat-card__label">Approved</span>
					<strong className="reviews-stat-card__value font-mono">
						{summary.approvedCount}
					</strong>
				</div>
				<div className="reviews-stat-card">
					<span className="reviews-stat-card__label">Hidden</span>
					<strong className="reviews-stat-card__value font-mono">
						{summary.hiddenCount}
					</strong>
				</div>
				<div className="reviews-stat-card">
					<span className="reviews-stat-card__label">
						5-Star Share
					</span>
					<strong className="reviews-stat-card__value font-mono">
						{summary.fiveStarPercent}%
					</strong>
				</div>
			</section>

			<section className="reviews-filters" aria-label="Filter reviews">
				<div className="reviews-filters__row">
					<div className="reviews-filters__field">
						<label
							htmlFor="reviews-search"
							className="reviews-filters__label"
						>
							Search Content
						</label>
						<div className="reviews-filters__input-wrap">
							<Search
								size={15}
								className="reviews-filters__icon"
								aria-hidden="true"
							/>
							<input
								id="reviews-search"
								type="search"
								className="reviews-filters__input reviews-filters__input--icon"
								placeholder="Title, comment, or instrument..."
								value={search}
								onChange={(event) => {
									setSearch(event.target.value);
									setPage(1);
								}}
							/>
						</div>
					</div>

					<div className="reviews-filters__field">
						<label
							htmlFor="reviews-product-filter"
							className="reviews-filters__label"
						>
							Product
						</label>
						<select
							id="reviews-product-filter"
							className="reviews-filters__select"
							value={productFilter}
							onChange={(event) => {
								setProductFilter(event.target.value);
								setPage(1);
							}}
						>
							<option value="">All Products</option>
							{products.map((product) => (
								<option key={product.id} value={product.id}>
									{product.name}
								</option>
							))}
						</select>
					</div>

					<div className="reviews-filters__field">
						<label
							htmlFor="reviews-rating-filter"
							className="reviews-filters__label"
						>
							Rating
						</label>
						<select
							id="reviews-rating-filter"
							className="reviews-filters__select"
							value={String(ratingFilter)}
							onChange={(event) => {
								const raw = event.target.value;
								setRatingFilter(
									raw === 'all' ? 'all' : Number(raw),
								);
								setPage(1);
							}}
						>
							<option value="all">All Ratings</option>
							<option value="5">5 Stars</option>
							<option value="4">4 Stars</option>
							<option value="3">3 Stars</option>
							<option value="2">2 Stars</option>
							<option value="1">1 Star</option>
						</select>
					</div>

					<div className="reviews-filters__field">
						<label
							htmlFor="reviews-status-filter"
							className="reviews-filters__label"
						>
							Moderation Status
						</label>
						<select
							id="reviews-status-filter"
							className="reviews-filters__select"
							value={statusFilter}
							onChange={(event) => {
								setStatusFilter(
									event.target.value as ReviewStatusFilter,
								);
								setPage(1);
							}}
						>
							<option value="all">All Statuses</option>
							<option value="approved">Approved</option>
							<option value="hidden">Hidden / Flagged</option>
						</select>
					</div>
				</div>

				<div className="reviews-filters__row reviews-filters__row--secondary">
					<div className="reviews-filters__field">
						<label
							htmlFor="reviews-customer-filter"
							className="reviews-filters__label"
						>
							Customer
						</label>
						<div className="reviews-filters__input-wrap">
							<UserSearch
								size={15}
								className="reviews-filters__icon"
								aria-hidden="true"
							/>
							<input
								id="reviews-customer-filter"
								type="search"
								className="reviews-filters__input reviews-filters__input--icon"
								placeholder="Author name or user ID..."
								value={customerFilter}
								onChange={(event) => {
									setCustomerFilter(event.target.value);
									setPage(1);
								}}
							/>
						</div>
					</div>

					<div className="reviews-filters__field">
						<label
							htmlFor="reviews-date-from"
							className="reviews-filters__label"
						>
							<Calendar size={12} aria-hidden="true" />
							<span>From Date</span>
						</label>
						<input
							id="reviews-date-from"
							type="date"
							className="reviews-filters__input"
							value={dateFrom}
							max={dateTo || undefined}
							onChange={(event) => {
								setDateFrom(event.target.value);
								setPage(1);
							}}
						/>
					</div>

					<div className="reviews-filters__field">
						<label
							htmlFor="reviews-date-to"
							className="reviews-filters__label"
						>
							<Calendar size={12} aria-hidden="true" />
							<span>To Date</span>
						</label>
						<input
							id="reviews-date-to"
							type="date"
							className="reviews-filters__input"
							value={dateTo}
							min={dateFrom || undefined}
							onChange={(event) => {
								setDateTo(event.target.value);
								setPage(1);
							}}
						/>
					</div>

					<div className="reviews-filters__field">
						<label
							htmlFor="reviews-sort"
							className="reviews-filters__label"
						>
							Sort By
						</label>
						<select
							id="reviews-sort"
							className="reviews-filters__select"
							value={sortBy}
							onChange={(event) => {
								setSortBy(event.target.value as ReviewSortBy);
								setPage(1);
							}}
						>
							<option value="newest">Newest First</option>
							<option value="oldest">Oldest First</option>
							<option value="highest">Highest Rating</option>
							<option value="lowest">Lowest Rating</option>
						</select>
					</div>
				</div>

				<div className="reviews-filters__footer">
					{!dateRangeValid && (
						<p className="reviews-filters__error" role="alert">
							The &ldquo;From Date&rdquo; cannot be later than
							&ldquo;To Date&rdquo;.
						</p>
					)}
					{activeFilterCount > 0 && (
						<Button
							variant="ghost"
							size="sm"
							onClick={handleResetFilters}
						>
							<FilterX size={14} aria-hidden="true" />
							<span>Reset ({activeFilterCount})</span>
						</Button>
					)}
				</div>
			</section>

			{isLoading ? (
				<div className="reviews-surface">
					<WidgetSkeleton
						variant="list"
						label="Loading product reviews"
					/>
				</div>
			) : isError ? (
				<div className="reviews-surface">
					<WidgetError
						title="Unable to load reviews"
						message="Could not retrieve customer product reviews from the Armoniq API."
						onRetry={() => void refetch()}
					/>
				</div>
			) : pagedReviews.length === 0 ? (
				<div className="reviews-surface">
					<WidgetEmpty
						title={
							activeFilterCount > 0
								? 'No reviews match your filters'
								: 'No product reviews yet'
						}
						description={
							activeFilterCount > 0
								? 'Clear one or more filters to browse all customer reviews.'
								: 'Customer ratings and reviews submitted on the Armoniq storefront will appear here for moderation.'
						}
						icon={<MessageSquareQuote size={22} />}
					/>
				</div>
			) : (
				<>
					<ul
						className="reviews-list"
						aria-label="Product reviews moderation queue"
					>
						{pagedReviews.map((review) => {
							const authorName = formatReviewAuthorName(review);
							const isModeratingThis =
								moderateMutation.isPending &&
								moderateMutation.variables?.id === review.id;

							return (
								<li key={review.id} className="review-card">
									<div className="review-card__top">
										<div className="review-card__heading">
											<StarRatingDisplay
												rating={review.rating}
											/>
											<h3 className="review-card__title">
												{review.title}
											</h3>
										</div>

										<StatusBadge
											label={
												review.isApproved
													? 'Approved'
													: 'Hidden'
											}
											tone={
												review.isApproved
													? 'success'
													: 'warning'
											}
										/>
									</div>

									{review.comment && (
										<p className="review-card__comment">
											{review.comment}
										</p>
									)}

									<div className="review-card__meta">
										<Link
											href={`${APP_ROUTES.PRODUCTS}/${encodeURIComponent(review.productId)}`}
											className="review-card__meta-link"
										>
											<Package
												size={13}
												aria-hidden="true"
											/>
											<span>
												{review.productName ||
													`Product ${review.productId.slice(-6).toUpperCase()}`}
											</span>
										</Link>

										<Link
											href={`${APP_ROUTES.USERS}/${encodeURIComponent(review.userId)}`}
											className="review-card__meta-link"
										>
											<span>By {authorName}</span>
										</Link>

										<span className="review-card__date">
											<time dateTime={review.createdAt}>
												{formatShortDate(
													review.createdAt,
												)}
											</time>{' '}
											({formatRelativeTime(review.createdAt)})
										</span>
									</div>

									<PermissionGate
										permission={
											ADMIN_PERMISSIONS.REVIEWS_MODERATE
										}
									>
										<div className="review-card__actions">
											<button
												type="button"
												className={`review-action-btn ${review.isApproved ? '' : 'review-action-btn--approve'}`}
												disabled={isModeratingThis}
												onClick={() =>
													moderateMutation.mutate({
														id: review.id,
														isApproved:
															!review.isApproved,
													})
												}
											>
												{review.isApproved ? (
													<EyeOff
														size={14}
														aria-hidden="true"
													/>
												) : (
													<CheckCircle2
														size={14}
														aria-hidden="true"
													/>
												)}
												<span>
													{review.isApproved
														? 'Hide Review'
														: 'Approve Review'}
												</span>
											</button>

											<button
												type="button"
												className="review-action-btn review-action-btn--danger"
												aria-label={`Delete review ${review.title}`}
												onClick={() =>
													setDeletingReview(review)
												}
											>
												<Trash2
													size={14}
													aria-hidden="true"
												/>
												<span>Delete</span>
											</button>
										</div>
									</PermissionGate>
								</li>
							);
						})}
					</ul>

					<Pagination
						page={safePage}
						totalPages={totalPages}
						totalItems={filteredReviews.length}
						limit={PAGE_SIZE}
						onPageChange={setPage}
					/>
				</>
			)}

			<ConfirmDialog
				open={Boolean(deletingReview)}
				title="Delete customer review?"
				description={
					deletingReview
						? `Permanently delete "${deletingReview.title}"? The associated product's average rating and review count will be recalculated immediately.`
						: ''
				}
				confirmLabel="Delete Review"
				cancelLabel="Cancel"
				variant="danger"
				loading={deleteMutation.isPending}
				onClose={() => setDeletingReview(null)}
				onConfirm={() => void handleConfirmDelete()}
			/>
		</div>
	);
}
