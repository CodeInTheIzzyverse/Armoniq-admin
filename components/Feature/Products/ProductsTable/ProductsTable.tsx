'use client';

import Link from 'next/link';
import {
	ArrowDown,
	ArrowUp,
	ArrowUpDown,
	Music2,
	Pencil,
	Star,
	Trash2,
} from 'lucide-react';
import { ADMIN_PERMISSIONS } from '@/constants/permissions';
import { APP_ROUTES } from '@/constants/routes';
import { LOW_STOCK_THRESHOLD } from '@/lib/dashboard-analytics';
import { formatCurrency, formatShortDate } from '@/lib/formatters';
import { PermissionGate } from '@/components/Feature/Auth/PermissionGate';
import {
	StatusBadge,
	type StatusTone,
} from '@/components/UI/StatusBadge/StatusBadge';
import type {
	ProductDetail,
	ProductSortBy,
	SortOrder,
} from '@/types/product.types';
import './ProductsTable.scss';

export interface ProductsTableProps {
	products: readonly ProductDetail[];
	categoryNames: ReadonlyMap<string, string>;
	sortBy: ProductSortBy;
	sortOrder: SortOrder;
	sortAnnouncement: string;
	togglingFeaturedId: string | null;
	onSort: (column: ProductSortBy) => void;
	onToggleFeatured: (product: ProductDetail) => void;
	onRequestDelete: (product: ProductDetail) => void;
}

function getStockStatus(stock: number): { label: string; tone: StatusTone } {
	if (stock <= 0) {
		return { label: 'Out of stock', tone: 'danger' };
	}
	if (stock <= LOW_STOCK_THRESHOLD) {
		return { label: `${stock} low`, tone: 'warning' };
	}
	return { label: `${stock} in stock`, tone: 'success' };
}

function SortColumnHeader({
	column,
	label,
	activeSortBy,
	sortOrder,
	onSort,
}: {
	column: ProductSortBy;
	label: string;
	activeSortBy: ProductSortBy;
	sortOrder: SortOrder;
	onSort: (column: ProductSortBy) => void;
}) {
	const isActive = activeSortBy === column;
	let ariaSort: 'ascending' | 'descending' | undefined;
	if (isActive) {
		ariaSort = sortOrder === 'asc' ? 'ascending' : 'descending';
	}

	let sortIcon = <ArrowUpDown size={14} />;
	if (isActive) {
		sortIcon =
			sortOrder === 'asc' ? (
				<ArrowUp size={14} />
			) : (
				<ArrowDown size={14} />
			);
	}

	const ariaDescriptionAttr = {
		'aria-description': 'Sortable',
	} as Record<string, string>;

	return (
		<th scope="col" aria-sort={ariaSort}>
			<button
				type="button"
				className="products-table__sort-btn"
				{...ariaDescriptionAttr}
				onClick={() => onSort(column)}
			>
				<span>{label}</span>
				<span className="products-table__sort-icon" aria-hidden="true">
					{sortIcon}
				</span>
			</button>
		</th>
	);
}

export function ProductsTable({
	products,
	categoryNames,
	sortBy,
	sortOrder,
	sortAnnouncement,
	togglingFeaturedId,
	onSort,
	onToggleFeatured,
	onRequestDelete,
}: ProductsTableProps) {
	return (
		<div className="products-table-block">
			<output className="products-table-status">
				{sortAnnouncement}
			</output>

			<div
				role="region"
				aria-labelledby="products-table-caption"
				className="products-table-wrapper"
			>
				<table className="products-table">
					<caption
						id="products-table-caption"
						className="visually-hidden"
					>
						Armoniq product catalog table
					</caption>
					<thead>
						<tr>
							<SortColumnHeader
								column="name"
								label="Product"
								activeSortBy={sortBy}
								sortOrder={sortOrder}
								onSort={onSort}
							/>
							<th scope="col">Category</th>
							<SortColumnHeader
								column="price"
								label="Price"
								activeSortBy={sortBy}
								sortOrder={sortOrder}
								onSort={onSort}
							/>
							<th scope="col">Inventory</th>
							<SortColumnHeader
								column="rating"
								label="Rating"
								activeSortBy={sortBy}
								sortOrder={sortOrder}
								onSort={onSort}
							/>
							<th scope="col">Featured</th>
							<th scope="col">Status</th>
							<SortColumnHeader
								column="createdAt"
								label="Created"
								activeSortBy={sortBy}
								sortOrder={sortOrder}
								onSort={onSort}
							/>
							<th scope="col">Actions</th>
						</tr>
					</thead>
					<tbody>
						{products.map((product) => {
							const cover = product.images[0];
							const stockMeta = getStockStatus(product.stock);
							const categoryName =
								categoryNames.get(product.categoryId) ??
								'Uncategorized';
							const isToggling =
								togglingFeaturedId === product.id;

							return (
								<tr key={product.id}>
									<th
										scope="row"
										className="products-table__product-cell"
									>
										<div className="products-table__product">
											<span className="products-table__thumb">
												{cover?.url ? (
													// eslint-disable-next-line @next/next/no-img-element
													<img
														src={cover.url}
														alt={
															cover.alt ||
															product.name
														}
														className="products-table__img"
													/>
												) : (
													<Music2
														size={18}
														aria-hidden="true"
													/>
												)}
											</span>
											<div className="products-table__meta">
												<Link
													href={`${APP_ROUTES.PRODUCTS}/${product.id}`}
													className="products-table__name"
												>
													{product.name}
												</Link>
												<span className="products-table__slug font-mono">
													/{product.slug}
												</span>
											</div>
										</div>
									</th>
									<td>
										<span className="products-table__category">
											{categoryName}
										</span>
									</td>
									<td className="products-table__price font-mono">
										{formatCurrency(product.price)}
									</td>
									<td>
										<StatusBadge
											label={stockMeta.label}
											tone={stockMeta.tone}
										/>
									</td>
									<td className="font-mono">
										{product.reviewCount > 0 ||
										product.rating > 0
											? `${product.rating.toFixed(1)} (${product.reviewCount})`
											: '—'}
									</td>
									<td>
										<PermissionGate
											permission={
												ADMIN_PERMISSIONS.PRODUCTS_MANAGE
											}
											mode="disable"
										>
											<button
												type="button"
												className={`products-table__featured-btn ${
													product.isFeatured
														? 'products-table__featured-btn--active'
														: ''
												}`}
												aria-pressed={
													product.isFeatured
												}
												aria-label={
													product.isFeatured
														? `Remove ${product.name} from featured`
														: `Mark ${product.name} as featured`
												}
												disabled={isToggling}
												onClick={() =>
													onToggleFeatured(product)
												}
											>
												<Star
													size={16}
													fill={
														product.isFeatured
															? 'currentColor'
															: 'none'
													}
													aria-hidden="true"
												/>
												<span>
													{product.isFeatured
														? 'Featured'
														: 'Standard'}
												</span>
											</button>
										</PermissionGate>
									</td>
									<td>
										<StatusBadge
											label={
												product.isActive
													? 'Active'
													: 'Archived'
											}
											tone={
												product.isActive
													? 'info'
													: 'neutral'
											}
										/>
									</td>
									<td className="products-table__date">
										{formatShortDate(product.createdAt)}
									</td>
									<td>
										<div className="products-table__actions">
											<PermissionGate
												permission={
													ADMIN_PERMISSIONS.PRODUCTS_MANAGE
												}
											>
												<Link
													href={`${APP_ROUTES.PRODUCTS}/${product.id}`}
													className="products-table__action-btn"
													aria-label={`Edit ${product.name}`}
												>
													<Pencil
														size={15}
														aria-hidden="true"
													/>
												</Link>
												<button
													type="button"
													className="products-table__action-btn products-table__action-btn--danger"
													aria-label={`Delete ${product.name}`}
													onClick={() =>
														onRequestDelete(product)
													}
												>
													<Trash2
														size={15}
														aria-hidden="true"
													/>
												</button>
											</PermissionGate>
										</div>
									</td>
								</tr>
							);
						})}
					</tbody>
				</table>
			</div>
		</div>
	);
}
