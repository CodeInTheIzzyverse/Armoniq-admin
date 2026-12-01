import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ProductMediaManager } from '@/components/Feature/Products/ProductMediaManager/ProductMediaManager';
import { mediaService } from '@/services/api/media.service';
import type { ProductImageItem } from '@/types/product.types';

const INITIAL_IMAGES: ProductImageItem[] = [
	{
		url: 'https://res.cloudinary.com/armoniq/image/upload/v1/front.webp',
		publicId: 'armoniq/products/front',
		alt: 'Front view',
		order: 0,
	},
	{
		url: 'https://res.cloudinary.com/armoniq/image/upload/v1/back.webp',
		publicId: 'armoniq/products/back',
		alt: 'Back view',
		order: 1,
	},
];

describe('ProductMediaManager', () => {
	beforeEach(() => {
		vi.restoreAllMocks();
	});

	it('reorders images, sets primary cover, edits alt text, and deletes with Cloudinary cleanup', async () => {
		const user = userEvent.setup();
		const onChange = vi.fn();
		const deleteSpy = vi
			.spyOn(mediaService, 'deleteAsset')
			.mockResolvedValue({ result: 'ok', publicId: 'armoniq/products/front' });

		render(
			<ProductMediaManager
				images={INITIAL_IMAGES}
				onChange={onChange}
			/>,
		);

		// Move second image to cover
		await user.click(
			screen.getByRole('button', { name: /Set image 2 as cover/i }),
		);
		expect(onChange).toHaveBeenLastCalledWith([
			expect.objectContaining({
				publicId: 'armoniq/products/back',
				order: 0,
			}),
			expect.objectContaining({
				publicId: 'armoniq/products/front',
				order: 1,
			}),
		]);

		// Move first image down
		await user.click(
			screen.getByRole('button', { name: /Move image 1 down/i }),
		);
		expect(onChange).toHaveBeenLastCalledWith([
			expect.objectContaining({
				publicId: 'armoniq/products/back',
				order: 0,
			}),
			expect.objectContaining({
				publicId: 'armoniq/products/front',
				order: 1,
			}),
		]);

		// Edit alt text
		const altInput = screen.getByLabelText(/Alt text for image 1/i);
		await user.type(altInput, '!');
		expect(onChange).toHaveBeenLastCalledWith([
			expect.objectContaining({ alt: 'Front view!' }),
			INITIAL_IMAGES[1],
		]);

		// Delete first image
		await user.click(
			screen.getByRole('button', { name: /Delete image 1/i }),
		);
		expect(deleteSpy).toHaveBeenCalledWith('armoniq/products/front');
		expect(onChange).toHaveBeenLastCalledWith([
			expect.objectContaining({
				publicId: 'armoniq/products/back',
				order: 0,
			}),
		]);
	});

	it('supports adding image by URL with validation and replacing an existing slot', async () => {
		const user = userEvent.setup();
		const onChange = vi.fn();

		vi.spyOn(mediaService, 'uploadImage').mockResolvedValue({
			url: 'https://res.cloudinary.com/armoniq/image/upload/v1/replaced.webp',
			publicId: 'armoniq/products/replaced',
			alt: 'Front view',
			order: 0,
		});
		const deleteSpy = vi
			.spyOn(mediaService, 'deleteAsset')
			.mockResolvedValue({ result: 'ok', publicId: 'armoniq/products/front' });

		render(
			<ProductMediaManager
				images={INITIAL_IMAGES}
				onChange={onChange}
			/>,
		);

		// Toggle URL form and validate invalid URL
		await user.click(
			screen.getByRole('button', { name: /Add image by URL/i }),
		);
		await user.type(
			screen.getByLabelText(/External image URL/i),
			'not-a-url',
		);
		await user.click(screen.getByRole('button', { name: /Add URL/i }));
		expect(screen.getByRole('alert')).toHaveTextContent(/valid image URL/i);

		// Add valid URL
		const urlInput = screen.getByLabelText(/External image URL/i);
		await user.clear(urlInput);
		await user.type(urlInput, 'https://example.com/studio-guitar.webp');
		await user.click(screen.getByRole('button', { name: /Add URL/i }));

		expect(onChange).toHaveBeenLastCalledWith(
			expect.arrayContaining([
				expect.objectContaining({
					url: 'https://example.com/studio-guitar.webp',
					order: 2,
				}),
			]),
		);

		// Replace image 1 via hidden file input
		await user.click(
			screen.getByRole('button', { name: /Replace image 1/i }),
		);
		const replaceInput = screen.getByLabelText(
			/Replace product image file/i,
		);
		const newFile = new File(['new-bytes'], 'replaced.webp', {
			type: 'image/webp',
		});
		fireEvent.change(replaceInput, { target: { files: [newFile] } });

		await waitFor(() => {
			expect(onChange).toHaveBeenLastCalledWith([
				expect.objectContaining({
					publicId: 'armoniq/products/replaced',
					order: 0,
				}),
				expect.objectContaining({
					publicId: 'armoniq/products/back',
					order: 1,
				}),
			]);
			expect(deleteSpy).toHaveBeenCalledWith('armoniq/products/front');
		});
	});
});
