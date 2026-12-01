import { z } from 'zod';

const optionalImageUrlSchema = z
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
		{
			message:
				'Enter a valid cover image URL starting with http:// or https://.',
		},
	)
	.optional()
	.or(z.literal(''));

export const blogPostFormSchema = z.object({
	title: z
		.string()
		.trim()
		.min(3, 'Title must be at least 3 characters.')
		.max(180, 'Title cannot exceed 180 characters.'),
	slug: z
		.string()
		.trim()
		.max(140, 'Slug cannot exceed 140 characters.')
		.refine(
			(val) => !val || /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(val),
			{
				message:
					'Slug may only contain lowercase letters, numbers, and hyphens.',
			},
		)
		.optional()
		.or(z.literal('')),
	excerpt: z
		.string()
		.trim()
		.max(400, 'Excerpt cannot exceed 400 characters.')
		.optional()
		.or(z.literal('')),
	content: z
		.string()
		.trim()
		.min(20, 'Article content must be at least 20 characters.'),
	coverImage: optionalImageUrlSchema,
	status: z.enum(['DRAFT', 'PUBLISHED', 'ARCHIVED']),
	tags: z.array(z.string().trim().min(1).max(40)).max(12),
	metaTitle: z
		.string()
		.trim()
		.max(120, 'SEO meta title cannot exceed 120 characters.')
		.optional()
		.or(z.literal('')),
	metaDescription: z
		.string()
		.trim()
		.max(260, 'SEO meta description cannot exceed 260 characters.')
		.optional()
		.or(z.literal('')),
});

export type BlogPostFormValues = z.output<typeof blogPostFormSchema>;
