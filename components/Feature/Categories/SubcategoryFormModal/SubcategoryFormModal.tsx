'use client';

import { useEffect, useId, useRef } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { AlertCircle, Save, X } from 'lucide-react';
import {
	hasDuplicateName,
	toSlugPreview,
} from '@/lib/category-validation';
import {
	subcategoryFormSchema,
	type SubcategoryFormValues,
} from '@/lib/validations/category.schema';
import { Button } from '@/components/UI/Button/Button';
import { SwitchControl } from '@/components/UI/SwitchControl/SwitchControl';
import type { CreateSubcategoryPayload } from '@/types/category.types';
import type { CategoryRecord } from '@/types/dashboard.types';
import type { SubcategoryRecord } from '@/types/product.types';
import '@/components/Feature/Categories/CategoryFormModal/CategoryFormModal.scss';

export interface SubcategoryFormModalProps {
	open: boolean;
	mode: 'create' | 'edit';
	initialSubcategory?: SubcategoryRecord | null;
	defaultCategoryId?: string;
	categories: readonly CategoryRecord[];
	existingSubcategories: readonly SubcategoryRecord[];
	loading?: boolean;
	onSubmit: (payload: CreateSubcategoryPayload) => Promise<void>;
	onClose: () => void;
}

export function SubcategoryFormModal({
	open,
	mode,
	initialSubcategory,
	defaultCategoryId,
	categories,
	existingSubcategories,
	loading = false,
	onSubmit,
	onClose,
}: SubcategoryFormModalProps) {
	const dialogRef = useRef<HTMLDialogElement>(null);
	const titleId = useId();

	const {
		register,
		control,
		handleSubmit,
		reset,
		setError,
		formState: { errors },
	} = useForm<SubcategoryFormValues>({
		resolver: zodResolver(subcategoryFormSchema),
		mode: 'onTouched',
		defaultValues: {
			name: '',
			categoryId: '',
			description: '',
			image: '',
			isActive: true,
		},
	});

	const watchedName = useWatch({ control, name: 'name' }) ?? '';
	const slugPreview = toSlugPreview(watchedName);

	useEffect(() => {
		if (!open) {
			return;
		}
		reset({
			name: initialSubcategory?.name ?? '',
			categoryId:
				initialSubcategory?.categoryId ??
				defaultCategoryId ??
				categories[0]?.id ??
				'',
			description: initialSubcategory?.description ?? '',
			image: initialSubcategory?.image ?? '',
			isActive: initialSubcategory?.isActive ?? true,
		});
	}, [open, initialSubcategory, defaultCategoryId, categories, reset]);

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

	const handleFormSubmit = async (values: SubcategoryFormValues) => {
		if (
			hasDuplicateName(
				values.name,
				existingSubcategories,
				mode === 'edit' ? initialSubcategory?.id : undefined,
			)
		) {
			setError('name', {
				type: 'manual',
				message: `A subcategory with slug "${toSlugPreview(values.name)}" already exists.`,
			});
			return;
		}

		await onSubmit({
			name: values.name,
			categoryId: values.categoryId,
			description: values.description || undefined,
			image: values.image || undefined,
			isActive: values.isActive,
		});
	};

	return (
		<dialog
			ref={dialogRef}
			className="taxonomy-dialog"
			aria-labelledby={titleId}
			onClose={handleDialogClose}
			onCancel={(event) => {
				if (loading) {
					event.preventDefault();
				}
			}}
		>
			<form
				className="taxonomy-dialog__surface"
				onSubmit={(event) => void handleSubmit(handleFormSubmit)(event)}
				noValidate
			>
				<header className="taxonomy-dialog__header">
					<h1 id={titleId} className="taxonomy-dialog__title">
						{mode === 'create'
							? 'Create Subcategory'
							: `Edit Subcategory: ${initialSubcategory?.name ?? ''}`}
					</h1>
					<button
						type="button"
						className="taxonomy-dialog__close"
						onClick={onClose}
						disabled={loading}
						aria-label="Close dialog"
					>
						<X size={18} aria-hidden="true" />
					</button>
				</header>

				<div className="taxonomy-dialog__body">
					<div className="form-field">
						<label
							htmlFor="subcategory-parent"
							className="form-field__label"
						>
							Parent Category *
						</label>
						<select
							id="subcategory-parent"
							required
							className="form-field__control"
							aria-invalid={errors.categoryId ? 'true' : 'false'}
							aria-describedby={
								errors.categoryId
									? 'subcategory-parent-error'
									: undefined
							}
							{...register('categoryId')}
						>
							<option value="">Select parent category</option>
							{categories.map((category) => (
								<option key={category.id} value={category.id}>
									{category.name}
									{!category.isActive ? ' (Inactive)' : ''}
								</option>
							))}
						</select>
						{errors.categoryId && (
							<p
								id="subcategory-parent-error"
								className="form-field__error"
							>
								<AlertCircle size={14} aria-hidden="true" />
								<span>{errors.categoryId.message}</span>
							</p>
						)}
					</div>

					<div className="form-field">
						<label
							htmlFor="subcategory-name"
							className="form-field__label"
						>
							Subcategory Name *
						</label>
						<input
							id="subcategory-name"
							type="text"
							required
							autoFocus
							placeholder="e.g. Solid Body Guitars"
							className="form-field__control"
							aria-invalid={errors.name ? 'true' : 'false'}
							aria-describedby={
								errors.name
									? 'subcategory-name-error'
									: undefined
							}
							{...register('name')}
						/>
						{slugPreview && !errors.name && (
							<p className="taxonomy-dialog__slug font-mono">
								Slug: /{slugPreview}
							</p>
						)}
						{errors.name && (
							<p
								id="subcategory-name-error"
								className="form-field__error"
							>
								<AlertCircle size={14} aria-hidden="true" />
								<span>{errors.name.message}</span>
							</p>
						)}
					</div>

					<div className="form-field">
						<label
							htmlFor="subcategory-description"
							className="form-field__label"
						>
							Description
						</label>
						<textarea
							id="subcategory-description"
							rows={3}
							placeholder="Describe this subcategory..."
							className="form-field__control form-field__textarea"
							aria-invalid={errors.description ? 'true' : 'false'}
							{...register('description')}
						/>
					</div>

					<div className="form-field">
						<label
							htmlFor="subcategory-image"
							className="form-field__label"
						>
							Image URL (Optional)
						</label>
						<input
							id="subcategory-image"
							type="url"
							placeholder="https://res.cloudinary.com/.../subcategory.webp"
							className="form-field__control"
							aria-invalid={errors.image ? 'true' : 'false'}
							aria-describedby={
								errors.image
									? 'subcategory-image-error'
									: undefined
							}
							{...register('image')}
						/>
						{errors.image && (
							<p
								id="subcategory-image-error"
								className="form-field__error"
							>
								<AlertCircle size={14} aria-hidden="true" />
								<span>{errors.image.message}</span>
							</p>
						)}
					</div>

					<Controller
						control={control}
						name="isActive"
						render={({ field }) => (
							<SwitchControl
								label="Active Subcategory"
								description="Available for assignment in product creation and filtering."
								checked={field.value}
								onChange={field.onChange}
								disabled={loading}
							/>
						)}
					/>
				</div>

				<footer className="taxonomy-dialog__footer">
					<Button
						type="button"
						variant="secondary"
						onClick={onClose}
						disabled={loading}
					>
						Cancel
					</Button>
					<Button type="submit" variant="primary" loading={loading}>
						<Save size={15} aria-hidden="true" />
						<span>
							{mode === 'create'
								? 'Create Subcategory'
								: 'Save Subcategory'}
						</span>
					</Button>
				</footer>
			</form>
		</dialog>
	);
}
