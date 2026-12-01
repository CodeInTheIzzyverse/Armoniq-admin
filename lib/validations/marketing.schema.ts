import { z } from 'zod';

const imageUrlSchema = z
	.string()
	.trim()
	.min(1, 'Image URL is required.')
	.refine(
		(val) => {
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
	);

const optionalLinkSchema = z
	.string()
	.trim()
	.max(500, 'Link cannot exceed 500 characters.')
	.refine(
		(val) => {
			if (!val) {
				return true;
			}
			if (val.startsWith('/')) {
				return !val.startsWith('//');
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
				'Enter a relative path (e.g. /products) or a valid http(s) URL.',
		},
	)
	.optional()
	.or(z.literal(''));

export const bannerFormSchema = z
	.object({
		title: z
			.string()
			.trim()
			.min(2, 'Banner title must be at least 2 characters.')
			.max(140, 'Banner title cannot exceed 140 characters.'),
		description: z
			.string()
			.trim()
			.max(400, 'Description cannot exceed 400 characters.')
			.optional()
			.or(z.literal('')),
		image: imageUrlSchema,
		link: optionalLinkSchema,
		position: z.coerce
			.number({ message: 'Enter a valid display position.' })
			.int('Position must be a whole number.')
			.min(0, 'Position must be 0 or greater.'),
		isActive: z.boolean(),
		startAt: z.string().trim().optional().or(z.literal('')),
		endAt: z.string().trim().optional().or(z.literal('')),
	})
	.refine(
		(data) => {
			if (!data.startAt || !data.endAt) {
				return true;
			}
			return (
				new Date(data.endAt).getTime() >=
				new Date(data.startAt).getTime()
			);
		},
		{
			message: 'End date must be on or after the start date.',
			path: ['endAt'],
		},
	);

export const slideFormSchema = z
	.object({
		title: z
			.string()
			.trim()
			.min(2, 'Slide title must be at least 2 characters.')
			.max(140, 'Slide title cannot exceed 140 characters.'),
		description: z
			.string()
			.trim()
			.max(400, 'Description cannot exceed 400 characters.')
			.optional()
			.or(z.literal('')),
		image: imageUrlSchema,
		link: optionalLinkSchema,
		ctaText: z
			.string()
			.trim()
			.max(60, 'CTA label cannot exceed 60 characters.')
			.optional()
			.or(z.literal('')),
		ctaLink: optionalLinkSchema,
		order: z.coerce
			.number({ message: 'Enter a valid display order.' })
			.int('Display order must be a whole number.')
			.min(0, 'Display order must be 0 or greater.'),
		isActive: z.boolean(),
	})
	.refine(
		(data) => {
			if (data.ctaText && data.ctaText.trim().length > 0) {
				return Boolean(
					(data.ctaLink && data.ctaLink.trim().length > 0) ||
						(data.link && data.link.trim().length > 0),
				);
			}
			return true;
		},
		{
			message:
				'Provide a CTA destination link (or general slide link) when CTA button text is set.',
			path: ['ctaLink'],
		},
	);

export type BannerFormInput = z.input<typeof bannerFormSchema>;
export type BannerFormValues = z.output<typeof bannerFormSchema>;
export type SlideFormInput = z.input<typeof slideFormSchema>;
export type SlideFormValues = z.output<typeof slideFormSchema>;
