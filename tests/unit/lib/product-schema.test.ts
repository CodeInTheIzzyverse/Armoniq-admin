import { describe, expect, it } from 'vitest';
import {
	productFormSchema,
	specsRecordToRows,
	specsRowsToRecord,
} from '@/lib/validations/product.schema';

describe('productFormSchema and specification helpers', () => {
	it('parses valid product input and coerces numeric strings', () => {
		const parsed = productFormSchema.safeParse({
			name: '  Fender Telecaster  ',
			description: 'Classic electric guitar',
			price: '1299.5',
			stock: '12',
			categoryId: '60d0fe4f5311236168a109ca',
			subcategoryId: '',
			isFeatured: true,
			isActive: true,
			specifications: [{ key: 'Brand', value: 'Fender' }],
			images: [
				{
					url: 'https://res.cloudinary.com/armoniq/image/upload/v1/tele.webp',
					publicId: 'armoniq/products/tele',
					order: 0,
				},
			],
		});

		expect(parsed.success).toBe(true);
		if (parsed.success) {
			expect(parsed.data.name).toBe('Fender Telecaster');
			expect(parsed.data.price).toBe(1299.5);
			expect(parsed.data.stock).toBe(12);
		}
	});

	it('rejects invalid name, negative price/stock, fractional stock, or missing category', () => {
		const invalid = productFormSchema.safeParse({
			name: 'A',
			price: -10,
			stock: 2.5,
			categoryId: '',
			isFeatured: false,
			isActive: true,
			specifications: [],
			images: [],
		});

		expect(invalid.success).toBe(false);
	});

	it('converts specification records to rows and back cleanly', () => {
		expect(specsRecordToRows(undefined)).toEqual([]);
		expect(
			specsRecordToRows({ brand: 'Gibson', frets: 22, empty: null }),
		).toEqual([
			{ key: 'brand', value: 'Gibson' },
			{ key: 'frets', value: '22' },
		]);

		expect(specsRowsToRecord([{ key: ' ', value: 'val' }])).toBeUndefined();
		expect(
			specsRowsToRecord([
				{ key: ' Brand ', value: ' Roland ' },
				{ key: 'Keys', value: '88' },
			]),
		).toEqual({ Brand: 'Roland', Keys: '88' });
	});
});
