'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Trash2 } from 'lucide-react';
import { APP_ROUTES } from '@/constants/routes';
import { useDeleteProduct, useProductDetail } from '@/hooks/useProducts';
import { ProductForm } from '@/components/Feature/Products/ProductForm/ProductForm';
import { Button } from '@/components/UI/Button/Button';
import { ConfirmDialog } from '@/components/UI/ConfirmDialog/ConfirmDialog';
import {
	WidgetError,
	WidgetSkeleton,
} from '@/components/UI/WidgetState/WidgetState';
import './ProductEditorView.scss';

export interface ProductEditorViewProps {
	productId: string;
}

export function ProductEditorView({ productId }: ProductEditorViewProps) {
	const router = useRouter();
	const [confirmOpen, setConfirmOpen] = useState(false);
	const [hardDelete, setHardDelete] = useState(false);

	const detailQuery = useProductDetail(productId);
	const deleteMutation = useDeleteProduct();

	if (detailQuery.isLoading) {
		return (
			<div className="product-editor-state">
				<WidgetSkeleton
					variant="list"
					label="Loading product details"
				/>
			</div>
		);
	}

	if (detailQuery.isError || !detailQuery.data) {
		return (
			<div className="product-editor-state">
				<Link
					href={APP_ROUTES.PRODUCTS}
					className="product-editor-state__back"
				>
					<ArrowLeft size={16} aria-hidden="true" />
					<span>Back to Products</span>
				</Link>
				<WidgetError
					title="Product not found"
					message="We could not load this product from the Armoniq API. It may have been deleted or the ID is invalid."
					onRetry={() => void detailQuery.refetch()}
				/>
			</div>
		);
	}

	const product = detailQuery.data;

	const handleConfirmDelete = async () => {
		try {
			await deleteMutation.mutateAsync({
				id: product.id,
				name: product.name,
				hard: hardDelete,
			});
			setConfirmOpen(false);
			router.push(APP_ROUTES.PRODUCTS);
		} catch {
			// Toast feedback handled by mutation
		}
	};

	return (
		<div className="product-editor-view">
			<ProductForm mode="edit" initialProduct={product} />

			<section
				className="product-danger-zone"
				aria-labelledby="danger-zone-heading"
			>
				<div>
					<h2
						id="danger-zone-heading"
						className="product-danger-zone__title"
					>
						Danger Zone
					</h2>
					<p className="product-danger-zone__desc">
						Archive this product from the storefront or permanently
						erase it from the catalog database.
					</p>
				</div>
				<Button
					type="button"
					variant="danger"
					onClick={() => {
						setHardDelete(false);
						setConfirmOpen(true);
					}}
				>
					<Trash2 size={16} aria-hidden="true" />
					<span>Delete Product</span>
				</Button>
			</section>

			<ConfirmDialog
				open={confirmOpen}
				title={
					hardDelete
						? 'Permanently delete product?'
						: 'Archive product from catalog?'
				}
				description={
					hardDelete
						? `"${product.name}" will be permanently removed from the database. This action cannot be undone.`
						: `"${product.name}" will be deactivated and hidden from storefront customers.`
				}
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
						setConfirmOpen(false);
					}
				}}
			/>
		</div>
	);
}
