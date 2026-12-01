import type { StatusTone } from '@/components/UI/StatusBadge/StatusBadge';
import type {
	BlogPostRecord,
	BlogPostStatus,
	BlogSummaryMetrics,
} from '@/types/blog.types';

export const ALL_BLOG_STATUSES: readonly BlogPostStatus[] = [
	'DRAFT',
	'PUBLISHED',
	'ARCHIVED',
];

export const BLOG_STATUS_META: Readonly<
	Record<
		BlogPostStatus,
		{ label: string; description: string; tone: StatusTone }
	>
> = {
	DRAFT: {
		label: 'Draft',
		description: 'Saved privately and not visible on the storefront.',
		tone: 'warning',
	},
	PUBLISHED: {
		label: 'Published',
		description: 'Live and publicly visible on the Armoniq storefront blog.',
		tone: 'success',
	},
	ARCHIVED: {
		label: 'Unpublished',
		description: 'Archived and hidden from the public blog feed.',
		tone: 'neutral',
	},
};

export function slugifyBlogTitle(input: string): string {
	return input
		.normalize('NFD')
		.replace(/[\u0300-\u036f]/g, '')
		.toLowerCase()
		.trim()
		.replace(/[^a-z0-9\s-]/g, '')
		.replace(/\s+/g, '-')
		.replace(/-+/g, '-')
		.replace(/^-|-$/g, '')
		.slice(0, 120);
}

export function countWords(content: string): number {
	const trimmed = content.trim();
	if (!trimmed) {
		return 0;
	}
	return trimmed.split(/\s+/).length;
}

export function estimateReadingTimeMinutes(content: string): number {
	const words = countWords(content);
	if (words === 0) {
		return 0;
	}
	return Math.max(1, Math.ceil(words / 200));
}

export function formatBlogAuthorName(
	post: Pick<BlogPostRecord, 'author'>,
): string {
	if (!post.author) {
		return 'Armoniq Editorial';
	}
	const full = `${post.author.firstName} ${post.author.lastName}`.trim();
	return full || post.author.email;
}

export function computeBlogSummaryMetrics(
	posts: readonly BlogPostRecord[],
	totalOverride?: number,
): BlogSummaryMetrics {
	let publishedCount = 0;
	let draftCount = 0;
	let archivedCount = 0;

	for (const post of posts) {
		if (post.status === 'PUBLISHED') {
			publishedCount += 1;
		} else if (post.status === 'DRAFT') {
			draftCount += 1;
		} else if (post.status === 'ARCHIVED') {
			archivedCount += 1;
		}
	}

	return {
		totalPosts: totalOverride ?? posts.length,
		publishedCount,
		draftCount,
		archivedCount,
	};
}

export type MarkdownPreviewBlock =
	| { type: 'h1' | 'h2' | 'h3'; text: string }
	| { type: 'quote'; text: string }
	| { type: 'list'; items: string[] }
	| { type: 'paragraph'; text: string };

/**
 * Parses common Markdown block syntax into safe structured blocks
 * rendered as plain React text nodes (no HTML injection / XSS risk).
 */
export function parseMarkdownBlocks(markdown: string): MarkdownPreviewBlock[] {
	const lines = markdown.replace(/\r\n/g, '\n').split('\n');
	const blocks: MarkdownPreviewBlock[] = [];
	let listBuffer: string[] = [];

	const flushList = () => {
		if (listBuffer.length > 0) {
			blocks.push({ type: 'list', items: [...listBuffer] });
			listBuffer = [];
		}
	};

	for (const rawLine of lines) {
		const line = rawLine.trim();
		if (!line) {
			flushList();
			continue;
		}

		if (line.startsWith('- ') || line.startsWith('* ')) {
			listBuffer.push(line.slice(2).trim());
			continue;
		}

		flushList();

		if (line.startsWith('### ')) {
			blocks.push({ type: 'h3', text: line.slice(4).trim() });
		} else if (line.startsWith('## ')) {
			blocks.push({ type: 'h2', text: line.slice(3).trim() });
		} else if (line.startsWith('# ')) {
			blocks.push({ type: 'h1', text: line.slice(2).trim() });
		} else if (line.startsWith('> ')) {
			blocks.push({ type: 'quote', text: line.slice(2).trim() });
		} else {
			blocks.push({ type: 'paragraph', text: line });
		}
	}

	flushList();
	return blocks;
}
