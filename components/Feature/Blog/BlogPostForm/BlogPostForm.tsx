'use client';

import {
	useEffect,
	useMemo,
	useState,
	type ChangeEvent,
	type KeyboardEvent,
} from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import {
	Archive,
	Clock,
	Eye,
	FileEdit,
	Globe,
	Heading2,
	Image as ImageIcon,
	List,
	Plus,
	Quote,
	RefreshCw,
	Search,
	Tag,
	Trash2,
	Upload,
	X,
} from 'lucide-react';
import { useForm, useWatch } from 'react-hook-form';
import {
	ALL_BLOG_STATUSES,
	BLOG_STATUS_META,
	countWords,
	estimateReadingTimeMinutes,
	parseMarkdownBlocks,
	slugifyBlogTitle,
	type MarkdownPreviewBlock,
} from '@/lib/blog-utils';
import { formatShortDate } from '@/lib/formatters';
import {
	type BlogPostFormValues,
	blogPostFormSchema,
} from '@/lib/validations/blog.schema';
import { ApiClientError } from '@/services/api/api-error';
import { mediaService } from '@/services/api/media.service';
import { Button } from '@/components/UI/Button/Button';
import { StatusBadge } from '@/components/UI/StatusBadge/StatusBadge';
import { Tabs, type TabItem } from '@/components/UI/Tabs/Tabs';
import type {
	BlogPostRecord,
	BlogPostStatus,
	CreateBlogPostPayload,
} from '@/types/blog.types';
import './BlogPostForm.scss';

export interface BlogPostFormProps {
	mode: 'create' | 'edit';
	initialPost?: BlogPostRecord;
	isSubmitting: boolean;
	onSubmit: (payload: CreateBlogPostPayload) => Promise<void>;
}

function getCoverUploadLabel(isUploading: boolean, hasCover: boolean): string {
	if (isUploading) {
		return 'Uploading...';
	}
	return hasCover ? 'Replace Image' : 'Upload Cover';
}

function renderMarkdownPreviewBlocks(
	blocks: readonly MarkdownPreviewBlock[],
) {
	const seenCounts = new Map<string, number>();
	const nextKey = (prefix: string, seed: string): string => {
		const base = `${prefix}:${seed}`;
		const count = (seenCounts.get(base) ?? 0) + 1;
		seenCounts.set(base, count);
		return `${base}#${count}`;
	};

	return blocks.map((block) => {
		if (block.type === 'h1') {
			return <h2 key={nextKey('h1', block.text)}>{block.text}</h2>;
		}
		if (block.type === 'h2') {
			return <h3 key={nextKey('h2', block.text)}>{block.text}</h3>;
		}
		if (block.type === 'h3') {
			return <h4 key={nextKey('h3', block.text)}>{block.text}</h4>;
		}
		if (block.type === 'quote') {
			return (
				<blockquote key={nextKey('quote', block.text)}>
					{block.text}
				</blockquote>
			);
		}
		if (block.type === 'list') {
			const listKey = nextKey('list', block.items.join('|'));
			return (
				<ul key={listKey}>
					{block.items.map((item) => (
						<li key={nextKey(listKey, item)}>{item}</li>
					))}
				</ul>
			);
		}
		return <p key={nextKey('p', block.text)}>{block.text}</p>;
	});
}

export function BlogPostForm({
	mode,
	initialPost,
	isSubmitting,
	onSubmit,
}: BlogPostFormProps) {
	const [editorTab, setEditorTab] = useState<'write' | 'preview'>('write');
	const [slugManuallyEdited, setSlugManuallyEdited] = useState(
		Boolean(initialPost?.slug),
	);
	const [tagInput, setTagInput] = useState('');
	const [isUploadingCover, setIsUploadingCover] = useState(false);
	const [coverPublicId, setCoverPublicId] = useState<string | null>(null);
	const [uploadError, setUploadError] = useState<string | null>(null);

	const {
		control,
		register,
		handleSubmit,
		reset,
		setValue,
		getValues,
		formState: { errors },
	} = useForm<BlogPostFormValues>({
		resolver: zodResolver(blogPostFormSchema),
		defaultValues: {
			title: initialPost?.title ?? '',
			slug: initialPost?.slug ?? '',
			excerpt: initialPost?.excerpt ?? '',
			content: initialPost?.content ?? '',
			coverImage: initialPost?.coverImage ?? '',
			status: initialPost?.status ?? 'DRAFT',
			tags: initialPost?.tags ?? [],
			metaTitle: initialPost?.metaTitle ?? '',
			metaDescription: initialPost?.metaDescription ?? '',
		},
	});

	useEffect(() => {
		if (!initialPost) {
			return;
		}
		reset({
			title: initialPost.title,
			slug: initialPost.slug,
			excerpt: initialPost.excerpt ?? '',
			content: initialPost.content,
			coverImage: initialPost.coverImage ?? '',
			status: initialPost.status,
			tags: initialPost.tags ?? [],
			metaTitle: initialPost.metaTitle ?? '',
			metaDescription: initialPost.metaDescription ?? '',
		});
	}, [initialPost, reset]);

	const watchedTitle = useWatch({ control, name: 'title' }) ?? '';
	const watchedSlug = useWatch({ control, name: 'slug' }) ?? '';
	const watchedExcerpt = useWatch({ control, name: 'excerpt' }) ?? '';
	const watchedContent = useWatch({ control, name: 'content' }) ?? '';
	const watchedCoverImage = useWatch({ control, name: 'coverImage' }) ?? '';
	const watchedStatus =
		(useWatch({ control, name: 'status' }) as BlogPostStatus | undefined) ??
		'DRAFT';
	const watchedTags = useWatch({ control, name: 'tags' }) ?? [];
	const watchedMetaTitle = useWatch({ control, name: 'metaTitle' }) ?? '';
	const watchedMetaDescription =
		useWatch({ control, name: 'metaDescription' }) ?? '';

	const wordCount = useMemo(() => countWords(watchedContent), [watchedContent]);
	const readingMinutes = useMemo(
		() => estimateReadingTimeMinutes(watchedContent),
		[watchedContent],
	);
	const previewBlocks = useMemo(
		() => parseMarkdownBlocks(watchedContent),
		[watchedContent],
	);

	const effectiveSlug =
		watchedSlug.trim() || slugifyBlogTitle(watchedTitle) || 'article-slug';

	const handleTitleChange = (event: ChangeEvent<HTMLInputElement>) => {
		const nextTitle = event.target.value;
		setValue('title', nextTitle, { shouldValidate: true });
		if (!slugManuallyEdited) {
			setValue('slug', slugifyBlogTitle(nextTitle), {
				shouldValidate: true,
			});
		}
	};

	const handleAddTag = () => {
		const clean = tagInput.trim().replace(/^#/, '');
		if (!clean) {
			return;
		}
		const current = getValues('tags') ?? [];
		if (
			current.length >= 12 ||
			current.some((t) => t.toLowerCase() === clean.toLowerCase())
		) {
			setTagInput('');
			return;
		}
		setValue('tags', [...current, clean], { shouldValidate: true });
		setTagInput('');
	};

	const handleTagKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
		if (event.key === 'Enter' || event.key === ',') {
			event.preventDefault();
			handleAddTag();
		}
	};

	const handleRemoveTag = (tagToRemove: string) => {
		const current = getValues('tags') ?? [];
		setValue(
			'tags',
			current.filter((tag) => tag !== tagToRemove),
			{ shouldValidate: true },
		);
	};

	const handleInsertMarkdown = (snippet: string) => {
		const current = getValues('content') ?? '';
		const prefix = current.trim().length > 0 ? '\n\n' : '';
		setValue('content', `${current}${prefix}${snippet}`, {
			shouldValidate: true,
		});
	};

	const handleCoverUpload = async (event: ChangeEvent<HTMLInputElement>) => {
		const file = event.target.files?.[0];
		event.target.value = '';
		if (!file) {
			return;
		}
		setUploadError(null);
		setIsUploadingCover(true);
		const previousPublicId = coverPublicId;
		try {
			const uploaded = await mediaService.uploadImage(file, {
				folder: 'blog',
			});
			setValue('coverImage', uploaded.url, { shouldValidate: true });
			setCoverPublicId(uploaded.publicId ?? null);
			if (previousPublicId && previousPublicId !== uploaded.publicId) {
				void mediaService.deleteAsset(previousPublicId).catch(() => {
					// Ignore cleanup failures for replaced cover images
				});
			}
		} catch (error) {
			setUploadError(
				error instanceof ApiClientError
					? error.message
					: 'Cover image upload failed. You can also paste an image URL directly.',
			);
		} finally {
			setIsUploadingCover(false);
		}
	};

	const handleRemoveCover = async () => {
		setUploadError(null);
		if (coverPublicId) {
			try {
				await mediaService.deleteAsset(coverPublicId);
			} catch {
				// Ignore remote deletion errors when clearing field
			}
		}
		setCoverPublicId(null);
		setValue('coverImage', '', { shouldValidate: true });
	};

	const submitWithStatus = (overrideStatus?: BlogPostStatus) =>
		handleSubmit(async (values) => {
			const finalStatus = overrideStatus ?? values.status;
			await onSubmit({
				title: values.title.trim(),
				...(values.slug?.trim() ? { slug: values.slug.trim() } : {}),
				...(values.excerpt?.trim()
					? { excerpt: values.excerpt.trim() }
					: {}),
				content: values.content.trim(),
				...(values.coverImage?.trim()
					? { coverImage: values.coverImage.trim() }
					: { coverImage: '' }),
				status: finalStatus,
				tags: values.tags,
				...(values.metaTitle?.trim()
					? { metaTitle: values.metaTitle.trim() }
					: {}),
				...(values.metaDescription?.trim()
					? { metaDescription: values.metaDescription.trim() }
					: {}),
			});
		});

	const statusMeta = BLOG_STATUS_META[watchedStatus];

	const editorTabs: TabItem[] = [
		{
			id: 'write',
			label: 'Write Markdown',
			icon: <FileEdit size={14} />,
			content: (
				<div className="blog-editor__write">
					<div
						className="blog-editor__toolbar"
						aria-label="Markdown formatting shortcuts"
					>
						<button
							type="button"
							className="blog-editor__tool-btn"
							onClick={() =>
								handleInsertMarkdown('## Section Heading')
							}
						>
							<Heading2 size={14} aria-hidden="true" />
							<span>Heading</span>
						</button>
						<button
							type="button"
							className="blog-editor__tool-btn"
							onClick={() =>
								handleInsertMarkdown(
									'- First key takeaway\n- Second key takeaway',
								)
							}
						>
							<List size={14} aria-hidden="true" />
							<span>List</span>
						</button>
						<button
							type="button"
							className="blog-editor__tool-btn"
							onClick={() =>
								handleInsertMarkdown(
									'> Pro studio tip: always test pickups with fresh strings.',
								)
							}
						>
							<Quote size={14} aria-hidden="true" />
							<span>Quote</span>
						</button>
					</div>

					<label htmlFor="blog-content" className="visually-hidden">
						Article Content
					</label>
					<textarea
						id="blog-content"
						className="blog-form__textarea blog-form__textarea--content"
						placeholder="Write your editorial guide in Markdown (# Heading, - Lists, > Quotes)..."
						{...register('content')}
					/>
					{errors.content && (
						<span className="blog-form__error" role="alert">
							{errors.content.message}
						</span>
					)}
				</div>
			),
		},
		{
			id: 'preview',
			label: 'Live Preview',
			icon: <Eye size={14} />,
			content: (
				<article
					className="blog-editor__preview"
					aria-label="Article content preview"
				>
					{previewBlocks.length === 0 ? (
						<p className="blog-editor__preview-empty">
							Start writing in the Markdown tab to preview your
							article here.
						</p>
					) : (
						renderMarkdownPreviewBlocks(previewBlocks)
					)}
				</article>
			),
		},
	];

	return (
		<form
			className="blog-form"
			onSubmit={submitWithStatus()}
			noValidate
		>
			<header className="blog-form__header">
				<div>
					<div className="blog-form__title-row">
						<h2>
							{mode === 'create'
								? 'Create Blog Post'
								: 'Edit Blog Post'}
						</h2>
						<StatusBadge
							label={statusMeta.label}
							tone={statusMeta.tone}
						/>
					</div>
					<p className="blog-form__meta-line">
						<span>{wordCount} words</span>
						<span>·</span>
						<span className="blog-form__reading">
							<Clock size={12} aria-hidden="true" />
							<span>{readingMinutes} min read</span>
						</span>
						{initialPost?.publishedAt && (
							<>
								<span>·</span>
								<span>
									Published{' '}
									{formatShortDate(initialPost.publishedAt)}
								</span>
							</>
						)}
					</p>
				</div>

				<div className="blog-form__header-actions">
					<Button
						type="button"
						variant="secondary"
						size="sm"
						loading={isSubmitting}
						onClick={() => void submitWithStatus('DRAFT')()}
					>
						<FileEdit size={15} aria-hidden="true" />
						<span>Save Draft</span>
					</Button>

					{watchedStatus === 'PUBLISHED' && (
						<Button
							type="button"
							variant="ghost"
							size="sm"
							loading={isSubmitting}
							onClick={() => void submitWithStatus('ARCHIVED')()}
						>
							<Archive size={15} aria-hidden="true" />
							<span>Unpublish</span>
						</Button>
					)}

					<Button
						type="button"
						variant="primary"
						size="sm"
						loading={isSubmitting}
						onClick={() => void submitWithStatus('PUBLISHED')()}
					>
						<Globe size={15} aria-hidden="true" />
						<span>
							{watchedStatus === 'PUBLISHED'
								? 'Update Published'
								: 'Publish Post'}
						</span>
					</Button>
				</div>
			</header>

			<div className="blog-form__grid">
				<div className="blog-form__main">
					<section className="blog-panel">
						<div className="blog-form__field">
							<label
								htmlFor="blog-title"
								className="blog-form__label"
							>
								Post Title *
							</label>
							<input
								id="blog-title"
								type="text"
								className="blog-form__input blog-form__input--title"
								placeholder="e.g. How to Choose Your First Acoustic Guitar"
								{...register('title')}
								onChange={handleTitleChange}
							/>
							{errors.title && (
								<span className="blog-form__error" role="alert">
									{errors.title.message}
								</span>
							)}
						</div>

						<div className="blog-form__field">
							<div className="blog-form__label-row">
								<label
									htmlFor="blog-slug"
									className="blog-form__label"
								>
									URL Slug
								</label>
								<button
									type="button"
									className="blog-form__link-btn"
									onClick={() => {
										setSlugManuallyEdited(false);
										setValue(
											'slug',
											slugifyBlogTitle(watchedTitle),
											{ shouldValidate: true },
										);
									}}
								>
									<RefreshCw size={12} aria-hidden="true" />
									<span>Regenerate from title</span>
								</button>
							</div>
							<div className="blog-form__slug-wrap">
								<span className="blog-form__slug-prefix font-mono">
									/blog/
								</span>
								<input
									id="blog-slug"
									type="text"
									className="blog-form__input font-mono"
									placeholder="how-to-choose-acoustic-guitar"
									{...register('slug')}
									onChange={(event) => {
										setSlugManuallyEdited(true);
										setValue('slug', event.target.value, {
											shouldValidate: true,
										});
									}}
								/>
							</div>
							{errors.slug && (
								<span className="blog-form__error" role="alert">
									{errors.slug.message}
								</span>
							)}
						</div>

						<div className="blog-form__field">
							<label
								htmlFor="blog-excerpt"
								className="blog-form__label"
							>
								Summary Excerpt
							</label>
							<textarea
								id="blog-excerpt"
								className="blog-form__textarea blog-form__textarea--excerpt"
								placeholder="Short teaser displayed on blog cards and social previews..."
								maxLength={400}
								{...register('excerpt')}
							/>
							{errors.excerpt && (
								<span className="blog-form__error" role="alert">
									{errors.excerpt.message}
								</span>
							)}
						</div>
					</section>

					<section className="blog-panel">
						<Tabs
							items={editorTabs}
							activeTabId={editorTab}
							onTabChange={(id) =>
								setEditorTab(id as 'write' | 'preview')
							}
							ariaLabel="Blog editor modes"
						/>
					</section>

					<section
						className="blog-panel"
						aria-labelledby="blog-seo-heading"
					>
						<div className="blog-panel__header">
							<Search size={16} aria-hidden="true" />
							<h3 id="blog-seo-heading">SEO &amp; Metadata</h3>
						</div>

						<div className="blog-form__field">
							<div className="blog-form__label-row">
								<label
									htmlFor="blog-meta-title"
									className="blog-form__label"
								>
									Meta Title
								</label>
								<span className="blog-form__counter font-mono">
									{watchedMetaTitle.length}/120
								</span>
							</div>
							<input
								id="blog-meta-title"
								type="text"
								className="blog-form__input"
								placeholder="Custom search engine title (defaults to post title)"
								maxLength={120}
								{...register('metaTitle')}
							/>
						</div>

						<div className="blog-form__field">
							<div className="blog-form__label-row">
								<label
									htmlFor="blog-meta-description"
									className="blog-form__label"
								>
									Meta Description
								</label>
								<span className="blog-form__counter font-mono">
									{watchedMetaDescription.length}/260
								</span>
							</div>
							<textarea
								id="blog-meta-description"
								className="blog-form__textarea blog-form__textarea--excerpt"
								placeholder="Concise description shown in search engine results..."
								maxLength={260}
								{...register('metaDescription')}
							/>
						</div>

						<div
							className="blog-seo-preview"
							aria-label="Search engine snippet preview"
						>
							<span className="blog-seo-preview__url font-mono">
								armoniq.com/blog/{effectiveSlug}
							</span>
							<strong className="blog-seo-preview__title">
								{watchedMetaTitle.trim() ||
									watchedTitle.trim() ||
									'Untitled Armoniq Article'}
							</strong>
							<p className="blog-seo-preview__desc">
								{watchedMetaDescription.trim() ||
									watchedExcerpt.trim() ||
									'Add a meta description or excerpt to customize how this article appears in search results.'}
							</p>
						</div>
					</section>
				</div>

				<aside className="blog-form__sidebar">
					<section
						className="blog-panel"
						aria-labelledby="blog-publish-heading"
					>
						<h3 id="blog-publish-heading">Publishing Workflow</h3>
						<p className="blog-panel__desc">
							{statusMeta.description}
						</p>

						<div className="blog-form__field">
							<label
								htmlFor="blog-status"
								className="blog-form__label"
							>
								Article Status
							</label>
							<select
								id="blog-status"
								className="blog-form__select"
								{...register('status')}
							>
								{ALL_BLOG_STATUSES.map((status) => (
									<option key={status} value={status}>
										{BLOG_STATUS_META[status].label}
									</option>
								))}
							</select>
						</div>

						<Button
							type="submit"
							variant="primary"
							size="sm"
							fullWidth
							loading={isSubmitting}
						>
							{mode === 'create'
								? 'Create Article'
								: 'Save Changes'}
						</Button>
					</section>

					<section
						className="blog-panel"
						aria-labelledby="blog-cover-heading"
					>
						<div className="blog-panel__header">
							<ImageIcon size={16} aria-hidden="true" />
							<h3 id="blog-cover-heading">Cover Image</h3>
						</div>

						<div className="blog-cover-preview">
							{watchedCoverImage ? (
								/* eslint-disable-next-line @next/next/no-img-element */
								<img
									src={watchedCoverImage}
									alt="Blog cover preview"
								/>
							) : (
								<div className="blog-cover-preview__empty">
									<ImageIcon size={24} aria-hidden="true" />
									<span>No cover image selected</span>
								</div>
							)}
						</div>

						<div className="blog-cover-actions">
							<label className="blog-cover-upload">
								<Upload size={14} aria-hidden="true" />
								<span>
									{getCoverUploadLabel(
										isUploadingCover,
										Boolean(watchedCoverImage),
									)}
								</span>
								<input
									type="file"
									accept="image/*"
									aria-label="Upload blog cover image"
									disabled={isUploadingCover}
									onChange={(event) =>
										void handleCoverUpload(event)
									}
								/>
							</label>

							{watchedCoverImage && (
								<button
									type="button"
									className="blog-cover-remove"
									onClick={() => void handleRemoveCover()}
								>
									<Trash2 size={14} aria-hidden="true" />
									<span>Remove</span>
								</button>
							)}
						</div>

						{uploadError && (
							<p className="blog-form__error" role="alert">
								{uploadError}
							</p>
						)}

						<div className="blog-form__field">
							<label
								htmlFor="blog-cover-url"
								className="blog-form__label"
							>
								Or Paste Image URL
							</label>
							<input
								id="blog-cover-url"
								type="url"
								className="blog-form__input"
								placeholder="https://res.cloudinary.com/..."
								{...register('coverImage')}
							/>
							{errors.coverImage && (
								<span className="blog-form__error" role="alert">
									{errors.coverImage.message}
								</span>
							)}
						</div>
					</section>

					<section
						className="blog-panel"
						aria-labelledby="blog-tags-heading"
					>
						<div className="blog-panel__header">
							<Tag size={16} aria-hidden="true" />
							<h3 id="blog-tags-heading">Tags &amp; Topics</h3>
						</div>

						<div className="blog-tags-input-row">
							<input
								type="text"
								aria-label="Add blog tag"
								className="blog-form__input"
								placeholder="e.g. Guitars, Studio Tips"
								value={tagInput}
								onChange={(event) =>
									setTagInput(event.target.value)
								}
								onKeyDown={handleTagKeyDown}
							/>
							<Button
								type="button"
								variant="secondary"
								size="sm"
								onClick={handleAddTag}
								aria-label="Add tag"
							>
								<Plus size={14} aria-hidden="true" />
							</Button>
						</div>

						{watchedTags.length > 0 && (
							<ul
								className="blog-tags-list"
								aria-label="Assigned tags"
							>
								{watchedTags.map((tag) => (
									<li key={tag} className="blog-tags-chip">
										<span>#{tag}</span>
										<button
											type="button"
											aria-label={`Remove tag ${tag}`}
											onClick={() => handleRemoveTag(tag)}
										>
											<X size={12} aria-hidden="true" />
										</button>
									</li>
								))}
							</ul>
						)}
					</section>
				</aside>
			</div>
		</form>
	);
}
