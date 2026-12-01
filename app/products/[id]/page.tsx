import { ProductEditorView } from '@/components/Feature/Products/ProductEditorView/ProductEditorView';

export default async function EditProductPage({
	params,
}: {
	params: Promise<{ id: string }>;
}) {
	const { id } = await params;
	return <ProductEditorView productId={id} />;
}
