'use client';

import { useEffect, useId, useRef, useState, type ChangeEvent } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { AlertCircle, Save, UploadCloud, X } from 'lucide-react';
import {
	slideFormSchema,
	type SlideFormInput,
	type SlideFormValues,
} from '@/lib/validations/marketing.schema';
import { ApiClientError } from '@/services/api/api-error';
import { mediaService } from '@/services/api/media.service';
import { Button } from '@/components/UI/Button/Button';
import { LoadingSpinner } from '@/components/UI/LoadingSpinner/LoadingSpinner';
import { SwitchControl } from '@/components/UI/SwitchControl/SwitchControl';
import type { CreateSlidePayload, SlideRecord } from '@/types/marketing.types';
import '@/components/Feature/Categories/CategoryFormModal/CategoryFormModal.scss';

export interface SlideFormModalProps {
	open: boolean;
	mode: 'create' | 'edit';
	initialSlide?: SlideRecord | null;
	defaultOrder: number;
	loading?: boolean;
	onSubmit: (payload: CreateSlidePayload) => Promise<void>;
	onClose: () => void;
}

export function SlideFormModal({
	open,
	mode,
	initialSlide,
	defaultOrder,
	loading = false,
	onSubmit,
	onClose,
}: SlideFormModalProps) {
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
	} = useForm<SlideFormInput, unknown, SlideFormValues>({
		resolver: zodResolver(slideFormSchema),
		mode: 'onTouched',
		defaultValues: {
			title: '',
			description: '',
			image: '',
			link: '',
			ctaText: '',
			ctaLink: '',
			order: defaultOrder,
			isActive: true,
		},
	});

	const watchedTitle = useWatch({ control, name: 'title' }) ?? '';
	const watchedDescription = useWatch({ control, name: 'description' }) ?? '';
	const watchedImage = useWatch({ control, name: 'image' }) ?? '';
	const watchedCtaText = useWatch({ control, name: 'ctaText' }) ?? '';

	useEffect(() => {
		if (!open) {
			return;
		}
		reset({
			title: initialSlide?.title ?? '',
			description: initialSlide?.description ?? '',
			image: initialSlide?.image ?? '',
			link: initialSlide?.link ?? '',
			ctaText: initialSlide?.ctaText ?? '',
			ctaLink: initialSlide?.ctaLink ?? '',
			order: initialSlide?.order ?? defaultOrder,
			isActive: initialSlide?.isActive ?? true,
		});
	}, [open, initialSlide, defaultOrder, reset]);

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
				folder: 'slides',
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

	const handleFormSubmit = async (values: SlideFormValues) => {
		await onSubmit({
			title: values.title,
			description: values.description || undefined,
			image: values.image,
			link: values.link || undefined,
			ctaText: values.ctaText || undefined,
			ctaLink: values.ctaLink || undefined,
			order: values.order,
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
							? 'Create Homepage Slide'
							: `Edit Slide: ${initialSlide?.title ?? ''}`}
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
								alt={watchedTitle || 'Hero slide preview'}
								className="marketing-live-preview__img"
							/>
							<div className="marketing-live-preview__overlay">
								<p className="marketing-live-preview__title">
									{watchedTitle || 'Hero Slide Headline'}
								</p>
								{watchedDescription && (
									<p className="marketing-live-preview__desc">
										{watchedDescription}
									</p>
								)}
								{watchedCtaText && (
									<span className="marketing-live-preview__cta">
										{watchedCtaText}
									</span>
								)}
							</div>
						</div>
					)}

					<div className="form-field">
						<label
							htmlFor="slide-title"
							className="form-field__label"
						>
							Slide Headline *
						</label>
						<input
							id="slide-title"
							type="text"
							required
							autoFocus
							placeholder="e.g. Craft Your Sound With Iconic Guitars"
							className="form-field__control"
							aria-invalid={errors.title ? 'true' : 'false'}
							aria-describedby={
								errors.title ? 'slide-title-error' : undefined
							}
							{...register('title')}
						/>
						{errors.title && (
							<p
								id="slide-title-error"
								className="form-field__error"
							>
								<AlertCircle size={14} aria-hidden="true" />
								<span>{errors.title.message}</span>
							</p>
						)}
					</div>

					<div className="form-field">
						<label
							htmlFor="slide-description"
							className="form-field__label"
						>
							Subtitle / Copy
						</label>
						<textarea
							id="slide-description"
							rows={2}
							placeholder="Supporting hero message shown under the headline..."
							className="form-field__control form-field__textarea"
							{...register('description')}
						/>
					</div>

					<div className="form-field">
						<label
							htmlFor="slide-image"
							className="form-field__label"
						>
							Hero Media Image *
						</label>
						<div className="taxonomy-dialog__image-row">
							<input
								id="slide-image"
								type="url"
								required
								placeholder="https://res.cloudinary.com/.../hero-slide.webp"
								className="form-field__control"
								aria-invalid={errors.image ? 'true' : 'false'}
								aria-describedby={
									errors.image
										? 'slide-image-error'
										: undefined
								}
								{...register('image')}
							/>
							<input
								ref={fileInputRef}
								type="file"
								accept="image/jpeg,image/png,image/webp,image/avif"
								className="visually-hidden"
								aria-label="Upload slide image"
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
										label="Uploading slide image"
									/>
								) : (
									<UploadCloud size={15} aria-hidden="true" />
								)}
								<span>Upload</span>
							</Button>
						</div>
						{errors.image && (
							<p
								id="slide-image-error"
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
								htmlFor="slide-cta-text"
								className="form-field__label"
							>
								CTA Button Label
							</label>
							<input
								id="slide-cta-text"
								type="text"
								placeholder="e.g. Explore Collection"
								className="form-field__control"
								{...register('ctaText')}
							/>
						</div>

						<div className="form-field">
							<label
								htmlFor="slide-cta-link"
								className="form-field__label"
							>
								CTA Button Link
							</label>
							<input
								id="slide-cta-link"
								type="text"
								placeholder="/products?category=guitars"
								className="form-field__control"
								aria-invalid={errors.ctaLink ? 'true' : 'false'}
								aria-describedby={
									errors.ctaLink
										? 'slide-cta-link-error'
										: undefined
								}
								{...register('ctaLink')}
							/>
							{errors.ctaLink && (
								<p
									id="slide-cta-link-error"
									className="form-field__error"
								>
									<AlertCircle size={14} aria-hidden="true" />
									<span>{errors.ctaLink.message}</span>
								</p>
							)}
						</div>
					</div>

					<div className="form-row-two">
						<div className="form-field">
							<label
								htmlFor="slide-link"
								className="form-field__label"
							>
								Fallback Slide Link
							</label>
							<input
								id="slide-link"
								type="text"
								placeholder="/products"
								className="form-field__control"
								aria-invalid={errors.link ? 'true' : 'false'}
								{...register('link')}
							/>
						</div>

						<div className="form-field">
							<label
								htmlFor="slide-order"
								className="form-field__label"
							>
								Display Order *
							</label>
							<input
								id="slide-order"
								type="number"
								min="0"
								step="1"
								className="form-field__control font-mono"
								aria-invalid={errors.order ? 'true' : 'false'}
								{...register('order')}
							/>
						</div>
					</div>

					<Controller
						control={control}
						name="isActive"
						render={({ field }) => (
							<SwitchControl
								label="Active Slide"
								description="Include this slide in the storefront homepage hero carousel."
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
							{mode === 'create' ? 'Create Slide' : 'Save Slide'}
						</span>
					</Button>
				</footer>
			</form>
		</dialog>
	);
}
