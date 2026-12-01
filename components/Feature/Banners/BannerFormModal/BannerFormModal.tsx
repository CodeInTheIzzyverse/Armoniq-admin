'use client';

import { useEffect, useId, useRef, useState, type ChangeEvent } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { AlertCircle, Save, UploadCloud, X } from 'lucide-react';
import {
	fromDateTimeLocalValue,
	toDateTimeLocalValue,
} from '@/lib/reorder';
import {
	bannerFormSchema,
	type BannerFormInput,
	type BannerFormValues,
} from '@/lib/validations/marketing.schema';
import { ApiClientError } from '@/services/api/api-error';
import { mediaService } from '@/services/api/media.service';
import { Button } from '@/components/UI/Button/Button';
import { LoadingSpinner } from '@/components/UI/LoadingSpinner/LoadingSpinner';
import { SwitchControl } from '@/components/UI/SwitchControl/SwitchControl';
import type {
	BannerRecord,
	CreateBannerPayload,
} from '@/types/marketing.types';
import '@/components/Feature/Categories/CategoryFormModal/CategoryFormModal.scss';

export interface BannerFormModalProps {
	open: boolean;
	mode: 'create' | 'edit';
	initialBanner?: BannerRecord | null;
	defaultPosition: number;
	loading?: boolean;
	onSubmit: (payload: CreateBannerPayload) => Promise<void>;
	onClose: () => void;
}

export function BannerFormModal({
	open,
	mode,
	initialBanner,
	defaultPosition,
	loading = false,
	onSubmit,
	onClose,
}: BannerFormModalProps) {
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
		formState: { errors },
	} = useForm<BannerFormInput, unknown, BannerFormValues>({
		resolver: zodResolver(bannerFormSchema),
		mode: 'onTouched',
		defaultValues: {
			title: '',
			description: '',
			image: '',
			link: '',
			position: defaultPosition,
			isActive: true,
			startAt: '',
			endAt: '',
		},
	});

	const watchedTitle = useWatch({ control, name: 'title' }) ?? '';
	const watchedDescription = useWatch({ control, name: 'description' }) ?? '';
	const watchedImage = useWatch({ control, name: 'image' }) ?? '';

	useEffect(() => {
		if (!open) {
			return;
		}
		reset({
			title: initialBanner?.title ?? '',
			description: initialBanner?.description ?? '',
			image: initialBanner?.image ?? '',
			link: initialBanner?.link ?? '',
			position: initialBanner?.position ?? defaultPosition,
			isActive: initialBanner?.isActive ?? true,
			startAt: toDateTimeLocalValue(initialBanner?.startAt),
			endAt: toDateTimeLocalValue(initialBanner?.endAt),
		});
	}, [open, initialBanner, defaultPosition, reset]);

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

	const handleFileUpload = async (event: ChangeEvent<HTMLInputElement>) => {
		const file = event.target.files?.[0];
		event.target.value = '';
		if (!file) {
			return;
		}
		setUploadError(null);
		setIsUploading(true);
		try {
			const uploaded = await mediaService.uploadImage(file, {
				folder: 'banners',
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

	const handleFormSubmit = async (values: BannerFormValues) => {
		await onSubmit({
			title: values.title,
			description: values.description || undefined,
			image: values.image,
			link: values.link || undefined,
			position: values.position,
			isActive: values.isActive,
			startAt: fromDateTimeLocalValue(values.startAt),
			endAt: fromDateTimeLocalValue(values.endAt),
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
							? 'Create Promotional Banner'
							: `Edit Banner: ${initialBanner?.title ?? ''}`}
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
					{watchedImage && !errors.image && (
						<div className="marketing-live-preview">
							{/* eslint-disable-next-line @next/next/no-img-element */}
							<img
								src={watchedImage}
								alt={watchedTitle || 'Banner preview'}
								className="marketing-live-preview__img"
							/>
							<div className="marketing-live-preview__overlay">
								<p className="marketing-live-preview__title">
									{watchedTitle || 'Banner Headline Preview'}
								</p>
								{watchedDescription && (
									<p className="marketing-live-preview__desc">
										{watchedDescription}
									</p>
								)}
							</div>
						</div>
					)}

					<div className="form-field">
						<label
							htmlFor="banner-title"
							className="form-field__label"
						>
							Banner Title *
						</label>
						<input
							id="banner-title"
							type="text"
							required
							autoFocus
							placeholder="e.g. Black Friday Guitar Showcase"
							className="form-field__control"
							aria-invalid={errors.title ? 'true' : 'false'}
							aria-describedby={
								errors.title ? 'banner-title-error' : undefined
							}
							{...register('title')}
						/>
						{errors.title && (
							<p
								id="banner-title-error"
								className="form-field__error"
							>
								<AlertCircle size={14} aria-hidden="true" />
								<span>{errors.title.message}</span>
							</p>
						)}
					</div>

					<div className="form-field">
						<label
							htmlFor="banner-description"
							className="form-field__label"
						>
							Subtitle / Description
						</label>
						<textarea
							id="banner-description"
							rows={2}
							placeholder="Short promotional copy shown alongside the banner..."
							className="form-field__control form-field__textarea"
							aria-invalid={errors.description ? 'true' : 'false'}
							{...register('description')}
						/>
					</div>

					<div className="form-field">
						<label
							htmlFor="banner-image"
							className="form-field__label"
						>
							Banner Image *
						</label>
						<div className="taxonomy-dialog__image-row">
							<input
								id="banner-image"
								type="url"
								required
								placeholder="https://res.cloudinary.com/.../banner.webp"
								className="form-field__control"
								aria-invalid={errors.image ? 'true' : 'false'}
								aria-describedby={
									errors.image
										? 'banner-image-error'
										: undefined
								}
								{...register('image')}
							/>
							<input
								ref={fileInputRef}
								type="file"
								accept="image/jpeg,image/png,image/webp,image/avif"
								className="visually-hidden"
								aria-label="Upload banner image"
								onChange={(event) => void handleFileUpload(event)}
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
										label="Uploading banner image"
									/>
								) : (
									<UploadCloud size={15} aria-hidden="true" />
								)}
								<span>Upload</span>
							</Button>
						</div>
						{errors.image && (
							<p
								id="banner-image-error"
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
					</div>

					<div className="form-row-two">
						<div className="form-field">
							<label
								htmlFor="banner-link"
								className="form-field__label"
							>
								Destination Link
							</label>
							<input
								id="banner-link"
								type="text"
								placeholder="/products?category=guitars"
								className="form-field__control"
								aria-invalid={errors.link ? 'true' : 'false'}
								aria-describedby={
									errors.link ? 'banner-link-error' : undefined
								}
								{...register('link')}
							/>
							{errors.link && (
								<p
									id="banner-link-error"
									className="form-field__error"
								>
									<AlertCircle size={14} aria-hidden="true" />
									<span>{errors.link.message}</span>
								</p>
							)}
						</div>

						<div className="form-field">
							<label
								htmlFor="banner-position"
								className="form-field__label"
							>
								Display Position *
							</label>
							<input
								id="banner-position"
								type="number"
								min="0"
								step="1"
								className="form-field__control font-mono"
								aria-invalid={
									errors.position ? 'true' : 'false'
								}
								{...register('position')}
							/>
						</div>
					</div>

					<div className="form-row-two">
						<div className="form-field">
							<label
								htmlFor="banner-start"
								className="form-field__label"
							>
								Start Date (Optional)
							</label>
							<input
								id="banner-start"
								type="datetime-local"
								className="form-field__control"
								{...register('startAt')}
							/>
						</div>

						<div className="form-field">
							<label
								htmlFor="banner-end"
								className="form-field__label"
							>
								End Date (Optional)
							</label>
							<input
								id="banner-end"
								type="datetime-local"
								className="form-field__control"
								aria-invalid={errors.endAt ? 'true' : 'false'}
								aria-describedby={
									errors.endAt ? 'banner-end-error' : undefined
								}
								{...register('endAt')}
							/>
							{errors.endAt && (
								<p
									id="banner-end-error"
									className="form-field__error"
								>
									<AlertCircle size={14} aria-hidden="true" />
									<span>{errors.endAt.message}</span>
								</p>
							)}
						</div>
					</div>

					<Controller
						control={control}
						name="isActive"
						render={({ field }) => (
							<SwitchControl
								label="Active Banner"
								description="Display this promotional banner on the storefront within its scheduled dates."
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
								? 'Create Banner'
								: 'Save Banner'}
						</span>
					</Button>
				</footer>
			</form>
		</dialog>
	);
}
