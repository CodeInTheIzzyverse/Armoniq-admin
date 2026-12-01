'use client';

import { useMemo, useState } from 'react';
import {
	ArrowDownAZ,
	ArrowUpAZ,
	ChevronDown,
	Eye,
	FolderPlus,
	FolderTree,
	Layers,
	Lock,
	Package,
	Pencil,
	Plus,
	RotateCcw,
	Search,
	Trash2,
} from 'lucide-react';
import { ADMIN_PERMISSIONS } from '@/constants/permissions';
import {
	useCategoriesData,
	useCreateCategory,
	useCreateSubcategory,
	useDeleteCategory,
	useDeleteSubcategory,
	useUpdateCategory,
	useUpdateSubcategory,
} from '@/hooks/useCategories';
import {
	canDeleteCategory,
	canDeleteSubcategory,
	filterAndSortCategories,
} from '@/lib/category-validation';
import { PermissionGate } from '@/components/Feature/Auth/PermissionGate';
import { CategoryDetailModal } from '@/components/Feature/Categories/CategoryDetailModal/CategoryDetailModal';
import { CategoryFormModal } from '@/components/Feature/Categories/CategoryFormModal/CategoryFormModal';
import { SubcategoryFormModal } from '@/components/Feature/Categories/SubcategoryFormModal/SubcategoryFormModal';
import { Button } from '@/components/UI/Button/Button';
import { ConfirmDialog } from '@/components/UI/ConfirmDialog/ConfirmDialog';
import { StatusBadge } from '@/components/UI/StatusBadge/StatusBadge';
import {
	WidgetEmpty,
	WidgetError,
	WidgetSkeleton,
} from '@/components/UI/WidgetState/WidgetState';
import type {
	CategorySortBy,
	CategoryStatusFilter,
	CreateCategoryPayload,
	CreateSubcategoryPayload,
} from '@/types/category.types';
import type { CategoryRecord } from '@/types/dashboard.types';
import type { SortOrder, SubcategoryRecord } from '@/types/product.types';
import './CategoriesManager.scss';

type DeleteTarget =
	| { kind: 'category'; item: CategoryRecord }
	| { kind: 'subcategory'; item: SubcategoryRecord };

export function CategoriesManager() {
	const [search, setSearch] = useState('');
	const [statusFilter, setStatusFilter] =
		useState<CategoryStatusFilter>('all');
	const [sortBy, setSortBy] = useState<CategorySortBy>('name');
	const [sortOrder, setSortOrder] = useState<SortOrder>('asc');
	const [expandedIds, setExpandedIds] = useState<ReadonlySet<string>>(
		new Set(),
	);

	// Modals state
	const [categoryModal, setCategoryModal] = useState<{
		open: boolean;
		mode: 'create' | 'edit';
		category: CategoryRecord | null;
	}>({ open: false, mode: 'create', category: null });

	const [subcategoryModal, setSubcategoryModal] = useState<{
		open: boolean;
		mode: 'create' | 'edit';
		subcategory: SubcategoryRecord | null;
		defaultCategoryId?: string;
	}>({ open: false, mode: 'create', subcategory: null });

	const [detailCategory, setDetailCategory] = useState<CategoryRecord | null>(
		null,
	);
	const [deleteTarget, setDeleteTarget] = useState<DeleteTarget | null>(null);

	const {
		categoriesQuery,
		subcategoriesQuery,
		categories,
		subcategories,
		subcategoriesByCategory,
		subcategoryCounts,
		categoryProductCounts,
		subcategoryProductCounts,
		totalCatalogProducts,
	} = useCategoriesData();

	const createCategoryMutation = useCreateCategory();
	const updateCategoryMutation = useUpdateCategory();
	const deleteCategoryMutation = useDeleteCategory();
	const createSubcategoryMutation = useCreateSubcategory();
	const updateSubcategoryMutation = useUpdateSubcategory();
	const deleteSubcategoryMutation = useDeleteSubcategory();

	const visibleCategories = useMemo(
		() =>
			filterAndSortCategories(categories, {
				search,
				status: statusFilter,
				sortBy,
				sortOrder,
				subcategoryCounts,
				productCounts: categoryProductCounts,
			}),
		[
			categories,
			search,
			statusFilter,
			sortBy,
			sortOrder,
			subcategoryCounts,
			categoryProductCounts,
		],
	);

	const activeCategoriesCount = useMemo(
		() => categories.filter((c) => c.isActive).length,
		[categories],
	);

	const allExpanded =
		visibleCategories.length > 0 &&
		visibleCategories.every((cat) => expandedIds.has(cat.id));

	const hasFilters = Boolean(search.trim() || statusFilter !== 'all');

	const handleToggleAll = () => {
		if (allExpanded) {
			setExpandedIds(new Set());
		} else {
			setExpandedIds(new Set(visibleCategories.map((cat) => cat.id)));
		}
	};

	const handleToggleItem = (categoryId: string, isOpen: boolean) => {
		setExpandedIds((prev) => {
			const next = new Set(prev);
			if (isOpen) {
				next.add(categoryId);
			} else {
				next.delete(categoryId);
			}
			return next;
		});
	};

	const handleCategorySubmit = async (payload: CreateCategoryPayload) => {
		try {
			if (categoryModal.mode === 'create') {
				await createCategoryMutation.mutateAsync(payload);
			} else if (categoryModal.category) {
				await updateCategoryMutation.mutateAsync({
					id: categoryModal.category.id,
					payload,
				});
			}
			setCategoryModal({ open: false, mode: 'create', category: null });
		} catch {
			// Toast feedback handled by mutation
		}
	};

	const handleSubcategorySubmit = async (
		payload: CreateSubcategoryPayload,
	) => {
		try {
			if (subcategoryModal.mode === 'create') {
				await createSubcategoryMutation.mutateAsync(payload);
				setExpandedIds((prev) => new Set(prev).add(payload.categoryId));
			} else if (subcategoryModal.subcategory) {
				await updateSubcategoryMutation.mutateAsync({
					id: subcategoryModal.subcategory.id,
					payload,
				});
			}
			setSubcategoryModal({
				open: false,
				mode: 'create',
				subcategory: null,
			});
		} catch {
			// Toast feedback handled by mutation
		}
	};

	const deleteValidation = useMemo(() => {
		if (!deleteTarget) {
			return { allowed: true, reasons: [] };
		}
		if (deleteTarget.kind === 'category') {
			return canDeleteCategory({
				subcategoryCount:
					subcategoryCounts.get(deleteTarget.item.id) ?? 0,
				productCount:
					categoryProductCounts.get(deleteTarget.item.id) ?? 0,
			});
		}
		return canDeleteSubcategory({
			productCount:
				subcategoryProductCounts.get(deleteTarget.item.id) ?? 0,
		});
	}, [
		deleteTarget,
		subcategoryCounts,
		categoryProductCounts,
		subcategoryProductCounts,
	]);

	const handleConfirmDelete = async () => {
		if (!deleteTarget || !deleteValidation.allowed) {
			return;
		}
		try {
			if (deleteTarget.kind === 'category') {
				await deleteCategoryMutation.mutateAsync({
					id: deleteTarget.item.id,
					name: deleteTarget.item.name,
				});
			} else {
				await deleteSubcategoryMutation.mutateAsync({
					id: deleteTarget.item.id,
					name: deleteTarget.item.name,
				});
			}
			setDeleteTarget(null);
		} catch {
			// Toast feedback handled by mutation
		}
	};

	const isLoading =
		categoriesQuery.isLoading || subcategoriesQuery.isLoading;
	const isError = categoriesQuery.isError;

	return (
		<div className="categories-manager animate-fade-up">
			<header className="categories-manager__header">
				<div>
					<h1 className="categories-manager__title">
						Categories & Subcategories
					</h1>
					<p className="categories-manager__subtitle">
						Organize Armoniq’s musical taxonomy, manage dependent
						subcategories, and protect referential integrity.
					</p>
				</div>

				<PermissionGate
					permission={ADMIN_PERMISSIONS.CATEGORIES_MANAGE}
				>
					<div className="categories-manager__cta-group">
						<Button
							type="button"
							variant="secondary"
							disabled={categories.length === 0}
							onClick={() =>
								setSubcategoryModal({
									open: true,
									mode: 'create',
									subcategory: null,
									defaultCategoryId: categories[0]?.id,
								})
							}
						>
							<FolderPlus size={16} aria-hidden="true" />
							<span>New Subcategory</span>
						</Button>
						<Button
							type="button"
							variant="primary"
							onClick={() =>
								setCategoryModal({
									open: true,
									mode: 'create',
									category: null,
								})
							}
						>
							<Plus size={16} aria-hidden="true" />
							<span>New Category</span>
						</Button>
					</div>
				</PermissionGate>
			</header>

			<section
				className="taxonomy-stats"
				aria-label="Category taxonomy summary"
			>
				<div className="taxonomy-stat-card">
					<span className="taxonomy-stat-card__label">
						Total Categories
					</span>
					<strong className="taxonomy-stat-card__value font-mono">
						{categories.length}
					</strong>
					<span className="taxonomy-stat-card__sub">
						{activeCategoriesCount} active
					</span>
				</div>
				<div className="taxonomy-stat-card">
					<span className="taxonomy-stat-card__label">
						Subcategories
					</span>
					<strong className="taxonomy-stat-card__value font-mono">
						{subcategories.length}
					</strong>
					<span className="taxonomy-stat-card__sub">
						Nested under parent groups
					</span>
				</div>
				<div className="taxonomy-stat-card">
					<span className="taxonomy-stat-card__label">
						Catalog Products
					</span>
					<strong className="taxonomy-stat-card__value font-mono">
						{totalCatalogProducts}
					</strong>
					<span className="taxonomy-stat-card__sub">
						Protected against orphan deletion
					</span>
				</div>
			</section>

			<section
				className="categories-toolbar"
				aria-label="Search and sort categories"
			>
				<div className="categories-toolbar__search">
					<Search
						size={17}
						className="categories-toolbar__search-icon"
						aria-hidden="true"
					/>
					<input
						type="search"
						value={search}
						onChange={(event) => setSearch(event.target.value)}
						placeholder="Search categories by name, slug, or description..."
						aria-label="Search categories"
						className="categories-toolbar__input"
					/>
				</div>

				<div className="categories-toolbar__controls">
					<select
						value={statusFilter}
						onChange={(event) =>
							setStatusFilter(
								event.target.value as CategoryStatusFilter,
							)
						}
						aria-label="Filter categories by status"
						className="categories-toolbar__select"
					>
						<option value="all">All Statuses</option>
						<option value="active">Active</option>
						<option value="inactive">Inactive</option>
					</select>

					<select
						value={sortBy}
						onChange={(event) =>
							setSortBy(event.target.value as CategorySortBy)
						}
						aria-label="Sort categories by"
						className="categories-toolbar__select"
					>
						<option value="name">Sort: Name</option>
						<option value="subcategories">
							Sort: Subcategories
						</option>
						<option value="products">Sort: Products</option>
						<option value="createdAt">Sort: Created Date</option>
					</select>

					<button
						type="button"
						className="categories-toolbar__icon-btn"
						onClick={() =>
							setSortOrder((prev) =>
								prev === 'asc' ? 'desc' : 'asc',
							)
						}
						aria-label={
							sortOrder === 'asc'
								? 'Sort descending'
								: 'Sort ascending'
						}
					>
						{sortOrder === 'asc' ? (
							<ArrowUpAZ size={16} aria-hidden="true" />
						) : (
							<ArrowDownAZ size={16} aria-hidden="true" />
						)}
					</button>

					{visibleCategories.length > 0 && (
						<button
							type="button"
							className="categories-toolbar__toggle-all"
							aria-expanded={allExpanded}
							onClick={handleToggleAll}
						>
							{allExpanded ? 'Collapse all' : 'Expand all'}
						</button>
					)}

					{hasFilters && (
						<button
							type="button"
							className="categories-toolbar__reset"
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

			<section
				className="categories-accordion"
				aria-labelledby="categories-list-heading"
			>
				<h2 id="categories-list-heading" className="visually-hidden">
					Category hierarchy
				</h2>

				{isLoading ? (
					<div className="categories-manager__surface">
						<WidgetSkeleton
							variant="list"
							label="Loading categories and subcategories"
						/>
					</div>
				) : isError ? (
					<div className="categories-manager__surface">
						<WidgetError
							title="Unable to load categories"
							message="Could not retrieve the taxonomy from the Armoniq API."
							onRetry={() => {
								void categoriesQuery.refetch();
								void subcategoriesQuery.refetch();
							}}
						/>
					</div>
				) : visibleCategories.length === 0 ? (
					<div className="categories-manager__surface">
						<WidgetEmpty
							title={
								hasFilters
									? 'No categories match your filters'
									: 'No categories configured yet'
							}
							description={
								hasFilters
									? 'Try clearing your search term or status filter.'
									: 'Create your first top-level category (such as Guitars, Keyboards, or Studio Gear).'
							}
							icon={<FolderTree size={22} />}
						/>
					</div>
				) : (
					<div className="categories-list">
						{visibleCategories.map((category) => {
							const childSubs =
								subcategoriesByCategory.get(category.id) ?? [];
							const productCount =
								categoryProductCounts.get(category.id) ?? 0;
							const deleteCheck = canDeleteCategory({
								subcategoryCount: childSubs.length,
								productCount,
							});
							const isOpen = expandedIds.has(category.id);

							return (
								<div
									key={category.id}
									className="category-card"
								>
									<details
										className="category-accordion-item"
										open={isOpen}
										onToggle={(event) => {
											const target =
												event.currentTarget as HTMLDetailsElement;
											if (target.open !== isOpen) {
												handleToggleItem(
													category.id,
													target.open,
												);
											}
										}}
									>
										<summary className="category-accordion-item__summary">
											<span
												className="category-accordion-item__chevron"
												aria-hidden="true"
											>
												<ChevronDown size={17} />
											</span>

											<span className="category-accordion-item__thumb">
												{category.image ? (
													// eslint-disable-next-line @next/next/no-img-element
													<img
														src={category.image}
														alt=""
														className="category-accordion-item__img"
													/>
												) : (
													<Layers
														size={17}
														aria-hidden="true"
													/>
												)}
											</span>

											<span className="category-accordion-item__info">
												<span className="category-accordion-item__name">
													{category.name}
												</span>
												<span className="category-accordion-item__slug font-mono">
													/{category.slug}
												</span>
											</span>

											<span className="category-accordion-item__badges">
												<StatusBadge
													label={
														category.isActive
															? 'Active'
															: 'Inactive'
													}
													tone={
														category.isActive
															? 'success'
															: 'neutral'
													}
												/>
												<span className="category-count-pill font-mono">
													<FolderTree
														size={12}
														aria-hidden="true"
													/>
													{childSubs.length} sub
												</span>
												<span className="category-count-pill font-mono">
													<Package
														size={12}
														aria-hidden="true"
													/>
													{productCount} prod
												</span>
											</span>
										</summary>

										<div className="category-accordion-item__panel">
											<div className="category-panel-bar">
												<p className="category-panel-bar__desc">
													{category.description ||
														'No description provided.'}
												</p>
												<div className="category-panel-bar__actions">
													<button
														type="button"
														className="taxonomy-action-btn"
														onClick={() =>
															setDetailCategory(
																category,
															)
														}
														aria-label={`View ${category.name} details`}
													>
														<Eye
															size={15}
															aria-hidden="true"
														/>
														<span>View</span>
													</button>

													<PermissionGate
														permission={
															ADMIN_PERMISSIONS.CATEGORIES_MANAGE
														}
													>
														<button
															type="button"
															className="taxonomy-action-btn"
															onClick={() =>
																setCategoryModal({
																	open: true,
																	mode: 'edit',
																	category,
																})
															}
															aria-label={`Edit ${category.name}`}
														>
															<Pencil
																size={15}
																aria-hidden="true"
															/>
															<span>Edit</span>
														</button>

														<button
															type="button"
															className="taxonomy-action-btn"
															onClick={() =>
																setSubcategoryModal({
																	open: true,
																	mode: 'create',
																	subcategory:
																		null,
																	defaultCategoryId:
																		category.id,
																})
															}
															aria-label={`Add subcategory to ${category.name}`}
														>
															<Plus
																size={15}
																aria-hidden="true"
															/>
															<span>
																Subcategory
															</span>
														</button>

														<button
															type="button"
															className={`taxonomy-action-btn ${
																deleteCheck.allowed
																	? 'taxonomy-action-btn--danger'
																	: 'taxonomy-action-btn--locked'
															}`}
															onClick={() =>
																setDeleteTarget({
																	kind: 'category',
																	item: category,
																})
															}
															aria-label={`Delete ${category.name}`}
															title={
																deleteCheck.allowed
																	? 'Delete category'
																	: deleteCheck.reasons.join(
																			' ',
																		)
															}
														>
															{deleteCheck.allowed ? (
																<Trash2
																	size={15}
																	aria-hidden="true"
																/>
															) : (
																<Lock
																	size={15}
																	aria-hidden="true"
																/>
															)}
															<span>Delete</span>
														</button>
													</PermissionGate>
												</div>
											</div>

											<div className="subcategories-block">
												<p className="subcategories-block__title">
													Subcategories (
													{childSubs.length})
												</p>
												{childSubs.length === 0 ? (
													<p className="subcategories-block__empty">
														No subcategories
														assigned to{' '}
														{category.name} yet.
													</p>
												) : (
													<ul className="subcategories-list">
														{childSubs.map(
															(sub) => {
																const subProducts =
																	subcategoryProductCounts.get(
																		sub.id,
																	) ?? 0;
																const subCheck =
																	canDeleteSubcategory(
																		{
																			productCount:
																				subProducts,
																		},
																	);
																return (
																	<li
																		key={
																			sub.id
																		}
																		className="subcategory-row"
																	>
																		<div className="subcategory-row__info">
																			<span className="subcategory-row__name">
																				{
																					sub.name
																				}
																			</span>
																			<span className="subcategory-row__slug font-mono">
																				/
																				{
																					sub.slug
																				}
																			</span>
																		</div>

																		<div className="subcategory-row__meta">
																			<StatusBadge
																				label={
																					sub.isActive
																						? 'Active'
																						: 'Inactive'
																				}
																				tone={
																					sub.isActive
																						? 'info'
																						: 'neutral'
																				}
																				dot={
																					false
																				}
																			/>
																			<span className="category-count-pill font-mono">
																				{
																					subProducts
																				}{' '}
																				prod
																			</span>

																			<PermissionGate
																				permission={
																					ADMIN_PERMISSIONS.CATEGORIES_MANAGE
																				}
																			>
																				<button
																					type="button"
																					className="subcategory-row__btn"
																					onClick={() =>
																						setSubcategoryModal(
																							{
																								open: true,
																								mode: 'edit',
																								subcategory:
																									sub,
																							},
																						)
																					}
																					aria-label={`Edit subcategory ${sub.name}`}
																				>
																					<Pencil
																						size={
																							14
																						}
																						aria-hidden="true"
																					/>
																				</button>
																				<button
																					type="button"
																					className={`subcategory-row__btn ${
																						subCheck.allowed
																							? 'subcategory-row__btn--danger'
																							: 'subcategory-row__btn--locked'
																					}`}
																					onClick={() =>
																						setDeleteTarget(
																							{
																								kind: 'subcategory',
																								item: sub,
																							},
																						)
																					}
																					aria-label={`Delete subcategory ${sub.name}`}
																					title={
																						subCheck.allowed
																							? 'Delete subcategory'
																							: subCheck.reasons.join(
																									' ',
																								)
																					}
																				>
																					{subCheck.allowed ? (
																						<Trash2
																							size={
																								14
																							}
																							aria-hidden="true"
																						/>
																					) : (
																						<Lock
																							size={
																								14
																							}
																							aria-hidden="true"
																						/>
																					)}
																				</button>
																			</PermissionGate>
																		</div>
																	</li>
																);
															},
														)}
													</ul>
												)}
											</div>
										</div>
									</details>
								</div>
							);
						})}
					</div>
				)}
			</section>

			<CategoryFormModal
				open={categoryModal.open}
				mode={categoryModal.mode}
				initialCategory={categoryModal.category}
				existingCategories={categories}
				loading={
					createCategoryMutation.isPending ||
					updateCategoryMutation.isPending
				}
				onSubmit={handleCategorySubmit}
				onClose={() =>
					setCategoryModal({
						open: false,
						mode: 'create',
						category: null,
					})
				}
			/>

			<SubcategoryFormModal
				open={subcategoryModal.open}
				mode={subcategoryModal.mode}
				initialSubcategory={subcategoryModal.subcategory}
				defaultCategoryId={subcategoryModal.defaultCategoryId}
				categories={categories}
				existingSubcategories={subcategories}
				loading={
					createSubcategoryMutation.isPending ||
					updateSubcategoryMutation.isPending
				}
				onSubmit={handleSubcategorySubmit}
				onClose={() =>
					setSubcategoryModal({
						open: false,
						mode: 'create',
						subcategory: null,
					})
				}
			/>

			<CategoryDetailModal
				category={detailCategory}
				subcategories={
					detailCategory
						? (subcategoriesByCategory.get(detailCategory.id) ?? [])
						: []
				}
				productCount={
					detailCategory
						? (categoryProductCounts.get(detailCategory.id) ?? 0)
						: 0
				}
				onClose={() => setDetailCategory(null)}
				onEdit={(category) =>
					setCategoryModal({ open: true, mode: 'edit', category })
				}
				onAddSubcategory={(categoryId) =>
					setSubcategoryModal({
						open: true,
						mode: 'create',
						subcategory: null,
						defaultCategoryId: categoryId,
					})
				}
			/>

			<ConfirmDialog
				open={Boolean(deleteTarget)}
				title={
					!deleteValidation.allowed
						? `Cannot delete ${deleteTarget?.kind ?? 'item'}`
						: deleteTarget?.kind === 'category'
							? 'Delete category?'
							: 'Delete subcategory?'
				}
				description={
					!deleteValidation.allowed
						? `"${deleteTarget?.item.name ?? ''}" cannot be deleted while dependent records exist.`
						: `Are you sure you want to permanently delete "${deleteTarget?.item.name ?? ''}"?`
				}
				confirmLabel={
					!deleteValidation.allowed
						? 'Understood'
						: deleteTarget?.kind === 'category'
							? 'Delete Category'
							: 'Delete Subcategory'
				}
				cancelLabel="Cancel"
				variant={deleteValidation.allowed ? 'danger' : 'primary'}
				loading={
					deleteCategoryMutation.isPending ||
					deleteSubcategoryMutation.isPending
				}
				extraContent={
					!deleteValidation.allowed ? (
						<ul className="delete-blocked-reasons">
							{deleteValidation.reasons.map((reason) => (
								<li key={reason}>{reason}</li>
							))}
						</ul>
					) : undefined
				}
				onConfirm={() => {
					if (!deleteValidation.allowed) {
						setDeleteTarget(null);
						return;
					}
					void handleConfirmDelete();
				}}
				onClose={() => {
					if (
						!deleteCategoryMutation.isPending &&
						!deleteSubcategoryMutation.isPending
					) {
						setDeleteTarget(null);
					}
				}}
			/>
		</div>
	);
}
