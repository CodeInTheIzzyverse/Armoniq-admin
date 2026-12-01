'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
	Archive,
	Clock,
	FileEdit,
	FileText,
	FilterX,
	Globe,
	Pencil,
	Plus,
	RefreshCw,
	Search,
	Tag,
	Trash2,
} from 'lucide-react';
import { ADMIN_PERMISSIONS } from '@/constants/permissions';
import { APP_ROUTES } from '@/constants/routes';
import {
	useAdminBlogPosts,
	useDeleteBlogPost,
	useUpdateBlogPost,
} from '@/hooks/useBlogPosts';
import {
	ALL_BLOG_STATUSES,
	BLOG_STATUS_META,
	computeBlogSummaryMetrics,
	estimateReadingTimeMinutes,
	formatBlogAuthorName,
} from '@/lib/blog-utils';
import { formatShortDate } from '@/lib/formatters';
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
	BlogPostRecord,
	BlogPostStatus,
	BlogSortBy,
	BlogSortOrder,
} from '@/types/blog.types';
import './BlogManager.scss';

const PAGE_SIZE = 10;

export function BlogManager() {
	const [page, setPage] = useState(1);
	const [search, setSearch] = useState('');
	const [statusFilter, setStatusFilter] = useState<BlogPostStatus | ''>('');
	const [tagFilter, setTagFilter] = useState('');
	const [sortBy, setSortBy] = useState<BlogSortBy>('createdAt');
	const [sortOrder, setSortOrder] = useState<BlogSortOrder>('desc');
	const [deletingPost, setDeletingPost] = useState<BlogPostRecord | null>(
		null,
	);

	const postsQuery = useAdminBlogPosts({
		page,
		limit: PAGE_SIZE,
		...(statusFilter ? { status: statusFilter } : {}),
		...(tagFilter.trim() ? { tag: tagFilter.trim() } : {}),
		...(search.trim() ? { search: search.trim() } : {}),
		sortBy,
		sortOrder,
	});
	const updateMutation = useUpdateBlogPost();
	const deleteMutation = useDeleteBlogPost();

	const posts = useMemo(
		() => postsQuery.data?.data ?? [],
		[postsQuery.data],
	);
	const meta = postsQuery.data?.meta;

	const summary = useMemo(
		() => computeBlogSummaryMetrics(posts, meta?.total),
		[posts, meta?.total],
	);

	const activeFilterCount = [
		search.trim(),
		statusFilter,
		tagFilter.trim(),
	].filter(Boolean).length;

	const handleResetFilters = () => {
		setSearch('');
		setStatusFilter('');
		setTagFilter('');
		setSortBy('createdAt');
		setSortOrder('desc');
		setPage(1);
	};

	const handleStatusTransition = async (
		post: BlogPostRecord,
		nextStatus: BlogPostStatus,
	) => {
		await updateMutation.mutateAsync({
			id: post.id,
			payload: { status: nextStatus },
		});
	};

	const handleConfirmDelete = async () => {
		if (!deletingPost) {
			return;
		}
		await deleteMutation.mutateAsync({ id: deletingPost.id });
		setDeletingPost(null);
	};

	return (
		<div className="blog-manager">
			<header className="blog-manager__header">
				<div>
					<h2 className="blog-manager__title">Blog Management</h2>
					<p className="blog-manager__subtitle">
						Author, edit, publish, and unpublish Armoniq editorial
						articles with cover artwork, tags, and SEO metadata.
					</p>
				</div>

				<div className="blog-manager__header-actions">
					<Button
						variant="secondary"
						size="sm"
						onClick={() => void postsQuery.refetch()}
						loading={postsQuery.isFetching}
					>
						<RefreshCw size={15} aria-hidden="true" />
						<span>Refresh</span>
					</Button>

					<PermissionGate permission={ADMIN_PERMISSIONS.BLOG_MANAGE}>
						<Link
							href={APP_ROUTES.BLOG_NEW}
							className="blog-manager__new-link"
						>
							<Plus size={16} aria-hidden="true" />
							<span>New Blog Post</span>
						</Link>
					</PermissionGate>
				</div>
			</header>

			<section className="blog-stats" aria-label="Blog summary metrics">
				<div className="blog-stat-card">
					<span className="blog-stat-card__label">Total Posts</span>
					<strong className="blog-stat-card__value font-mono">
						{summary.totalPosts}
					</strong>
				</div>
				<div className="blog-stat-card">
					<span className="blog-stat-card__label">Published</span>
					<strong className="blog-stat-card__value font-mono">
						{summary.publishedCount}
					</strong>
				</div>
				<div className="blog-stat-card">
					<span className="blog-stat-card__label">Drafts</span>
					<strong className="blog-stat-card__value font-mono">
						{summary.draftCount}
					</strong>
				</div>
				<div className="blog-stat-card">
					<span className="blog-stat-card__label">Unpublished</span>
					<strong className="blog-stat-card__value font-mono">
						{summary.archivedCount}
					</strong>
				</div>
			</section>

			<section className="blog-toolbar" aria-label="Filter blog posts">
				<div className="blog-toolbar__search">
					<Search
						size={15}
						className="blog-toolbar__icon"
						aria-hidden="true"
					/>
					<input
						type="search"
						aria-label="Search blog posts"
						className="blog-toolbar__input"
						placeholder="Search posts by title, excerpt, or content..."
						value={search}
						onChange={(event) => {
							setSearch(event.target.value);
							setPage(1);
						}}
					/>
				</div>

				<div className="blog-toolbar__controls">
					<div className="blog-toolbar__tag-wrap">
						<Tag
							size={14}
							className="blog-toolbar__icon"
							aria-hidden="true"
						/>
						<input
							type="search"
							aria-label="Filter blog posts by tag"
							className="blog-toolbar__input blog-toolbar__input--compact"
							placeholder="Filter by tag..."
							value={tagFilter}
							onChange={(event) => {
								setTagFilter(event.target.value);
								setPage(1);
							}}
						/>
					</div>

					<select
						aria-label="Filter blog posts by status"
						className="blog-toolbar__select"
						value={statusFilter}
						onChange={(event) => {
							setStatusFilter(
								event.target.value as BlogPostStatus | '',
							);
							setPage(1);
						}}
					>
						<option value="">All Statuses</option>
						{ALL_BLOG_STATUSES.map((status) => (
							<option key={status} value={status}>
								{BLOG_STATUS_META[status].label}
							</option>
						))}
					</select>

					<select
						aria-label="Sort blog posts"
						className="blog-toolbar__select"
						value={`${sortBy}:${sortOrder}`}
						onChange={(event) => {
							const [nextBy, nextOrder] =
								event.target.value.split(':');
							setSortBy(nextBy as BlogSortBy);
							setSortOrder(nextOrder as BlogSortOrder);
							setPage(1);
						}}
					>
						<option value="createdAt:desc">Newest Created</option>
						<option value="publishedAt:desc">
							Recently Published
						</option>
						<option value="title:asc">Title (A–Z)</option>
						<option value="title:desc">Title (Z–A)</option>
					</select>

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

			{postsQuery.isLoading ? (
				<div className="blog-surface">
					<WidgetSkeleton
						variant="list"
						label="Loading blog posts"
					/>
				</div>
			) : postsQuery.isError ? (
				<div className="blog-surface">
					<WidgetError
						title="Unable to load blog posts"
						message="Could not retrieve editorial posts from the Armoniq API."
						onRetry={() => void postsQuery.refetch()}
					/>
				</div>
			) : posts.length === 0 ? (
				<div className="blog-surface">
					<WidgetEmpty
						title={
							activeFilterCount > 0
								? 'No blog posts match your filters'
								: 'No blog posts yet'
						}
						description={
							activeFilterCount > 0
								? 'Clear your search query, tag, or status filter to view all articles.'
								: 'Write your first gear guide, studio tutorial, or instrument spotlight for Armoniq.'
						}
						icon={<FileText size={22} />}
					/>
				</div>
			) : (
				<>
					<ul
						className="blog-list"
						aria-label="Editorial blog posts list"
					>
						{posts.map((post) => {
							const statusMeta = BLOG_STATUS_META[post.status];
							const readingMins = estimateReadingTimeMinutes(
								post.content,
							);
							const isMutatingThis =
								updateMutation.isPending &&
								updateMutation.variables?.id === post.id;
							const editHref = `${APP_ROUTES.BLOG}/${encodeURIComponent(post.id)}`;

							return (
								<li key={post.id} className="blog-card">
									<div className="blog-card__cover">
										{post.coverImage ? (
											/* eslint-disable-next-line @next/next/no-img-element */
											<img
												src={post.coverImage}
												alt={post.title}
												loading="lazy"
											/>
										) : (
											<FileText
												size={24}
												aria-hidden="true"
											/>
										)}
									</div>

									<div className="blog-card__body">
										<div className="blog-card__top">
											<div>
												<Link
													href={editHref}
													className="blog-card__title"
												>
													{post.title}
												</Link>
												<p className="blog-card__slug font-mono">
													/blog/{post.slug}
												</p>
											</div>
											<StatusBadge
												label={statusMeta.label}
												tone={statusMeta.tone}
											/>
										</div>

										{post.excerpt && (
											<p className="blog-card__excerpt">
												{post.excerpt}
											</p>
										)}

										<div className="blog-card__meta">
											<span>
												By {formatBlogAuthorName(post)}
											</span>
											<span className="blog-card__meta-item">
												<Clock
													size={12}
													aria-hidden="true"
												/>
												<span>
													{readingMins} min read
												</span>
											</span>
											<span>
												{post.publishedAt
													? `Published ${formatShortDate(post.publishedAt)}`
													: `Created ${formatShortDate(post.createdAt)}`}
											</span>
										</div>

										{post.tags.length > 0 && (
											<div className="blog-card__tags">
												{post.tags.map((tag) => (
													<span
														key={tag}
														className="blog-card__tag"
													>
														#{tag}
													</span>
												))}
											</div>
										)}

										<div className="blog-card__actions">
											<PermissionGate
												permission={
													ADMIN_PERMISSIONS.BLOG_MANAGE
												}
											>
												<Link
													href={editHref}
													className="blog-action-btn"
													aria-label={`Edit post ${post.title}`}
												>
													<Pencil
														size={14}
														aria-hidden="true"
													/>
													<span>Edit</span>
												</Link>

												{post.status !== 'PUBLISHED' ? (
													<button
														type="button"
														className="blog-action-btn blog-action-btn--publish"
														disabled={
															isMutatingThis
														}
														onClick={() =>
															void handleStatusTransition(
																post,
																'PUBLISHED',
															)
														}
													>
														<Globe
															size={14}
															aria-hidden="true"
														/>
														<span>Publish</span>
													</button>
												) : (
													<>
														<button
															type="button"
															className="blog-action-btn"
															disabled={
																isMutatingThis
															}
															onClick={() =>
																void handleStatusTransition(
																	post,
																	'DRAFT',
																)
															}
														>
															<FileEdit
																size={14}
																aria-hidden="true"
															/>
															<span>
																Move to Draft
															</span>
														</button>
														<button
															type="button"
															className="blog-action-btn"
															disabled={
																isMutatingThis
															}
															onClick={() =>
																void handleStatusTransition(
																	post,
																	'ARCHIVED',
																)
															}
														>
															<Archive
																size={14}
																aria-hidden="true"
															/>
															<span>
																Unpublish
															</span>
														</button>
													</>
												)}

												<button
													type="button"
													className="blog-action-btn blog-action-btn--danger"
													aria-label={`Delete post ${post.title}`}
													onClick={() =>
														setDeletingPost(post)
													}
												>
													<Trash2
														size={14}
														aria-hidden="true"
													/>
													<span>Delete</span>
												</button>
											</PermissionGate>
										</div>
									</div>
								</li>
							);
						})}
					</ul>

					<Pagination
						page={meta?.page ?? page}
						totalPages={Math.max(1, meta?.pages ?? 1)}
						totalItems={meta?.total ?? posts.length}
						limit={PAGE_SIZE}
						onPageChange={setPage}
					/>
				</>
			)}

			<ConfirmDialog
				open={Boolean(deletingPost)}
				title="Delete blog post?"
				description={
					deletingPost
						? `Permanently delete "${deletingPost.title}"? This action cannot be undone.`
						: ''
				}
				confirmLabel="Delete Post"
				cancelLabel="Cancel"
				variant="danger"
				loading={deleteMutation.isPending}
				onClose={() => setDeletingPost(null)}
				onConfirm={() => void handleConfirmDelete()}
			/>
		</div>
	);
}
