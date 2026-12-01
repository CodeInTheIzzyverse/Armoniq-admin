'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { Package, Plus, RotateCcw, Search } from 'lucide-react';
import { ADMIN_PERMISSIONS } from '@/constants/permissions';
import { APP_ROUTES } from '@/constants/routes';
import {
	useDeleteProduct,
	useProductCategories,
	useProductsList,
	useToggleProductFeatured,
} from '@/hooks/useProducts';
import { PermissionGate } from '@/components/Feature/Auth/PermissionGate';
import { ProductsTable } from '@/components/Feature/Products/ProductsTable/ProductsTable';
import { ConfirmDialog } from '@/components/UI/ConfirmDialog/ConfirmDialog';
import { Pagination } from '@/components/UI/Pagination/Pagination';
import { AsyncContentState } from '@/components/UI/WidgetState/WidgetState';
import type {
	ProductDetail,
	ProductSortBy,
	ProductsQueryParams,
	SortOrder,
} from '@/types/product.types';
import './ProductsManager.scss';

const PAGE_LIMIT = 10;

const SORT_LABELS: Record<ProductSortBy, string> = {
	name: 'Product',
	price: 'Price',
	rating: 'Rating',
	createdAt: 'Created',
};

function resolveStatusFilterFlag(
	statusFilter: 'all' | 'active' | 'inactive',
): boolean | undefined {
	if (statusFilter === 'active') {
		return true;
	}
	if (statusFilter === 'inactive') {
		return false;
	}
	return undefined;
}

function getProductDeleteDescription(
	target: ProductDetail | null,
	hardDelete: boolean,
): string {
	if (!target) {
		return '';
	}
	if (hardDelete) {
		return `"${target.name}" will be permanently removed from the database. This action cannot be undone.`;
	}
	return `"${target.name}" will be deactivated and hidden from storefront customers.`;
}

export function ProductsManager() {
	const [page, setPage] = useState(1);
	const [searchInput, setSearchInput] = useState('');
	const [debouncedSearch, setDebouncedSearch] = useState('');
	const [categoryId, setCategoryId] = useState('');
	const [stockFilter, setStockFilter] = useState<'all' | 'in_stock'>('all');
	const [statusFilter, setStatusFilter] = useState<
		'all' | 'active' | 'inactive'
	>('all');
	const [featuredFilter, setFeaturedFilter] = useState<'all' | 'featured'>(
		'all',
	);
	const [sortBy, setSortBy] = useState<ProductSortBy>('createdAt');
	const [sortOrder, setSortOrder] = useState<SortOrder>('desc');
	const [sortAnnouncement, setSortAnnouncement] = useState('');

	const [deleteTarget, setDeleteTarget] = useState<ProductDetail | null>(
		null,
	);
	const [hardDelete, setHardDelete] = useState(false);

	useEffect(() => {
		const timer = setTimeout(() => {
			setDebouncedSearch(searchInput.trim());
			setPage(1);
		}, 280);
		return () => clearTimeout(timer);
	}, [searchInput]);

	const queryParams: ProductsQueryParams = useMemo(
		() => ({
			page,
			limit: PAGE_LIMIT,
			search: debouncedSearch || undefined,
			categoryId: categoryId || undefined,
			inStock: stockFilter === 'in_stock' ? true : undefined,
			isActive: resolveStatusFilterFlag(statusFilter),
			isFeatured: featuredFilter === 'featured' ? true : undefined,
			sortBy,
			sortOrder,
		}),
		[
			page,
			debouncedSearch,
			categoryId,
			stockFilter,
			statusFilter,
			featuredFilter,
			sortBy,
			sortOrder,
		],
	);

	const productsQuery = useProductsList(queryParams);
	const categoriesQuery = useProductCategories();
	const deleteMutation = useDeleteProduct();
	const featuredMutation = useToggleProductFeatured();

	const categories = useMemo(
		() => categoriesQuery.data ?? [],
		[categoriesQuery.data],
	);
	const categoryNames = useMemo(() => {
		const map = new Map<string, string>();
		for (const cat of categories) {
			map.set(cat.id, cat.name);
		}
		return map;
	}, [categories]);

	const products = productsQuery.data?.data ?? [];
	const meta = productsQuery.data?.meta;

	const hasActiveFilters = Boolean(
		debouncedSearch ||
			categoryId ||
			stockFilter !== 'all' ||
			statusFilter !== 'all' ||
			featuredFilter !== 'all',
	);

	const handleSort = (column: ProductSortBy) => {
		const nextOrder: SortOrder =
			sortBy === column && sortOrder === 'asc' ? 'desc' : 'asc';
		setSortBy(column);
		setSortOrder(nextOrder);
		setPage(1);
		setSortAnnouncement(
			`Sorted by ${SORT_LABELS[column]}, ${nextOrder === 'asc' ? 'ascending' : 'descending'}`,
		);
	};

	const handleResetFilters = () => {
		setSearchInput('');
		setDebouncedSearch('');
		setCategoryId('');
		setStockFilter('all');
		setStatusFilter('all');
		setFeaturedFilter('all');
		setSortBy('createdAt');
		setSortOrder('desc');
		setPage(1);
	};

	const handleToggleFeatured = (product: ProductDetail) => {
		featuredMutation.mutate({
			id: product.id,
			isFeatured: !product.isFeatured,
		});
	};

	const handleConfirmDelete = async () => {
		if (!deleteTarget) {
			return;
		}
		try {
			await deleteMutation.mutateAsync({
				id: deleteTarget.id,
				name: deleteTarget.name,
				hard: hardDelete,
			});
			setDeleteTarget(null);
			setHardDelete(false);
		} catch {
			// Toast feedback handled by mutation
		}
	};

	const togglingFeaturedId = featuredMutation.isPending
		? (featuredMutation.variables?.id ?? null)
		: null;

	return (
		<div className="products-manager animate-fade-up">
			<header className="products-manager__header">
				<div>
					<h1 className="products-manager__title">Products</h1>
					<p className="products-manager__subtitle">
						Manage Armoniq instruments, inventory levels, media
						galleries, and featured collections.
					</p>
				</div>

				<PermissionGate permission={ADMIN_PERMISSIONS.PRODUCTS_MANAGE}>
					<Link
						href={APP_ROUTES.PRODUCTS_NEW}
						className="products-manager__create-btn"
					>
						<Plus size={18} aria-hidden="true" />
						<span>New Product</span>
					</Link>
				</PermissionGate>
			</header>

			<section
				className="products-filters"
				aria-label="Search and filter products"
			>
				<div className="products-filters__search">
					<Search
						size={17}
						className="products-filters__search-icon"
						aria-hidden="true"
					/>
					<input
						type="search"
						value={searchInput}
						onChange={(event) => setSearchInput(event.target.value)}
						placeholder="Search instruments by name or description..."
						aria-label="Search products"
						className="products-filters__input"
					/>
				</div>

				<div className="products-filters__selects">
					<select
						value={categoryId}
						onChange={(event) => {
							setCategoryId(event.target.value);
							setPage(1);
						}}
						aria-label="Filter by category"
						className="products-filters__select"
					>
						<option value="">All Categories</option>
						{categories.map((category) => (
							<option key={category.id} value={category.id}>
								{category.name}
							</option>
						))}
					</select>

					<select
						value={stockFilter}
						onChange={(event) => {
							setStockFilter(
								event.target.value as 'all' | 'in_stock',
							);
							setPage(1);
						}}
						aria-label="Filter by stock availability"
						className="products-filters__select"
					>
						<option value="all">All Stock</option>
						<option value="in_stock">In Stock Only</option>
					</select>

					<select
						value={statusFilter}
						onChange={(event) => {
							setStatusFilter(
								event.target.value as
									| 'all'
									| 'active'
									| 'inactive',
							);
							setPage(1);
						}}
						aria-label="Filter by status"
						className="products-filters__select"
					>
						<option value="all">All Statuses</option>
						<option value="active">Active</option>
						<option value="inactive">Archived</option>
					</select>

					<select
						value={featuredFilter}
						onChange={(event) => {
							setFeaturedFilter(
								event.target.value as 'all' | 'featured',
							);
							setPage(1);
						}}
						aria-label="Filter by featured collection"
						className="products-filters__select"
					>
						<option value="all">All Collections</option>
						<option value="featured">Featured Only</option>
					</select>

					{hasActiveFilters && (
						<button
							type="button"
							className="products-filters__reset"
							onClick={handleResetFilters}
						>
							<RotateCcw size={14} aria-hidden="true" />
							<span>Reset</span>
						</button>
					)}
				</div>
			</section>

			<section className="products-manager__surface">
				<AsyncContentState
					isLoading={productsQuery.isLoading}
					isError={productsQuery.isError}
					isEmpty={products.length === 0}
					loadingVariant="table"
					loadingLabel="Loading product catalog"
					errorTitle="Unable to load products"
					errorMessage="The product catalog could not be retrieved from the Armoniq API."
					onRetry={() => void productsQuery.refetch()}
					emptyTitle={
						hasActiveFilters
							? 'No products match your filters'
							: 'No products in your catalog yet'
					}
					emptyDescription={
						hasActiveFilters
							? 'Try broadening your search keywords or clearing active filters.'
							: 'Add your first musical instrument or studio product to get started.'
					}
					emptyIcon={<Package size={22} />}
					emptyActionLabel={
						hasActiveFilters ? undefined : 'Create Product'
					}
					emptyActionHref={
						hasActiveFilters ? undefined : APP_ROUTES.PRODUCTS_NEW
					}
				>
					<ProductsTable
						products={products}
						categoryNames={categoryNames}
						sortBy={sortBy}
						sortOrder={sortOrder}
						sortAnnouncement={sortAnnouncement}
						togglingFeaturedId={togglingFeaturedId}
						onSort={handleSort}
						onToggleFeatured={handleToggleFeatured}
						onRequestDelete={(product) => {
							setHardDelete(false);
							setDeleteTarget(product);
						}}
					/>

					{meta && (
						<Pagination
							page={meta.page}
							totalPages={meta.pages}
							totalItems={meta.total}
							limit={meta.limit}
							onPageChange={setPage}
						/>
					)}
				</AsyncContentState>
			</section>

			<ConfirmDialog
				open={Boolean(deleteTarget)}
				title={
					hardDelete
						? 'Permanently delete product?'
						: 'Archive product from catalog?'
				}
				description={getProductDeleteDescription(
					deleteTarget,
					hardDelete,
				)}
				confirmLabel={
					hardDelete ? 'Delete Permanently' : 'Archive Product'
				}
				cancelLabel="Cancel"
				variant="danger"
				loading={deleteMutation.isPending}
				extraContent={
					<label className="delete-hard-option">
						<input
							type="checkbox"
							checked={hardDelete}
							onChange={(event) =>
								setHardDelete(event.target.checked)
							}
							disabled={deleteMutation.isPending}
						/>
						<span>
							Permanently erase from database (cannot be undone)
						</span>
					</label>
				}
				onConfirm={() => void handleConfirmDelete()}
				onClose={() => {
					if (!deleteMutation.isPending) {
						setDeleteTarget(null);
						setHardDelete(false);
					}
				}}
			/>
		</div>
	);
}
