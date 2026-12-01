import { BlogPostEditorView } from '@/components/Feature/Blog/BlogPostEditorView/BlogPostEditorView';

export default async function EditBlogPostPage({
	params,
}: {
	params: Promise<{ id: string }>;
}) {
	const { id } = await params;
	return <BlogPostEditorView mode="edit" postId={id} />;
}
