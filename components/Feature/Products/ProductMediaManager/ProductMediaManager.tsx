'use client';

import { useCallback, useRef, useState, type ChangeEvent } from 'react';
import { useDropzone } from 'react-dropzone';
import {
	ArrowDown,
	ArrowUp,
	ImagePlus,
	Link2,
	RefreshCw,
	Star,
	Trash2,
	UploadCloud,
} from 'lucide-react';
import { mediaService } from '@/services/api/media.service';
import { ApiClientError } from '@/services/api/api-error';
import { useUiStore } from '@/store/ui.store';
import { Button } from '@/components/UI/Button/Button';
import { LoadingSpinner } from '@/components/UI/LoadingSpinner/LoadingSpinner';
import type { ProductImageItem } from '@/types/product.types';
import './ProductMediaManager.scss';

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const ACCEPTED_TYPES = {
	'image/jpeg': ['.jpg', '.jpeg'],
	'image/png': ['.png'],
	'image/webp': ['.webp'],
	'image/avif': ['.avif'],
};

function reindexImages(items: ProductImageItem[]): ProductImageItem[] {
	return items.map((item, index) => ({
		...item,
		order: index,
	}));
}

export interface ProductMediaManagerProps {
	images: ProductImageItem[];
	onChange: (images: ProductImageItem[]) => void;
	disabled?: boolean;
}

export function ProductMediaManager({
	images,
	onChange,
	disabled = false,
}: ProductMediaManagerProps) {
	const [isUploading, setIsUploading] = useState(false);
	const [replacingIndex, setReplacingIndex] = useState<number | null>(null);
	const [showUrlForm, setShowUrlForm] = useState(false);
	const [manualUrl, setManualUrl] = useState('');
	const [manualAlt, setManualAlt] = useState('');
	const [uploadError, setUploadError] = useState<string | null>(null);

	const replaceInputRef = useRef<HTMLInputElement>(null);
	const pendingReplaceIndexRef = useRef<number | null>(null);
	const addToast = useUiStore((state) => state.addToast);

	const handleDrop = useCallback(
		async (acceptedFiles: File[]) => {
			if (acceptedFiles.length === 0 || disabled) {
				return;
			}

			setUploadError(null);
			setIsUploading(true);

			try {
				const uploaded: ProductImageItem[] = [];
				for (const [offset, file] of acceptedFiles.entries()) {
					const asset = await mediaService.uploadImage(file, {
						folder: 'products',
						order: images.length + offset,
					});
					uploaded.push(asset);
				}

				onChange(reindexImages([...images, ...uploaded]));
				addToast({
					title:
						uploaded.length === 1
							? 'Image uploaded'
							: `${uploaded.length} images uploaded`,
					description:
						'Assets are ready to be saved with this product.',
					variant: 'success',
				});
			} catch (err) {
				const message =
					err instanceof ApiClientError
						? err.message
						: 'Could not upload image. Ensure Cloudinary credentials are configured in the API.';
				setUploadError(message);
			} finally {
				setIsUploading(false);
			}
		},
		[disabled, images, onChange, addToast],
	);

	const { getRootProps, getInputProps, isDragActive } = useDropzone({
		onDrop: (files) => void handleDrop(files),
		accept: ACCEPTED_TYPES,
		maxSize: MAX_IMAGE_BYTES,
		disabled: disabled || isUploading,
		onDropRejected: () => {
			setUploadError(
				'Only JPG, PNG, WebP, or AVIF images up to 5 MB are allowed.',
			);
		},
	});

	const handleMove = (index: number, direction: -1 | 1) => {
		const target = index + direction;
		if (target < 0 || target >= images.length) {
			return;
		}
		const next = [...images];
		const [moved] = next.splice(index, 1);
		if (!moved) {
			return;
		}
		next.splice(target, 0, moved);
		onChange(reindexImages(next));
	};

	const handleMakePrimary = (index: number) => {
		if (index <= 0 || index >= images.length) {
			return;
		}
		const next = [...images];
		const [selected] = next.splice(index, 1);
		if (!selected) {
			return;
		}
		next.unshift(selected);
		onChange(reindexImages(next));
	};

	const handleAltChange = (index: number, alt: string) => {
		const next = images.map((item, idx) =>
			idx === index ? { ...item, alt } : item,
		);
		onChange(next);
	};

	const handleTriggerReplace = (index: number) => {
		pendingReplaceIndexRef.current = index;
		replaceInputRef.current?.click();
	};

	const handleReplaceFileChange = async (
		event: ChangeEvent<HTMLInputElement>,
	) => {
		const file = event.target.files?.[0];
		const targetIndex = pendingReplaceIndexRef.current;
		event.target.value = '';

		if (!file || targetIndex === null || !images[targetIndex]) {
			return;
		}

		setUploadError(null);
		setReplacingIndex(targetIndex);

		const previous = images[targetIndex];
		try {
			const uploaded = await mediaService.uploadImage(file, {
				folder: 'products',
				alt: previous.alt,
				order: previous.order,
			});

			const next = images.map((item, idx) =>
				idx === targetIndex ? { ...uploaded, order: idx } : item,
			);
			onChange(reindexImages(next));

			if (
				previous.publicId &&
				!previous.publicId.startsWith('external/')
			) {
				void mediaService.deleteAsset(previous.publicId).catch(() => {
					// Best-effort cleanup of replaced Cloudinary asset
				});
			}

			addToast({
				title: 'Image replaced',
				description: 'The product gallery slot was updated.',
				variant: 'success',
			});
		} catch (err) {
			const message =
				err instanceof ApiClientError
					? err.message
					: 'Could not replace image. Please try again.';
			setUploadError(message);
		} finally {
			setReplacingIndex(null);
			pendingReplaceIndexRef.current = null;
		}
	};

	const handleRemove = async (index: number) => {
		const target = images[index];
		if (!target) {
			return;
		}

		const next = reindexImages(images.filter((_, idx) => idx !== index));
		onChange(next);

		if (target.publicId && !target.publicId.startsWith('external/')) {
			try {
				await mediaService.deleteAsset(target.publicId);
			} catch {
				// Keep UI responsive even if asset was already absent in Cloudinary
			}
		}
	};

	const handleAddManualUrl = () => {
		const trimmed = manualUrl.trim();
		if (!trimmed) {
			setUploadError('Please enter a valid image URL.');
			return;
		}
		try {
			const parsed = new URL(trimmed);
			if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
				setUploadError('Image URL must start with http:// or https://.');
				return;
			}
		} catch {
			setUploadError('Enter a valid image URL.');
			return;
		}

		setUploadError(null);
		const newImage: ProductImageItem = {
			url: trimmed,
			publicId: `external/${Date.now()}-${images.length}`,
			alt: manualAlt.trim() || 'Product image',
			order: images.length,
		};

		onChange(reindexImages([...images, newImage]));
		setManualUrl('');
		setManualAlt('');
		setShowUrlForm(false);
	};

	return (
		<div className="media-manager">
			<input
				ref={replaceInputRef}
				type="file"
				accept="image/jpeg,image/png,image/webp,image/avif"
				className="visually-hidden"
				aria-label="Replace product image file"
				onChange={(event) => void handleReplaceFileChange(event)}
			/>

			<div
				{...getRootProps({
					className: `media-dropzone ${
						isDragActive ? 'media-dropzone--active' : ''
					} ${disabled || isUploading ? 'media-dropzone--disabled' : ''}`,
				})}
			>
				<input
					{...getInputProps()}
					aria-label="Upload product images"
				/>
				{isUploading ? (
					<div className="media-dropzone__state">
						<LoadingSpinner
							size="md"
							label="Uploading product images"
						/>
						<p className="media-dropzone__title">
							Uploading images to Cloudinary...
						</p>
					</div>
				) : (
					<div className="media-dropzone__state">
						<span
							className="media-dropzone__icon"
							aria-hidden="true"
						>
							<UploadCloud size={22} />
						</span>
						<p className="media-dropzone__title">
							{isDragActive
								? 'Drop images to upload'
								: 'Drag & drop product images, or click to browse'}
						</p>
						<p className="media-dropzone__hint">
							JPG, PNG, WebP, or AVIF · Max 5 MB per file · Signed
							direct Cloudinary upload
						</p>
					</div>
				)}
			</div>

			<div className="media-manager__toolbar">
				<span className="media-manager__count font-mono">
					{images.length}{' '}
					{images.length === 1 ? 'IMAGE' : 'IMAGES'}
				</span>
				<button
					type="button"
					className="media-manager__url-toggle"
					onClick={() => setShowUrlForm((prev) => !prev)}
					disabled={disabled}
				>
					<Link2 size={14} aria-hidden="true" />
					<span>
						{showUrlForm ? 'Hide URL input' : 'Add image by URL'}
					</span>
				</button>
			</div>

			{showUrlForm && (
				<div className="media-url-panel">
					<div className="media-url-panel__fields">
						<input
							type="url"
							value={manualUrl}
							onChange={(event) =>
								setManualUrl(event.target.value)
							}
							placeholder="https://res.cloudinary.com/.../guitar.webp"
							aria-label="External image URL"
							className="media-url-panel__input"
						/>
						<input
							type="text"
							value={manualAlt}
							onChange={(event) =>
								setManualAlt(event.target.value)
							}
							placeholder="Alt description (optional)"
							aria-label="External image alt text"
							className="media-url-panel__input"
						/>
					</div>
					<Button
						type="button"
						variant="secondary"
						size="sm"
						onClick={handleAddManualUrl}
					>
						<ImagePlus size={15} aria-hidden="true" />
						<span>Add URL</span>
					</Button>
				</div>
			)}

			{uploadError && (
				<p className="media-manager__error" role="alert">
					{uploadError}
				</p>
			)}

			{images.length > 0 && (
				<ul
					className="media-gallery"
					aria-label="Product gallery images"
				>
					{images.map((image, index) => {
						const isPrimary = index === 0;
						const isReplacing = replacingIndex === index;

						return (
							<li
								key={`${image.publicId}-${index}`}
								className={`media-card ${isPrimary ? 'media-card--primary' : ''}`}
							>
								<div className="media-card__thumb">
									{/* eslint-disable-next-line @next/next/no-img-element */}
									<img
										src={image.url}
										alt={
											image.alt ||
											`Product image ${index + 1}`
										}
										className="media-card__img"
									/>
									<span className="media-card__order font-mono">
										{isPrimary ? 'Cover' : `#${index + 1}`}
									</span>
									{isReplacing && (
										<div className="media-card__overlay">
											<LoadingSpinner
												size="sm"
												label="Replacing image"
											/>
										</div>
									)}
								</div>

								<div className="media-card__body">
									<label className="media-card__alt-label">
										<span className="visually-hidden">
											Alt text for image {index + 1}
										</span>
										<input
											type="text"
											value={image.alt ?? ''}
											onChange={(event) =>
												handleAltChange(
													index,
													event.target.value,
												)
											}
											placeholder="Describe image for accessibility"
											className="media-card__alt-input"
											disabled={disabled || isReplacing}
										/>
									</label>

									<div className="media-card__actions">
										{!isPrimary && (
											<button
												type="button"
												className="media-card__action-btn"
												onClick={() =>
													handleMakePrimary(index)
												}
												disabled={disabled || isReplacing}
												aria-label={`Set image ${index + 1} as cover`}
												title="Set as cover"
											>
												<Star
													size={14}
													aria-hidden="true"
												/>
											</button>
										)}
										<button
											type="button"
											className="media-card__action-btn"
											onClick={() =>
												handleMove(index, -1)
											}
											disabled={
												disabled ||
												isReplacing ||
												index === 0
											}
											aria-label={`Move image ${index + 1} up`}
											title="Move earlier"
										>
											<ArrowUp
												size={14}
												aria-hidden="true"
											/>
										</button>
										<button
											type="button"
											className="media-card__action-btn"
											onClick={() =>
												handleMove(index, 1)
											}
											disabled={
												disabled ||
												isReplacing ||
												index === images.length - 1
											}
											aria-label={`Move image ${index + 1} down`}
											title="Move later"
										>
											<ArrowDown
												size={14}
												aria-hidden="true"
											/>
										</button>
										<button
											type="button"
											className="media-card__action-btn"
											onClick={() =>
												handleTriggerReplace(index)
											}
											disabled={disabled || isReplacing}
											aria-label={`Replace image ${index + 1}`}
											title="Replace image"
										>
											<RefreshCw
												size={14}
												aria-hidden="true"
											/>
										</button>
										<button
											type="button"
											className="media-card__action-btn media-card__action-btn--danger"
											onClick={() =>
												void handleRemove(index)
											}
											disabled={disabled || isReplacing}
											aria-label={`Delete image ${index + 1}`}
											title="Delete image"
										>
											<Trash2
												size={14}
												aria-hidden="true"
											/>
										</button>
									</div>
								</div>
							</li>
						);
					})}
				</ul>
			)}
		</div>
	);
}
