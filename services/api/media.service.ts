import { API_ENDPOINTS } from '@/constants/routes';
import type {
	DeleteMediaResponse,
	MediaFolder,
	ProductImageItem,
	UploadSignatureRequest,
	UploadSignatureResponse,
} from '@/types/product.types';
import { ApiClientError } from './api-error';
import { httpClient } from './http-client';

interface CloudinaryUploadResponse {
	secure_url?: string;
	url?: string;
	public_id: string;
	width?: number;
	height?: number;
	format?: string;
	bytes?: number;
	error?: { message?: string };
}

const DEFAULT_SIGNATURE_PAYLOAD: UploadSignatureRequest = {
	folder: 'products',
};

export const mediaService = {
	async generateSignature(
		payload: UploadSignatureRequest = DEFAULT_SIGNATURE_PAYLOAD,
	): Promise<UploadSignatureResponse> {
		const { data } = await httpClient.post<UploadSignatureResponse>(
			API_ENDPOINTS.MEDIA.SIGNATURE,
			payload,
		);
		return data;
	},

	async uploadImage(
		file: File,
		options?: {
			folder?: MediaFolder;
			alt?: string;
			order?: number;
		},
	): Promise<ProductImageItem> {
		const signature = await mediaService.generateSignature({
			folder: options?.folder ?? 'products',
		});

		const formData = new FormData();
		formData.append('file', file);
		formData.append('api_key', signature.apiKey);
		formData.append('timestamp', String(signature.timestamp));
		formData.append('signature', signature.signature);
		formData.append('folder', signature.folder);

		if (signature.publicId) {
			formData.append('public_id', signature.publicId);
		}
		if (signature.transformation) {
			formData.append('transformation', signature.transformation);
		}
		if (signature.tags) {
			formData.append('tags', signature.tags);
		}

		const response = await fetch(signature.uploadUrl, {
			method: 'POST',
			body: formData,
		});

		const body = (await response.json()) as CloudinaryUploadResponse;

		if (!response.ok || !body.public_id) {
			throw new ApiClientError({
				message:
					body.error?.message ??
					'Image upload failed. Please verify Cloudinary configuration and try again.',
				statusCode: response.status || 500,
			});
		}

		const lastDot = file.name.lastIndexOf('.');
		const baseName = lastDot > 0 ? file.name.slice(0, lastDot) : file.name;
		const fallbackAlt = baseName.replace(/[-_]+/g, ' ');

		return {
			url: body.secure_url ?? body.url ?? '',
			publicId: body.public_id,
			alt: options?.alt ?? fallbackAlt,
			order: options?.order ?? 0,
			width: body.width,
			height: body.height,
			format: body.format,
			bytes: body.bytes,
		};
	},

	async deleteAsset(publicId: string): Promise<DeleteMediaResponse> {
		const { data } = await httpClient.delete<DeleteMediaResponse>(
			API_ENDPOINTS.MEDIA.BASE,
			{
				params: { publicId },
			},
		);
		return data;
	},
};
