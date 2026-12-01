import { z } from 'zod';

const optionalImageUrl = z
	.string()
	.trim()
	.refine(
		(val) => {
			if (!val) {
				return true;
			}
			try {
				const parsed = new URL(val);
				return (
					parsed.protocol === 'https:' || parsed.protocol === 'http:'
				);
			} catch {
				return false;
			}
		},
		{ message: 'Enter a valid image URL starting with http:// or https://.' },
	)
	.optional()
	.or(z.literal(''));

export const categoryFormSchema = z.object({
	name: z
		.string()
		.trim()
		.min(2, 'Category name must be at least 2 characters.')
		.max(100, 'Category name cannot exceed 100 characters.'),
	description: z
		.string()
		.trim()
		.max(500, 'Description cannot exceed 500 characters.')
		.optional()
		.or(z.literal('')),
	image: optionalImageUrl,
	isActive: z.boolean(),
});

export const subcategoryFormSchema = z.object({
	name: z
		.string()
		.trim()
		.min(2, 'Subcategory name must be at least 2 characters.')
		.max(100, 'Subcategory name cannot exceed 100 characters.'),
	categoryId: z.string().trim().min(1, 'Please assign a parent category.'),
	description: z
		.string()
		.trim()
		.max(500, 'Description cannot exceed 500 characters.')
		.optional()
		.or(z.literal('')),
	image: optionalImageUrl,
	isActive: z.boolean(),
});

export type CategoryFormValues = z.infer<typeof categoryFormSchema>;
export type SubcategoryFormValues = z.infer<typeof subcategoryFormSchema>;
