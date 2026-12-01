import { z } from 'zod';

const optionalHttpUrlSchema = z
	.string()
	.trim()
	.max(500, 'URL cannot exceed 500 characters.')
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
		{ message: 'Enter a valid URL starting with http:// or https://.' },
	)
	.optional()
	.or(z.literal(''));

const optionalEmailSchema = z
	.string()
	.trim()
	.refine(
		(val) => !val || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val),
		{ message: 'Enter a valid contact email address.' },
	)
	.optional()
	.or(z.literal(''));

export const storeSettingsFormSchema = z.object({
	storeName: z
		.string()
		.trim()
		.min(2, 'Store name must be at least 2 characters.')
		.max(80, 'Store name cannot exceed 80 characters.'),
	slogan: z
		.string()
		.trim()
		.max(160, 'Slogan cannot exceed 160 characters.')
		.optional()
		.or(z.literal('')),
	description: z
		.string()
		.trim()
		.max(600, 'Description cannot exceed 600 characters.')
		.optional()
		.or(z.literal('')),
	currency: z
		.string()
		.trim()
		.toUpperCase()
		.regex(/^[A-Z]{3}$/, 'Select a valid 3-letter ISO currency code.'),
	isotipo: optionalHttpUrlSchema,
	headerLogo: optionalHttpUrlSchema,
	footerLogo: optionalHttpUrlSchema,
	favicon: optionalHttpUrlSchema,
	contact: z.object({
		email: optionalEmailSchema,
		phone: z
			.string()
			.trim()
			.max(40, 'Phone number cannot exceed 40 characters.')
			.optional()
			.or(z.literal('')),
		address: z
			.string()
			.trim()
			.max(250, 'Address cannot exceed 250 characters.')
			.optional()
			.or(z.literal('')),
	}),
	socialLinks: z.object({
		facebook: optionalHttpUrlSchema,
		instagram: optionalHttpUrlSchema,
		twitter: optionalHttpUrlSchema,
		youtube: optionalHttpUrlSchema,
		tiktok: optionalHttpUrlSchema,
	}),
});

export type StoreSettingsFormValues = z.output<typeof storeSettingsFormSchema>;
