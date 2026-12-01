'use client';

import { useMemo, useState } from 'react';
import {
	CalendarClock,
	ExternalLink,
	Image as ImageIcon,
	Pencil,
	Plus,
	RotateCcw,
	Search,
	Trash2,
} from 'lucide-react';
import { ADMIN_PERMISSIONS } from '@/constants/permissions';
import {
	useBannersList,
	useCreateBanner,
	useDeleteBanner,
	useReorderBanners,
	useUpdateBanner,
} from '@/hooks/useBanners';
import { formatShortDate } from '@/lib/formatters';
import { getBannerScheduleState } from '@/lib/reorder';
import { PermissionGate } from '@/components/Feature/Auth/PermissionGate';
import { BannerFormModal } from '@/components/Feature/Banners/BannerFormModal/BannerFormModal';
import { Button } from '@/components/UI/Button/Button';
import { ConfirmDialog } from '@/components/UI/ConfirmDialog/ConfirmDialog';
import { SortableOrderList } from '@/components/UI/SortableOrderList/SortableOrderList';
import {
	StatusBadge,
	type StatusTone,
} from '@/components/UI/StatusBadge/StatusBadge';
import {
	WidgetEmpty,
	WidgetError,
	WidgetSkeleton,
} from '@/components/UI/WidgetState/WidgetState';
import type {
	BannerRecord,
	BannerScheduleState,
	CreateBannerPayload,
	MarketingStatusFilter,
} from '@/types/marketing.types';
import './BannersManager.scss';

const SCHEDULE_META: Record<
	BannerScheduleState,
	{ label: string; tone: StatusTone }
> = {
	live: { label: 'Live', tone: 'success' },
	scheduled: { label: 'Scheduled', tone: 'info' },
	expired: { label: 'Expired', tone: 'warning' },
	inactive: { label: 'Inactive', tone: 'neutral' },
};

export function BannersManager() {
	const [search, setSearch] = useState('');
	const [statusFilter, setStatusFilter] =
		useState<MarketingStatusFilter>('all');
	const [modalState, setModalState] = useState<{
		open: boolean;
		mode: 'create' | 'edit';
		banner: BannerRecord | null;
	}>({ open: false, mode: 'create', banner: null });
	const [deleteTarget, setDeleteTarget] = useState<BannerRecord | null>(null);

	const bannersQuery = useBannersList();
	const createMutation = useCreateBanner();
	const updateMutation = useUpdateBanner();
	const deleteMutation = useDeleteBanner();
	const reorderMutation = useReorderBanners();

	const allBanners = useMemo(
		() => bannersQuery.data?.data ?? [],
		[bannersQuery.data],
	);

	const hasFilters = Boolean(search.trim() || statusFilter !== 'all');

	const visibleBanners = useMemo(() => {
		const q = search.trim().toLowerCase();
		return allBanners.filter((banner) => {
			if (statusFilter === 'active' && !banner.isActive) {
				return false;
			}
			if (statusFilter === 'inactive' && banner.isActive) {
				return false;
			}
			if (!q) {
				return true;
			}
			return `${banner.title} ${banner.description ?? ''} ${banner.link ?? ''}`
				.toLowerCase()
				.includes(q);
		});
	}, [allBanners, search, statusFilter]);

	const stats = useMemo(() => {
		let live = 0;
		let scheduled = 0;
		let inactive = 0;
		for (const banner of allBanners) {
			const state = getBannerScheduleState(banner);
			if (state === 'live') live += 1;
			else if (state === 'scheduled') scheduled += 1;
			else if (state === 'inactive') inactive += 1;
		}
		return { total: allBanners.length, live, scheduled, inactive };
	}, [allBanners]);

	const handleSubmit = async (payload: CreateBannerPayload) => {
		try {
			if (modalState.mode === 'create') {
				await createMutation.mutateAsync(payload);
			} else if (modalState.banner) {
				await updateMutation.mutateAsync({
					id: modalState.banner.id,
					payload,
				});
			}
			setModalState({ open: false, mode: 'create', banner: null });
		} catch {
			// Toast feedback handled by mutation
		}
	};

	const handleToggleActive = (banner: BannerRecord) => {
		updateMutation.mutate({
			id: banner.id,
			payload: { isActive: !banner.isActive },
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
						Promotional Banners
					</h1>
					<p className="marketing-manager__subtitle">
						Create campaign banners, schedule visibility windows,
						and drag or use keyboard controls to arrange display
						order.
					</p>
				</div>

				<PermissionGate permission={ADMIN_PERMISSIONS.BANNERS_MANAGE}>
					<Button
						type="button"
						variant="primary"
						onClick={() =>
							setModalState({
								open: true,
								mode: 'create',
								banner: null,
							})
						}
					>
						<Plus size={16} aria-hidden="true" />
						<span>New Banner</span>
					</Button>
				</PermissionGate>
			</header>

			<section
				className="marketing-stats"
				aria-label="Banner summary metrics"
			>
				<div className="marketing-stat-card">
					<span className="marketing-stat-card__label">
						Total Banners
					</span>
					<strong className="marketing-stat-card__value font-mono">
						{stats.total}
					</strong>
				</div>
				<div className="marketing-stat-card">
					<span className="marketing-stat-card__label">Live Now</span>
					<strong className="marketing-stat-card__value font-mono">
						{stats.live}
					</strong>
				</div>
				<div className="marketing-stat-card">
					<span className="marketing-stat-card__label">
						Scheduled
					</span>
					<strong className="marketing-stat-card__value font-mono">
						{stats.scheduled}
					</strong>
				</div>
				<div className="marketing-stat-card">
					<span className="marketing-stat-card__label">Inactive</span>
					<strong className="marketing-stat-card__value font-mono">
						{stats.inactive}
					</strong>
				</div>
			</section>

			<section
				className="marketing-toolbar"
				aria-label="Filter banners"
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
						placeholder="Search banners by title, description, or link..."
						aria-label="Search banners"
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
						aria-label="Filter banners by status"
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

			{hasFilters && allBanners.length > 1 && (
				<p className="marketing-reorder-note" role="status">
					Clear search and status filters to drag and reorder the full
					banner sequence.
				</p>
			)}

			{bannersQuery.isLoading ? (
				<div className="marketing-surface">
					<WidgetSkeleton
						variant="list"
						label="Loading promotional banners"
					/>
				</div>
			) : bannersQuery.isError ? (
				<div className="marketing-surface">
					<WidgetError
						title="Unable to load banners"
						message="Could not retrieve promotional banners from the Armoniq API."
						onRetry={() => void bannersQuery.refetch()}
					/>
				</div>
			) : visibleBanners.length === 0 ? (
				<div className="marketing-surface">
					<WidgetEmpty
						title={
							hasFilters
								? 'No banners match your filters'
								: 'No promotional banners yet'
						}
						description={
							hasFilters
								? 'Clear your search query or status filter to view all banners.'
								: 'Create your first storefront banner to promote seasonal sales and new instrument launches.'
						}
						icon={<ImageIcon size={22} />}
					/>
				</div>
			) : (
				<SortableOrderList
					items={visibleBanners}
					getItemLabel={(item) => item.title}
					ariaLabel="Promotional banners display order"
					disabled={hasFilters || reorderMutation.isPending}
					onReorder={(nextItems) => {
						if (!hasFilters) {
							reorderMutation.mutate(nextItems);
						}
					}}
					renderItem={(banner) => {
						const scheduleState = getBannerScheduleState(banner);
						const badge = SCHEDULE_META[scheduleState];

						return (
							<div className="marketing-card">
								<div className="marketing-card__preview">
									{/* eslint-disable-next-line @next/next/no-img-element */}
									<img
										src={banner.image}
										alt={banner.title}
										className="marketing-card__img"
									/>
								</div>

								<div className="marketing-card__body">
									<div className="marketing-card__top">
										<div className="marketing-card__titles">
											<h2 className="marketing-card__title">
												{banner.title}
											</h2>
											{banner.description && (
												<p className="marketing-card__desc">
													{banner.description}
												</p>
											)}
										</div>
										<StatusBadge
											label={badge.label}
											tone={badge.tone}
										/>
									</div>

									<div className="marketing-card__meta">
										{banner.link && (
											<span className="marketing-meta-chip font-mono">
												<ExternalLink
													size={12}
													aria-hidden="true"
												/>
												<span>{banner.link}</span>
											</span>
										)}
										{(banner.startAt || banner.endAt) && (
											<span className="marketing-meta-chip">
												<CalendarClock
													size={12}
													aria-hidden="true"
												/>
												<span>
													{banner.startAt
														? formatShortDate(
																banner.startAt,
															)
														: 'Immediate'}{' '}
													→{' '}
													{banner.endAt
														? formatShortDate(
																banner.endAt,
															)
														: 'No expiry'}
												</span>
											</span>
										)}
									</div>

									<div className="marketing-card__actions">
										<PermissionGate
											permission={
												ADMIN_PERMISSIONS.BANNERS_MANAGE
											}
										>
											<button
												type="button"
												className="marketing-action-btn"
												onClick={() =>
													handleToggleActive(banner)
												}
												disabled={
													updateMutation.isPending
												}
											>
												{banner.isActive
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
														banner,
													})
												}
												aria-label={`Edit banner ${banner.title}`}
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
													setDeleteTarget(banner)
												}
												aria-label={`Delete banner ${banner.title}`}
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
						);
					}}
				/>
			)}

			<BannerFormModal
				open={modalState.open}
				mode={modalState.mode}
				initialBanner={modalState.banner}
				defaultPosition={allBanners.length}
				loading={createMutation.isPending || updateMutation.isPending}
				onSubmit={handleSubmit}
				onClose={() =>
					setModalState({ open: false, mode: 'create', banner: null })
				}
			/>

			<ConfirmDialog
				open={Boolean(deleteTarget)}
				title="Delete promotional banner?"
				description={
					deleteTarget
						? `"${deleteTarget.title}" will be permanently removed from the storefront.`
						: ''
				}
				confirmLabel="Delete Banner"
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
