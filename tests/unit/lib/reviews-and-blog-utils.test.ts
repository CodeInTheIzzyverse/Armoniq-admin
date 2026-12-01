import { describe, expect, it } from 'vitest';
import {
	computeBlogSummaryMetrics,
	countWords,
	estimateReadingTimeMinutes,
	formatBlogAuthorName,
	parseMarkdownBlocks,
	slugifyBlogTitle,
} from '@/lib/blog-utils';
import {
	computeReviewSummaryMetrics,
	filterReviewsByCriteria,
	formatReviewAuthorName,
	sortReviews,
} from '@/lib/reviews-utils';
import { blogPostFormSchema } from '@/lib/validations/blog.schema';
import type { BlogPostRecord } from '@/types/blog.types';
import type { AdminReviewRecord } from '@/types/review.types';

const SAMPLE_REVIEWS: AdminReviewRecord[] = [
	{
		id: 'r1',
		userId: 'u1',
		productId: 'p1',
		productName: 'Fender Stratocaster',
		rating: 5,
		title: 'Dream Guitar',
		comment: 'Plays like butter right out of the case.',
		isApproved: true,
		author: { id: 'u1', firstName: 'Elena', lastName: 'Ríos' },
		createdAt: '2026-11-10T10:00:00.000Z',
		updatedAt: '2026-11-10T10:00:00.000Z',
	},
	{
		id: 'r2',
		userId: 'u2',
		productId: 'p2',
		productName: 'Roland TD-17',
		rating: 2,
		title: 'Spam promo link',
		comment: 'Buy cheap watches elsewhere.',
		isApproved: false,
		createdAt: '2026-11-24T10:00:00.000Z',
		updatedAt: '2026-11-24T10:00:00.000Z',
	},
];

const SAMPLE_POSTS: BlogPostRecord[] = [
	{
		id: 'bp1',
		authorId: 'a1',
		author: {
			id: 'a1',
			firstName: 'Isabella',
			lastName: 'Bedoya',
			email: 'admin@armoniq.com',
		},
		title: 'Choosing Your First Tube Amp',
		slug: 'choosing-your-first-tube-amp',
		content: '# Intro\n\nGreat tone starts with clean headroom.',
		status: 'PUBLISHED',
		tags: ['Amps'],
		createdAt: '2026-11-01T00:00:00.000Z',
		updatedAt: '2026-11-01T00:00:00.000Z',
	},
	{
		id: 'bp2',
		authorId: 'a1',
		title: 'Draft Pedalboard Guide',
		slug: 'draft-pedalboard-guide',
		content: 'Work in progress content.',
		status: 'DRAFT',
		tags: [],
		createdAt: '2026-11-10T00:00:00.000Z',
		updatedAt: '2026-11-10T00:00:00.000Z',
	},
	{
		id: 'bp3',
		authorId: 'a1',
		title: 'Archived Promo Post',
		slug: 'archived-promo-post',
		content: 'Old campaign details.',
		status: 'ARCHIVED',
		tags: [],
		createdAt: '2026-10-01T00:00:00.000Z',
		updatedAt: '2026-10-01T00:00:00.000Z',
	},
];

describe('reviews-utils, blog-utils, and blog Zod schema', () => {
	it('filters, sorts, formats authors, and computes review summary metrics', () => {
		expect(formatReviewAuthorName(SAMPLE_REVIEWS[0]!)).toBe('Elena Ríos');
		expect(formatReviewAuthorName(SAMPLE_REVIEWS[1]!)).toBe('Customer U2');

		expect(
			filterReviewsByCriteria(SAMPLE_REVIEWS, {
				productId: 'p1',
				rating: 5,
				status: 'approved',
				customer: 'elena',
				search: 'butter',
				dateFrom: '2026-11-01',
				dateTo: '2026-11-15',
			}),
		).toHaveLength(1);
		expect(
			filterReviewsByCriteria(SAMPLE_REVIEWS, { status: 'hidden' }),
		).toHaveLength(1);

		expect(sortReviews(SAMPLE_REVIEWS, 'highest')[0]?.id).toBe('r1');
		expect(sortReviews(SAMPLE_REVIEWS, 'lowest')[0]?.id).toBe('r2');
		expect(sortReviews(SAMPLE_REVIEWS, 'oldest')[0]?.id).toBe('r1');
		expect(sortReviews(SAMPLE_REVIEWS, 'newest')[0]?.id).toBe('r2');

		expect(computeReviewSummaryMetrics([])).toEqual({
			totalReviews: 0,
			averageRating: 0,
			approvedCount: 0,
			hiddenCount: 0,
			fiveStarPercent: 0,
		});
		expect(computeReviewSummaryMetrics(SAMPLE_REVIEWS)).toEqual({
			totalReviews: 2,
			averageRating: 3.5,
			approvedCount: 1,
			hiddenCount: 1,
			fiveStarPercent: 50,
		});
	});

	it('slugifies titles, estimates reading time, parses Markdown safely, and computes blog metrics', () => {
		expect(slugifyBlogTitle('Guía de Amplificadores: Tubo & Jazz!')).toBe(
			'guia-de-amplificadores-tubo-jazz',
		);
		expect(countWords('')).toBe(0);
		expect(estimateReadingTimeMinutes('')).toBe(0);
		expect(estimateReadingTimeMinutes('one two three')).toBe(1);
		expect(formatBlogAuthorName(SAMPLE_POSTS[0]!)).toBe('Isabella Bedoya');
		expect(formatBlogAuthorName(SAMPLE_POSTS[1]!)).toBe(
			'Armoniq Editorial',
		);

		expect(computeBlogSummaryMetrics(SAMPLE_POSTS, 9)).toEqual({
			totalPosts: 9,
			publishedCount: 1,
			draftCount: 1,
			archivedCount: 1,
		});

		const blocks = parseMarkdownBlocks(
			'# Main\n\n## Sub\n\n### Tiny\n\n> Wise quote\n\n- Item A\n- Item B\n\nBody text.',
		);
		expect(blocks).toEqual([
			{ type: 'h1', text: 'Main' },
			{ type: 'h2', text: 'Sub' },
			{ type: 'h3', text: 'Tiny' },
			{ type: 'quote', text: 'Wise quote' },
			{ type: 'list', items: ['Item A', 'Item B'] },
			{ type: 'paragraph', text: 'Body text.' },
		]);
	});

	it('validates blogPostFormSchema including slug and coverImage rules', () => {
		expect(
			blogPostFormSchema.safeParse({
				title: 'Studio Monitors 101',
				slug: 'studio-monitors-101',
				content:
					'Choosing the right studio monitors improves every mix you create.',
				coverImage: 'https://res.cloudinary.com/armoniq/image/v1/m.webp',
				status: 'PUBLISHED',
				tags: ['Studio'],
			}).success,
		).toBe(true);

		expect(
			blogPostFormSchema.safeParse({
				title: 'Bad Slug Post',
				slug: 'UPPER_CASE SLUG!',
				content:
					'Valid long enough content body for schema testing purposes.',
				status: 'DRAFT',
				tags: [],
			}).success,
		).toBe(false);

		expect(
			blogPostFormSchema.safeParse({
				title: 'Bad Image Post',
				content:
					'Valid long enough content body for schema testing purposes.',
				coverImage: 'ftp://invalid.example/img.jpg',
				status: 'DRAFT',
				tags: [],
			}).success,
		).toBe(false);
	});
});
