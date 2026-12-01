import { z } from 'zod';

export const productImageSchema = z.object({
	url: z.string().trim().url('Image URL must be valid.'),
	publicId: z.string().trim().min(1, 'Image public ID is required.'),
	alt: z.string().trim().max(200).optional(),
	order: z.number().int().min(0),
	width: z.number().int().positive().optional(),
	height: z.number().int().positive().optional(),
	format: z.string().trim().optional(),
	bytes: z.number().int().nonnegative().optional(),
});

export const specificationRowSchema = z.object({
	key: z.string().trim(),
	value: z.string().trim(),
});

export const productFormSchema = z.object({
	name: z
		.string()
		.trim()
		.min(2, 'Product name must be at least 2 characters.')
		.max(200, 'Product name cannot exceed 200 characters.'),
	description: z
		.string()
		.trim()
		.max(5000, 'Description cannot exceed 5,000 characters.')
		.optional()
		.or(z.literal('')),
	price: z.coerce
		.number({ message: 'Enter a valid price.' })
		.min(0, 'Price must be 0 or greater.'),
	stock: z.coerce
		.number({ message: 'Enter a valid stock count.' })
		.int('Stock must be a whole number.')
		.min(0, 'Stock cannot be negative.'),
	categoryId: z.string().trim().min(1, 'Please select a category.'),
	subcategoryId: z.string().trim().optional().or(z.literal('')),
	isFeatured: z.boolean(),
	isActive: z.boolean(),
	specifications: z.array(specificationRowSchema),
	images: z.array(productImageSchema),
});

export type ProductFormInput = z.input<typeof productFormSchema>;
export type ProductFormValues = z.output<typeof productFormSchema>;

export function specsRecordToRows(
	specs?: Record<string, unknown>,
): Array<{ key: string; value: string }> {
	if (!specs) {
		return [];
	}
	return Object.entries(specs)
		.filter(([, value]) => value !== undefined && value !== null)
		.map(([key, value]) => ({
			key,
			value: String(value),
		}));
}

export function specsRowsToRecord(
	rows: ReadonlyArray<{ key: string; value: string }>,
): Record<string, string> | undefined {
	const entries = rows
		.map((row) => [row.key.trim(), row.value.trim()] as const)
		.filter(([key, value]) => key.length > 0 && value.length > 0);

	if (entries.length === 0) {
		return undefined;
	}

	return Object.fromEntries(entries);
}
