'use client';

import { useEffect, useId, useRef } from 'react';
import { FolderTree, Package, Pencil, Plus, X } from 'lucide-react';
import { formatShortDate } from '@/lib/formatters';
import { Button } from '@/components/UI/Button/Button';
import { StatusBadge } from '@/components/UI/StatusBadge/StatusBadge';
import type { CategoryRecord } from '@/types/dashboard.types';
import type { SubcategoryRecord } from '@/types/product.types';
import './CategoryDetailModal.scss';

export interface CategoryDetailModalProps {
	category: CategoryRecord | null;
	subcategories: readonly SubcategoryRecord[];
	productCount: number;
	onClose: () => void;
	onEdit: (category: CategoryRecord) => void;
	onAddSubcategory: (categoryId: string) => void;
}

export function CategoryDetailModal({
	category,
	subcategories,
	productCount,
	onClose,
	onEdit,
	onAddSubcategory,
}: CategoryDetailModalProps) {
	const dialogRef = useRef<HTMLDialogElement>(null);
	const titleId = useId();
	const open = Boolean(category);

	useEffect(() => {
		const dialog = dialogRef.current;
		if (!dialog) {
			return;
		}
		if (open && !dialog.open) {
			if (typeof dialog.showModal === 'function') {
				dialog.showModal();
			} else {
				dialog.setAttribute('open', '');
			}
		} else if (!open && dialog.open) {
			if (typeof dialog.close === 'function') {
				dialog.close();
			} else {
				dialog.removeAttribute('open');
			}
		}
	}, [open]);

	const handleDialogClose = () => {
		const dialog = dialogRef.current;
		if (dialog) {
			dialog.returnValue = '';
		}
		if (open) {
			onClose();
		}
	};

	return (
		<dialog
			ref={dialogRef}
			className="taxonomy-dialog"
			aria-labelledby={titleId}
			onClose={handleDialogClose}
		>
			{category && (
				<div className="taxonomy-dialog__surface">
					<header className="taxonomy-dialog__header">
						<div className="category-detail__heading">
							<h1
								id={titleId}
								className="taxonomy-dialog__title"
							>
								{category.name}
							</h1>
							<span className="category-detail__slug font-mono">
								/{category.slug}
							</span>
						</div>
						<button
							type="button"
							className="taxonomy-dialog__close"
							onClick={onClose}
							aria-label="Close dialog"
						>
							<X size={18} aria-hidden="true" />
						</button>
					</header>

					<div className="taxonomy-dialog__body">
						{category.image && (
							<div className="category-detail__banner">
								{/* eslint-disable-next-line @next/next/no-img-element */}
								<img
									src={category.image}
									alt={category.name}
									className="category-detail__banner-img"
								/>
							</div>
						)}

						<div className="category-detail__badges">
							<StatusBadge
								label={
									category.isActive ? 'Active' : 'Inactive'
								}
								tone={category.isActive ? 'success' : 'neutral'}
							/>
							<span className="category-detail__chip font-mono">
								<FolderTree size={13} aria-hidden="true" />
								{subcategories.length} subcategories
							</span>
							<span className="category-detail__chip font-mono">
								<Package size={13} aria-hidden="true" />
								{productCount} products
							</span>
						</div>

						<p className="category-detail__desc">
							{category.description ||
								'No description provided for this category.'}
						</p>

						<dl className="category-detail__meta">
							<div>
								<dt>Created</dt>
								<dd>{formatShortDate(category.createdAt)}</dd>
							</div>
							<div>
								<dt>Last Updated</dt>
								<dd>{formatShortDate(category.updatedAt)}</dd>
							</div>
						</dl>

						<div className="category-detail__subs">
							<p className="category-detail__subs-title">
								Assigned Subcategories ({subcategories.length})
							</p>
							{subcategories.length === 0 ? (
								<p className="category-detail__empty">
									No subcategories assigned yet.
								</p>
							) : (
								<ul className="category-detail__subs-list">
									{subcategories.map((sub) => (
										<li
											key={sub.id}
											className="category-detail__sub-item"
										>
											<span>{sub.name}</span>
											<span className="font-mono text-muted">
												/{sub.slug}
											</span>
										</li>
									))}
								</ul>
							)}
						</div>
					</div>

					<footer className="taxonomy-dialog__footer">
						<Button
							type="button"
							variant="secondary"
							onClick={() => {
								onClose();
								onAddSubcategory(category.id);
							}}
						>
							<Plus size={15} aria-hidden="true" />
							<span>Add Subcategory</span>
						</Button>
						<Button
							type="button"
							variant="primary"
							onClick={() => {
								onClose();
								onEdit(category);
							}}
						>
							<Pencil size={15} aria-hidden="true" />
							<span>Edit Category</span>
						</Button>
					</footer>
				</div>
			)}
		</dialog>
	);
}
