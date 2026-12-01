'use client';

import Link from 'next/link';
import {
	AlertTriangle,
	Boxes,
	Package,
	Star,
	Warehouse,
} from 'lucide-react';
import { APP_ROUTES } from '@/constants/routes';
import { formatCompactCurrency, formatCurrency, formatNumber } from '@/lib/formatters';
import { DashboardWidget } from '@/components/Feature/Dashboard/DashboardWidget/DashboardWidget';
import { StatusBadge } from '@/components/UI/StatusBadge/StatusBadge';
import {
	WidgetEmpty,
	WidgetError,
	WidgetSkeleton,
} from '@/components/UI/WidgetState/WidgetState';
import type { ProductOverviewSummary } from '@/types/dashboard.types';
import './ProductOverview.scss';

export interface ProductOverviewProps {
	overview: ProductOverviewSummary;
	isLoading: boolean;
	isError: boolean;
	onRetry: () => void;
}

export function ProductOverview({
	overview,
	isLoading,
	isError,
	onRetry,
}: ProductOverviewProps) {
	return (
		<DashboardWidget
			title="Product & Inventory Overview"
			subtitle="Catalog health, featured instruments, and stock alerts"
			headingId="product-overview-heading"
			actionLabel="Manage Products"
			actionHref={APP_ROUTES.PRODUCTS}
			footer={
				!isLoading && !isError && overview.totalProducts > 0 ? (
					<>
						<span>
							Catalog valuation:{' '}
							<strong className="font-mono">
								{formatCurrency(overview.inventoryValue)}
							</strong>
						</span>
						<span>
							Avg rating:{' '}
							<strong className="font-mono">
								{overview.averageRating > 0
									? `${overview.averageRating.toFixed(1)} / 5`
									: 'No reviews yet'}
							</strong>
						</span>
					</>
				) : undefined
			}
		>
			{isLoading ? (
				<WidgetSkeleton
					variant="metrics"
					label="Loading product inventory overview"
				/>
			) : isError ? (
				<WidgetError
					title="Unable to load product inventory"
					message="Could not retrieve product catalog metrics from the API."
					onRetry={onRetry}
				/>
			) : overview.totalProducts === 0 ? (
				<WidgetEmpty
					title="Your catalog is empty"
					description="Create musical instruments and studio equipment products to track inventory health and featured showcases."
					icon={<Package size={22} />}
					actionLabel="Add Product"
					actionHref={APP_ROUTES.PRODUCTS_NEW}
				/>
			) : (
				<>
					<div className="product-metrics-grid">
						<div className="product-metric-tile">
							<span className="product-metric-tile__icon">
								<Package size={16} aria-hidden="true" />
							</span>
							<div>
								<p className="product-metric-tile__label">
									Total Products
								</p>
								<p className="product-metric-tile__value font-mono">
									{formatNumber(overview.totalProducts)}
								</p>
								<p className="product-metric-tile__sub">
									{overview.activeProducts} active listings
								</p>
							</div>
						</div>

						<div className="product-metric-tile">
							<span className="product-metric-tile__icon product-metric-tile__icon--amber">
								<Star size={16} aria-hidden="true" />
							</span>
							<div>
								<p className="product-metric-tile__label">
									Featured
								</p>
								<p className="product-metric-tile__value font-mono">
									{formatNumber(overview.featuredProducts)}
								</p>
								<p className="product-metric-tile__sub">
									Storefront highlights
								</p>
							</div>
						</div>

						<div className="product-metric-tile">
							<span className="product-metric-tile__icon product-metric-tile__icon--emerald">
								<Warehouse size={16} aria-hidden="true" />
							</span>
							<div>
								<p className="product-metric-tile__label">
									Units in Stock
								</p>
								<p className="product-metric-tile__value font-mono">
									{formatNumber(overview.totalInventoryUnits)}
								</p>
								<p className="product-metric-tile__sub">
									{formatCompactCurrency(
										overview.inventoryValue,
									)}{' '}
									value
								</p>
							</div>
						</div>

						<div className="product-metric-tile">
							<span className="product-metric-tile__icon product-metric-tile__icon--danger">
								<AlertTriangle size={16} aria-hidden="true" />
							</span>
							<div>
								<p className="product-metric-tile__label">
									Stock Alerts
								</p>
								<p className="product-metric-tile__value font-mono">
									{formatNumber(
										overview.lowStockCount +
											overview.outOfStockCount,
									)}
								</p>
								<p className="product-metric-tile__sub">
									{overview.outOfStockCount} out ·{' '}
									{overview.lowStockCount} low
								</p>
							</div>
						</div>
					</div>

					<div className="product-subsection">
						<div className="product-subsection__header">
							<h3 className="product-subsection__title">
								<Boxes size={15} aria-hidden="true" />
								<span>Inventory Replenishment Watch</span>
							</h3>
							<StatusBadge
								label={
									overview.lowStockProducts.length === 0
										? 'All Healthy'
										: `${overview.lowStockProducts.length} Attention`
								}
								tone={
									overview.lowStockProducts.length === 0
										? 'success'
										: 'warning'
								}
							/>
						</div>

						{overview.lowStockProducts.length === 0 ? (
							<p className="product-subsection__healthy">
								All listed instruments have healthy stock levels
								above the reorder threshold.
							</p>
						) : (
							<ul className="inventory-alert-list">
								{overview.lowStockProducts.map((product) => (
									<li
										key={product.id}
										className="inventory-alert-item"
									>
										<div className="inventory-alert-item__info">
											<Link
												href={`${APP_ROUTES.PRODUCTS}/${product.id}`}
												className="inventory-alert-item__name"
											>
												{product.name}
											</Link>
											<span className="inventory-alert-item__price font-mono">
												{formatCurrency(product.price)}
											</span>
										</div>
										<StatusBadge
											label={
												product.stock <= 0
													? 'Out of stock'
													: `${product.stock} left`
											}
											tone={
												product.stock <= 0
													? 'danger'
													: 'warning'
											}
										/>
									</li>
								))}
							</ul>
						)}
					</div>

					{overview.featuredItems.length > 0 && (
						<div className="product-subsection">
							<h3 className="product-subsection__title">
								<Star size={15} aria-hidden="true" />
								<span>Featured Instruments</span>
							</h3>
							<ul className="featured-strip">
								{overview.featuredItems.map((product) => (
									<li key={product.id}>
										<Link
											href={`${APP_ROUTES.PRODUCTS}/${product.id}`}
											className="featured-chip"
										>
											<span className="featured-chip__name">
												{product.name}
											</span>
											<span className="featured-chip__meta font-mono">
												{formatCurrency(product.price)}
											</span>
										</Link>
									</li>
								))}
							</ul>
						</div>
					)}
				</>
			)}
		</DashboardWidget>
	);
}
