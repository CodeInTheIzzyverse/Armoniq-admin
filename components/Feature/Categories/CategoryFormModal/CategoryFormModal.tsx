'use client';

import { useEffect, useId, useRef, useState, type ChangeEvent } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { AlertCircle, Save, UploadCloud, X } from 'lucide-react';
import {
	hasDuplicateName,
	toSlugPreview,
} from '@/lib/category-validation';
import {
	categoryFormSchema,
	type CategoryFormValues,
} from '@/lib/validations/category.schema';
import { ApiClientError } from '@/services/api/api-error';
import { mediaService } from '@/services/api/media.service';
import { Button } from '@/components/UI/Button/Button';
import { LoadingSpinner } from '@/components/UI/LoadingSpinner/LoadingSpinner';
import { SwitchControl } from '@/components/UI/SwitchControl/SwitchControl';
import type { CreateCategoryPayload } from '@/types/category.types';
import type { CategoryRecord } from '@/types/dashboard.types';
import './CategoryFormModal.scss';

export interface CategoryFormModalProps {
	open: boolean;
	mode: 'create' | 'edit';
	initialCategory?: CategoryRecord | null;
	existingCategories: readonly CategoryRecord[];
	loading?: boolean;
	onSubmit: (payload: CreateCategoryPayload) => Promise<void>;
	onClose: () => void;
}

export function CategoryFormModal({
	open,
	mode,
	initialCategory,
	existingCategories,
	loading = false,
	onSubmit,
	onClose,
}: CategoryFormModalProps) {
	const dialogRef = useRef<HTMLDialogElement>(null);
	const fileInputRef = useRef<HTMLInputElement>(null);
	const titleId = useId();
	const [isUploading, setIsUploading] = useState(false);
	const [uploadError, setUploadError] = useState<string | null>(null);

	const {
		register,
		control,
		handleSubmit,
		reset,
		setValue,
		setError,
		formState: { errors },
	} = useForm<CategoryFormValues>({
		resolver: zodResolver(categoryFormSchema),
		mode: 'onTouched',
		defaultValues: {
			name: '',
			description: '',
			image: '',
			isActive: true,
		},
	});

	const watchedName = useWatch({ control, name: 'name' }) ?? '';
	const watchedImage = useWatch({ control, name: 'image' }) ?? '';
	const slugPreview = toSlugPreview(watchedName);

	useEffect(() => {
		if (!open) {
			return;
		}
		reset({
			name: initialCategory?.name ?? '',
			description: initialCategory?.description ?? '',
			image: initialCategory?.image ?? '',
			isActive: initialCategory?.isActive ?? true,
		});
	}, [open, initialCategory, reset]);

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
		setUploadError(null);
		if (open) {
			onClose();
		}
	};

	const handleImageFile = async (event: ChangeEvent<HTMLInputElement>) => {
		const file = event.target.files?.[0];
		event.target.value = '';
		if (!file) {
			return;
		}
		setUploadError(null);
		setIsUploading(true);
		try {
			const uploaded = await mediaService.uploadImage(file, {
				folder: 'general',
			});
			setValue('image', uploaded.url, { shouldValidate: true });
		} catch (err) {
			setUploadError(
				err instanceof ApiClientError
					? err.message
					: 'Image upload failed. You can also paste an image URL directly.',
			);
		} finally {
			setIsUploading(false);
		}
	};

	const handleFormSubmit = async (values: CategoryFormValues) => {
		if (
			hasDuplicateName(
				values.name,
				existingCategories,
				mode === 'edit' ? initialCategory?.id : undefined,
			)
		) {
			setError('name', {
				type: 'manual',
				message: `A category with slug "${toSlugPreview(values.name)}" already exists.`,
			});
			return;
		}

		await onSubmit({
			name: values.name,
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
				if (loading || isUploading) {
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
							? 'Create Category'
							: `Edit Category: ${initialCategory?.name ?? ''}`}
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
							htmlFor="category-name"
							className="form-field__label"
						>
							Category Name *
						</label>
						<input
							id="category-name"
							type="text"
							required
							autoFocus
							placeholder="e.g. Electric Guitars"
							className="form-field__control"
							aria-invalid={errors.name ? 'true' : 'false'}
							aria-describedby={
								errors.name ? 'category-name-error' : undefined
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
								id="category-name-error"
								className="form-field__error"
							>
								<AlertCircle size={14} aria-hidden="true" />
								<span>{errors.name.message}</span>
							</p>
						)}
					</div>

					<div className="form-field">
						<label
							htmlFor="category-description"
							className="form-field__label"
						>
							Description
						</label>
						<textarea
							id="category-description"
							rows={3}
							placeholder="Summarize the instruments grouped under this category..."
							className="form-field__control form-field__textarea"
							aria-invalid={errors.description ? 'true' : 'false'}
							aria-describedby={
								errors.description
									? 'category-desc-error'
									: undefined
							}
							{...register('description')}
						/>
						{errors.description && (
							<p
								id="category-desc-error"
								className="form-field__error"
							>
								<AlertCircle size={14} aria-hidden="true" />
								<span>{errors.description.message}</span>
							</p>
						)}
					</div>

					<div className="form-field">
						<label
							htmlFor="category-image"
							className="form-field__label"
						>
							Cover Image URL (Optional)
						</label>
						<div className="taxonomy-dialog__image-row">
							<input
								id="category-image"
								type="url"
								placeholder="https://res.cloudinary.com/.../category.webp"
								className="form-field__control"
								aria-invalid={errors.image ? 'true' : 'false'}
								aria-describedby={
									errors.image
										? 'category-image-error'
										: undefined
								}
								{...register('image')}
							/>
							<input
								ref={fileInputRef}
								type="file"
								accept="image/jpeg,image/png,image/webp,image/avif"
								className="visually-hidden"
								aria-label="Upload category image"
								onChange={(event) => void handleImageFile(event)}
							/>
							<Button
								type="button"
								variant="secondary"
								size="sm"
								disabled={isUploading || loading}
								onClick={() => fileInputRef.current?.click()}
							>
								{isUploading ? (
									<LoadingSpinner
										size="sm"
										label="Uploading image"
									/>
								) : (
									<UploadCloud size={15} aria-hidden="true" />
								)}
								<span>Upload</span>
							</Button>
						</div>
						{errors.image && (
							<p
								id="category-image-error"
								className="form-field__error"
							>
								<AlertCircle size={14} aria-hidden="true" />
								<span>{errors.image.message}</span>
							</p>
						)}
						{uploadError && (
							<p className="form-field__error" role="alert">
								<AlertCircle size={14} aria-hidden="true" />
								<span>{uploadError}</span>
							</p>
						)}
						{watchedImage && !errors.image && (
							<div className="taxonomy-dialog__preview">
								{/* eslint-disable-next-line @next/next/no-img-element */}
								<img
									src={watchedImage}
									alt="Category preview"
									className="taxonomy-dialog__preview-img"
								/>
							</div>
						)}
					</div>

					<Controller
						control={control}
						name="isActive"
						render={({ field }) => (
							<SwitchControl
								label="Active Category"
								description="Display this category in storefront navigation and product forms."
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
					<Button
						type="submit"
						variant="primary"
						loading={loading}
						disabled={isUploading}
					>
						<Save size={15} aria-hidden="true" />
						<span>
							{mode === 'create'
								? 'Create Category'
								: 'Save Category'}
						</span>
					</Button>
				</footer>
			</form>
		</dialog>
	);
}
