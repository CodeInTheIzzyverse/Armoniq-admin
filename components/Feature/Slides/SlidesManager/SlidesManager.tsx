'use client';

import { useMemo, useState } from 'react';
import {
	ExternalLink,
	MousePointerClick,
	Pencil,
	Plus,
	RotateCcw,
	Search,
	SlidersHorizontal,
	Trash2,
} from 'lucide-react';
import { ADMIN_PERMISSIONS } from '@/constants/permissions';
import {
	useCreateSlide,
	useDeleteSlide,
	useReorderSlides,
	useSlidesList,
	useUpdateSlide,
} from '@/hooks/useSlides';
import { PermissionGate } from '@/components/Feature/Auth/PermissionGate';
import { SlideFormModal } from '@/components/Feature/Slides/SlideFormModal/SlideFormModal';
import { Button } from '@/components/UI/Button/Button';
import { ConfirmDialog } from '@/components/UI/ConfirmDialog/ConfirmDialog';
import { SortableOrderList } from '@/components/UI/SortableOrderList/SortableOrderList';
import { StatusBadge } from '@/components/UI/StatusBadge/StatusBadge';
import {
	WidgetEmpty,
	WidgetError,
	WidgetSkeleton,
} from '@/components/UI/WidgetState/WidgetState';
import type {
	CreateSlidePayload,
	MarketingStatusFilter,
	SlideRecord,
} from '@/types/marketing.types';
import '@/components/Feature/Banners/BannersManager/BannersManager.scss';

export function SlidesManager() {
	const [search, setSearch] = useState('');
	const [statusFilter, setStatusFilter] =
		useState<MarketingStatusFilter>('all');
	const [modalState, setModalState] = useState<{
		open: boolean;
		mode: 'create' | 'edit';
		slide: SlideRecord | null;
	}>({ open: false, mode: 'create', slide: null });
	const [deleteTarget, setDeleteTarget] = useState<SlideRecord | null>(null);

	const slidesQuery = useSlidesList();
	const createMutation = useCreateSlide();
	const updateMutation = useUpdateSlide();
	const deleteMutation = useDeleteSlide();
	const reorderMutation = useReorderSlides();

	const allSlides = useMemo(
		() => slidesQuery.data?.data ?? [],
		[slidesQuery.data],
	);

	const hasFilters = Boolean(search.trim() || statusFilter !== 'all');

	const visibleSlides = useMemo(() => {
		const q = search.trim().toLowerCase();
		return allSlides.filter((slide) => {
			if (statusFilter === 'active' && !slide.isActive) {
				return false;
			}
			if (statusFilter === 'inactive' && slide.isActive) {
				return false;
			}
			if (!q) {
				return true;
			}
			return `${slide.title} ${slide.description ?? ''} ${slide.ctaText ?? ''} ${slide.ctaLink ?? ''}`
				.toLowerCase()
				.includes(q);
		});
	}, [allSlides, search, statusFilter]);

	const activeCount = useMemo(
		() => allSlides.filter((s) => s.isActive).length,
		[allSlides],
	);
	const withCtaCount = useMemo(
		() => allSlides.filter((s) => Boolean(s.ctaText)).length,
		[allSlides],
	);

	const handleSubmit = async (payload: CreateSlidePayload) => {
		try {
			if (modalState.mode === 'create') {
				await createMutation.mutateAsync(payload);
			} else if (modalState.slide) {
				await updateMutation.mutateAsync({
					id: modalState.slide.id,
					payload,
				});
			}
			setModalState({ open: false, mode: 'create', slide: null });
		} catch {
			// Toast feedback handled by mutation
		}
	};

	const handleToggleActive = (slide: SlideRecord) => {
		updateMutation.mutate({
			id: slide.id,
			payload: { isActive: !slide.isActive },
		});
	};

	const handleConfirmDelete = async () => {
		if (!deleteTarget) {
			return;
		}
		try {
			await deleteMutation.mutateAsync({
				id: deleteTarget.id,
				title: deleteTarget.title,
			});
			setDeleteTarget(null);
		} catch {
			// Toast feedback handled by mutation
		}
	};

	return (
		<div className="marketing-manager animate-fade-up">
			<header className="marketing-manager__header">
				<div>
					<h1 className="marketing-manager__title">
						Homepage Slides
					</h1>
					<p className="marketing-manager__subtitle">
						Curate hero carousel slides, configure call-to-action
						buttons, and drag or use keyboard controls to arrange
						carousel order.
					</p>
				</div>

				<PermissionGate permission={ADMIN_PERMISSIONS.SLIDES_MANAGE}>
					<Button
						type="button"
						variant="primary"
						onClick={() =>
							setModalState({
								open: true,
								mode: 'create',
								slide: null,
							})
						}
					>
						<Plus size={16} aria-hidden="true" />
						<span>New Slide</span>
					</Button>
				</PermissionGate>
			</header>

			<section
				className="marketing-stats marketing-stats--three"
				aria-label="Homepage slides summary metrics"
			>
				<div className="marketing-stat-card">
					<span className="marketing-stat-card__label">
						Total Slides
					</span>
					<strong className="marketing-stat-card__value font-mono">
						{allSlides.length}
					</strong>
				</div>
				<div className="marketing-stat-card">
					<span className="marketing-stat-card__label">
						Active in Carousel
					</span>
					<strong className="marketing-stat-card__value font-mono">
						{activeCount}
					</strong>
				</div>
				<div className="marketing-stat-card">
					<span className="marketing-stat-card__label">
						With CTA Button
					</span>
					<strong className="marketing-stat-card__value font-mono">
						{withCtaCount}
					</strong>
				</div>
			</section>

			<section
				className="marketing-toolbar"
				aria-label="Filter homepage slides"
			>
				<div className="marketing-toolbar__search">
					<Search
						size={17}
						className="marketing-toolbar__search-icon"
						aria-hidden="true"
					/>
					<input
						type="search"
						value={search}
						onChange={(event) => setSearch(event.target.value)}
						placeholder="Search slides by headline, subtitle, or CTA..."
						aria-label="Search slides"
						className="marketing-toolbar__input"
					/>
				</div>

				<div className="marketing-toolbar__controls">
					<select
						value={statusFilter}
						onChange={(event) =>
							setStatusFilter(
								event.target.value as MarketingStatusFilter,
							)
						}
						aria-label="Filter slides by status"
						className="marketing-toolbar__select"
					>
						<option value="all">All Statuses</option>
						<option value="active">Active</option>
						<option value="inactive">Inactive</option>
					</select>

					{hasFilters && (
						<button
							type="button"
							className="marketing-toolbar__reset"
							onClick={() => {
								setSearch('');
								setStatusFilter('all');
							}}
						>
							<RotateCcw size={14} aria-hidden="true" />
							<span>Reset</span>
						</button>
					)}
				</div>
			</section>

			{hasFilters && allSlides.length > 1 && (
				<p className="marketing-reorder-note" role="status">
					Clear search and status filters to drag and reorder the full
					carousel sequence.
				</p>
			)}

			{slidesQuery.isLoading ? (
				<div className="marketing-surface">
					<WidgetSkeleton
						variant="list"
						label="Loading homepage slides"
					/>
				</div>
			) : slidesQuery.isError ? (
				<div className="marketing-surface">
					<WidgetError
						title="Unable to load homepage slides"
						message="Could not retrieve hero carousel slides from the Armoniq API."
						onRetry={() => void slidesQuery.refetch()}
					/>
				</div>
			) : visibleSlides.length === 0 ? (
				<div className="marketing-surface">
					<WidgetEmpty
						title={
							hasFilters
								? 'No slides match your filters'
								: 'No homepage slides yet'
						}
						description={
							hasFilters
								? 'Clear your search query or status filter to view all slides.'
								: 'Create your first hero slide with high-resolution studio photography and a call-to-action.'
						}
						icon={<SlidersHorizontal size={22} />}
					/>
				</div>
			) : (
				<SortableOrderList
					items={visibleSlides}
					getItemLabel={(item) => item.title}
					ariaLabel="Homepage slides display order"
					disabled={hasFilters || reorderMutation.isPending}
					onReorder={(nextItems) => {
						if (!hasFilters) {
							reorderMutation.mutate(nextItems);
						}
					}}
					renderItem={(slide) => (
						<div className="marketing-card">
							<div className="marketing-card__preview">
								{/* eslint-disable-next-line @next/next/no-img-element */}
								<img
									src={slide.image}
									alt={slide.title}
									className="marketing-card__img"
								/>
								{slide.ctaText && (
									<span className="marketing-card__cta-overlay">
										{slide.ctaText}
									</span>
								)}
							</div>

							<div className="marketing-card__body">
								<div className="marketing-card__top">
									<div className="marketing-card__titles">
										<h2 className="marketing-card__title">
											{slide.title}
										</h2>
										{slide.description && (
											<p className="marketing-card__desc">
												{slide.description}
											</p>
										)}
									</div>
									<StatusBadge
										label={
											slide.isActive
												? 'Active'
												: 'Inactive'
										}
										tone={
											slide.isActive
												? 'success'
												: 'neutral'
										}
									/>
								</div>

								<div className="marketing-card__meta">
									{slide.ctaText && (
										<span className="marketing-meta-chip">
											<MousePointerClick
												size={12}
												aria-hidden="true"
											/>
											<span>CTA: {slide.ctaText}</span>
										</span>
									)}
									{(slide.ctaLink || slide.link) && (
										<span className="marketing-meta-chip font-mono">
											<ExternalLink
												size={12}
												aria-hidden="true"
											/>
											<span>
												{slide.ctaLink || slide.link}
											</span>
										</span>
									)}
								</div>

								<div className="marketing-card__actions">
									<PermissionGate
										permission={
											ADMIN_PERMISSIONS.SLIDES_MANAGE
										}
									>
										<button
											type="button"
											className="marketing-action-btn"
											onClick={() =>
												handleToggleActive(slide)
											}
											disabled={updateMutation.isPending}
										>
											{slide.isActive
												? 'Deactivate'
												: 'Activate'}
										</button>
										<button
											type="button"
											className="marketing-action-btn"
											onClick={() =>
												setModalState({
													open: true,
													mode: 'edit',
													slide,
												})
											}
											aria-label={`Edit slide ${slide.title}`}
										>
											<Pencil
												size={14}
												aria-hidden="true"
											/>
											<span>Edit</span>
										</button>
										<button
											type="button"
											className="marketing-action-btn marketing-action-btn--danger"
											onClick={() =>
												setDeleteTarget(slide)
											}
											aria-label={`Delete slide ${slide.title}`}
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
						</div>
					)}
				/>
			)}

			<SlideFormModal
				open={modalState.open}
				mode={modalState.mode}
				initialSlide={modalState.slide}
				defaultOrder={allSlides.length}
				loading={createMutation.isPending || updateMutation.isPending}
				onSubmit={handleSubmit}
				onClose={() =>
					setModalState({ open: false, mode: 'create', slide: null })
				}
			/>

			<ConfirmDialog
				open={Boolean(deleteTarget)}
				title="Delete homepage slide?"
				description={
					deleteTarget
						? `"${deleteTarget.title}" will be permanently removed from the hero carousel.`
						: ''
				}
				confirmLabel="Delete Slide"
				cancelLabel="Cancel"
				variant="danger"
				loading={deleteMutation.isPending}
				onConfirm={() => void handleConfirmDelete()}
				onClose={() => {
					if (!deleteMutation.isPending) {
						setDeleteTarget(null);
					}
				}}
			/>
		</div>
	);
}
