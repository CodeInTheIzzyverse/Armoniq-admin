'use client';

import { useState, type ChangeEvent } from 'react';
import { Image as ImageIcon, Trash2, Upload } from 'lucide-react';
import { ApiClientError } from '@/services/api/api-error';
import { mediaService } from '@/services/api/media.service';
import type { BrandLogoSlotKey } from '@/types/settings.types';

export interface BrandLogoSlotProps {
	slotKey: BrandLogoSlotKey;
	label: string;
	hint: string;
	surface: 'light' | 'dark' | 'neutral';
	value: string;
	error?: string;
	disabled?: boolean;
	onChangeUrl: (nextUrl: string) => void;
}

export function BrandLogoSlot({
	slotKey,
	label,
	hint,
	surface,
	value,
	error,
	disabled = false,
	onChangeUrl,
}: BrandLogoSlotProps) {
	const [isUploading, setIsUploading] = useState(false);
	const [uploadedPublicId, setUploadedPublicId] = useState<string | null>(
		null,
	);
	const [uploadError, setUploadError] = useState<string | null>(null);

	const inputId = `settings-logo-${slotKey}`;
	const errorId = `${inputId}-error`;
	const displayError = uploadError ?? error;

	const handleUpload = async (event: ChangeEvent<HTMLInputElement>) => {
		const file = event.target.files?.[0];
		event.target.value = '';
		if (!file) {
			return;
		}
		setUploadError(null);
		setIsUploading(true);
		const prevPublicId = uploadedPublicId;
		try {
			const uploaded = await mediaService.uploadImage(file, {
				folder: 'branding',
			});
			onChangeUrl(uploaded.url);
			setUploadedPublicId(uploaded.publicId ?? null);
			if (prevPublicId && prevPublicId !== uploaded.publicId) {
				void mediaService.deleteAsset(prevPublicId).catch(() => {
					// Ignore remote cleanup failures on replaced brand assets
				});
			}
		} catch (err) {
			setUploadError(
				err instanceof ApiClientError
					? err.message
					: `Could not upload ${label.toLowerCase()}. You can also paste an image URL.`,
			);
		} finally {
			setIsUploading(false);
		}
	};

	const handleRemove = async () => {
		setUploadError(null);
		if (uploadedPublicId) {
			try {
				await mediaService.deleteAsset(uploadedPublicId);
			} catch {
				// Ignore cleanup errors when removing asset
			}
		}
		setUploadedPublicId(null);
		onChangeUrl('');
	};

	let uploadActionLabel = 'Upload Asset';
	if (isUploading) {
		uploadActionLabel = 'Uploading...';
	} else if (value) {
		uploadActionLabel = 'Replace Asset';
	}

	return (
		<div className="brand-slot">
			<div className="brand-slot__top">
				<div>
					<label htmlFor={inputId} className="brand-slot__label">
						{label}
					</label>
					<p className="brand-slot__hint">{hint}</p>
				</div>
			</div>

			<div
				className={`brand-slot__preview brand-slot__preview--${surface}`}
			>
				{value ? (
					/* eslint-disable-next-line @next/next/no-img-element */
					<img
						src={value}
						alt={`${label} preview`}
						className={
							slotKey === 'isotipo' || slotKey === 'favicon'
								? 'brand-slot__img brand-slot__img--square'
								: 'brand-slot__img'
						}
					/>
				) : (
					<span className="brand-slot__placeholder">
						<ImageIcon size={20} aria-hidden="true" />
						<span>No asset uploaded</span>
					</span>
				)}
			</div>

			<div className="brand-slot__actions">
				<label
					className={`brand-slot__upload ${disabled || isUploading ? 'brand-slot__upload--disabled' : ''}`}
				>
					<Upload size={14} aria-hidden="true" />
					<span>{uploadActionLabel}</span>
					<input
						type="file"
						accept="image/*"
						aria-label={`Upload ${label}`}
						disabled={disabled || isUploading}
						onChange={(event) => void handleUpload(event)}
					/>
				</label>

				{value && !disabled && (
					<button
						type="button"
						className="brand-slot__remove"
						aria-label={`Remove ${label}`}
						onClick={() => void handleRemove()}
					>
						<Trash2 size={14} aria-hidden="true" />
						<span>Remove</span>
					</button>
				)}
			</div>

			<input
				id={inputId}
				type="url"
				className="settings-form__input"
				placeholder="https://res.cloudinary.com/..."
				value={value}
				disabled={disabled}
				aria-invalid={displayError ? 'true' : 'false'}
				aria-describedby={displayError ? errorId : undefined}
				onChange={(event) => {
					setUploadError(null);
					onChangeUrl(event.target.value);
				}}
			/>

			{displayError && (
				<span id={errorId} className="settings-form__error">
					{displayError}
				</span>
			)}
		</div>
	);
}
