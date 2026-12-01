'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Controller, useFieldArray, useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
	AlertCircle,
	ArrowLeft,
	Plus,
	Save,
	Trash2,
} from 'lucide-react';
import { APP_ROUTES } from '@/constants/routes';
import {
	useCreateProduct,
	useProductCategories,
	useProductSubcategories,
	useUpdateProduct,
} from '@/hooks/useProducts';
import {
	productFormSchema,
	specsRecordToRows,
	specsRowsToRecord,
	type ProductFormInput,
	type ProductFormValues,
} from '@/lib/validations/product.schema';
import { Button } from '@/components/UI/Button/Button';
import { SwitchControl } from '@/components/UI/SwitchControl/SwitchControl';
import { ProductMediaManager } from '@/components/Feature/Products/ProductMediaManager/ProductMediaManager';
import type {
	CreateProductPayload,
	ProductDetail,
} from '@/types/product.types';
import './ProductForm.scss';

export interface ProductFormProps {
	mode: 'create' | 'edit';
	initialProduct?: ProductDetail;
}

function getProductDefaultValues(
	initialProduct?: ProductDetail,
): ProductFormInput {
	return {
		name: initialProduct?.name ?? '',
		description: initialProduct?.description ?? '',
		price: initialProduct?.price ?? 0,
		stock: initialProduct?.stock ?? 0,
		categoryId: initialProduct?.categoryId ?? '',
		subcategoryId: initialProduct?.subcategoryId ?? '',
		isFeatured: initialProduct?.isFeatured ?? false,
		isActive: initialProduct?.isActive ?? true,
		specifications: specsRecordToRows(initialProduct?.specifications),
		images: initialProduct?.images ?? [],
	};
}

function getSubcategoryPlaceholder(
	selectedCategoryId: string,
	subcategoryCount: number,
): string {
	if (!selectedCategoryId) {
		return 'Select a category first';
	}
	return subcategoryCount === 0 ? 'No subcategories available' : 'None';
}

export function ProductForm({ mode, initialProduct }: ProductFormProps) {
	const router = useRouter();
	const createMutation = useCreateProduct();
	const updateMutation = useUpdateProduct(initialProduct?.id ?? '');
	const categoriesQuery = useProductCategories();

	const {
		register,
		control,
		handleSubmit,
		setValue,
		formState: { errors, isSubmitting },
	} = useForm<ProductFormInput, unknown, ProductFormValues>({
		resolver: zodResolver(productFormSchema),
		mode: 'onTouched',
		reValidateMode: 'onChange',
		defaultValues: getProductDefaultValues(initialProduct),
	});

	const selectedCategoryId = useWatch({ control, name: 'categoryId' });
	const selectedSubcategoryId = useWatch({ control, name: 'subcategoryId' });
	const subcategoriesQuery = useProductSubcategories(selectedCategoryId);

	const { fields: specFields, append, remove } = useFieldArray({
		control,
		name: 'specifications',
	});

	// Reset subcategory when the admin selects a different category whose subcategories don't include the current one
	useEffect(() => {
		if (
			!selectedSubcategoryId ||
			!subcategoriesQuery.data ||
			subcategoriesQuery.isFetching
		) {
			return;
		}
		const stillValid = subcategoriesQuery.data.some(
			(sub) => sub.id === selectedSubcategoryId,
		);
		if (!stillValid) {
			setValue('subcategoryId', '');
		}
	}, [
		selectedSubcategoryId,
		subcategoriesQuery.data,
		subcategoriesQuery.isFetching,
		setValue,
	]);

	const isPending =
		isSubmitting || createMutation.isPending || updateMutation.isPending;

	const onSubmit = async (values: ProductFormValues) => {
		const payload: CreateProductPayload = {
			name: values.name,
			description: values.description || undefined,
			price: values.price,
			stock: values.stock,
			categoryId: values.categoryId,
			subcategoryId: values.subcategoryId || undefined,
			isFeatured: values.isFeatured,
			isActive: values.isActive,
			specifications: specsRowsToRecord(values.specifications),
			images: values.images.map((image, idx) => ({
				...image,
				order: idx,
			})),
		};

		try {
			if (mode === 'create') {
				await createMutation.mutateAsync(payload);
				router.push(APP_ROUTES.PRODUCTS);
			} else if (initialProduct) {
				await updateMutation.mutateAsync(payload);
				router.push(APP_ROUTES.PRODUCTS);
			}
		} catch {
			// Toast feedback is handled by mutation onError
		}
	};

	const categories = categoriesQuery.data ?? [];
	const subcategories = subcategoriesQuery.data ?? [];

	return (
		<form
			className="product-form animate-fade-up"
			onSubmit={(event) => void handleSubmit(onSubmit)(event)}
			noValidate
		>
			<header className="product-form__header">
				<div>
					<Link
						href={APP_ROUTES.PRODUCTS}
						className="product-form__back-link"
					>
						<ArrowLeft size={16} aria-hidden="true" />
						<span>Back to Products</span>
					</Link>
					<h1 className="product-form__title">
						{mode === 'create'
							? 'Create Product'
							: `Edit: ${initialProduct?.name ?? 'Product'}`}
					</h1>
					<p className="product-form__subtitle">
						{mode === 'create'
							? 'Add a new instrument or studio item to the Armoniq catalog.'
							: 'Update pricing, stock levels, specifications, and gallery media.'}
					</p>
				</div>

				<div className="product-form__header-actions">
					<Link
						href={APP_ROUTES.PRODUCTS}
						className="product-form__cancel-link"
					>
						Cancel
					</Link>
					<Button
						type="submit"
						variant="primary"
						loading={isPending}
					>
						<Save size={16} aria-hidden="true" />
						<span>
							{mode === 'create'
								? 'Create Product'
								: 'Save Changes'}
						</span>
					</Button>
				</div>
			</header>

			<div className="product-form__grid">
				<div className="product-form__main">
					<section
						className="product-form__card"
						aria-labelledby="section-general"
					>
						<h2 id="section-general" className="product-form__card-title">
							General Information
						</h2>

						<div className="form-field">
							<label htmlFor="product-name" className="form-field__label">
								Product Name *
							</label>
							<input
								id="product-name"
								type="text"
								required
								placeholder="e.g. Fender Player Stratocaster HSS"
								className="form-field__control"
								aria-invalid={errors.name ? 'true' : 'false'}
								aria-describedby={
									errors.name
										? 'product-name-error'
										: undefined
								}
								{...register('name')}
							/>
							{errors.name && (
								<p
									id="product-name-error"
									className="form-field__error"
								>
									<AlertCircle size={14} aria-hidden="true" />
									<span>{errors.name.message}</span>
								</p>
							)}
						</div>

						<div className="form-field">
							<label
								htmlFor="product-description"
								className="form-field__label"
							>
								Description
							</label>
							<textarea
								id="product-description"
								rows={4}
								placeholder="Describe tonewoods, pickups, craftsmanship, and included accessories..."
								className="form-field__control form-field__textarea"
								aria-invalid={
									errors.description ? 'true' : 'false'
								}
								aria-describedby={
									errors.description
										? 'product-desc-error'
										: undefined
								}
								{...register('description')}
							/>
							{errors.description && (
								<p
									id="product-desc-error"
									className="form-field__error"
								>
									<AlertCircle size={14} aria-hidden="true" />
									<span>{errors.description.message}</span>
								</p>
							)}
						</div>

						<div className="form-row-two">
							<div className="form-field">
								<label
									htmlFor="product-price"
									className="form-field__label"
								>
									Price *
								</label>
								<input
									id="product-price"
									type="number"
									step="0.01"
									min="0"
									required
									className="form-field__control font-mono"
									aria-invalid={
										errors.price ? 'true' : 'false'
									}
									aria-describedby={
										errors.price
											? 'product-price-error'
											: undefined
									}
									{...register('price')}
								/>
								{errors.price && (
									<p
										id="product-price-error"
										className="form-field__error"
									>
										<AlertCircle
											size={14}
											aria-hidden="true"
										/>
										<span>{errors.price.message}</span>
									</p>
								)}
							</div>

							<div className="form-field">
								<label
									htmlFor="product-stock"
									className="form-field__label"
								>
									Inventory Stock *
								</label>
								<input
									id="product-stock"
									type="number"
									step="1"
									min="0"
									required
									className="form-field__control font-mono"
									aria-invalid={
										errors.stock ? 'true' : 'false'
									}
									aria-describedby={
										errors.stock
											? 'product-stock-error'
											: undefined
									}
									{...register('stock')}
								/>
								{errors.stock && (
									<p
										id="product-stock-error"
										className="form-field__error"
									>
										<AlertCircle
											size={14}
											aria-hidden="true"
										/>
										<span>{errors.stock.message}</span>
									</p>
								)}
							</div>
						</div>
					</section>

					<section
						className="product-form__card"
						aria-labelledby="section-media"
					>
						<h2 id="section-media" className="product-form__card-title">
							Product Media Gallery
						</h2>
						<p className="product-form__card-hint">
							Upload, reorder, replace, or delete images. The
							first image acts as the storefront cover.
						</p>
						<Controller
							control={control}
							name="images"
							render={({ field }) => (
								<ProductMediaManager
									images={field.value}
									onChange={field.onChange}
									disabled={isPending}
								/>
							)}
						/>
					</section>

					<section
						className="product-form__card"
						aria-labelledby="section-specs"
					>
						<div className="product-form__section-head">
							<div>
								<h2
									id="section-specs"
									className="product-form__card-title"
								>
									Technical Specifications
								</h2>
								<p className="product-form__card-hint">
									Add key attributes like Brand, Finish, Body
									Wood, or Frets.
								</p>
							</div>
							<Button
								type="button"
								variant="secondary"
								size="sm"
								onClick={() => append({ key: '', value: '' })}
							>
								<Plus size={15} aria-hidden="true" />
								<span>Add Spec</span>
							</Button>
						</div>

						{specFields.length === 0 ? (
							<p className="product-form__empty-specs">
								No technical specifications added yet.
							</p>
						) : (
							<ul className="specs-list">
								{specFields.map((field, index) => (
									<li key={field.id} className="specs-list__row">
										<input
											type="text"
											placeholder="Attribute (e.g. Brand)"
											aria-label={`Specification key ${index + 1}`}
											className="form-field__control"
											{...register(
												`specifications.${index}.key`,
											)}
										/>
										<input
											type="text"
											placeholder="Value (e.g. Fender)"
											aria-label={`Specification value ${index + 1}`}
											className="form-field__control"
											{...register(
												`specifications.${index}.value`,
											)}
										/>
										<button
											type="button"
											className="specs-list__remove"
											onClick={() => remove(index)}
											aria-label={`Remove specification ${index + 1}`}
										>
											<Trash2
												size={16}
												aria-hidden="true"
											/>
										</button>
									</li>
								))}
							</ul>
						)}
					</section>
				</div>

				<aside className="product-form__sidebar">
					<section
						className="product-form__card"
						aria-labelledby="section-taxonomy"
					>
						<h2
							id="section-taxonomy"
							className="product-form__card-title"
						>
							Categorization
						</h2>

						<div className="form-field">
							<label
								htmlFor="product-category"
								className="form-field__label"
							>
								Category *
							</label>
							<select
								id="product-category"
								required
								className="form-field__control"
								aria-invalid={
									errors.categoryId ? 'true' : 'false'
								}
								aria-describedby={
									errors.categoryId
										? 'product-category-error'
										: undefined
								}
								{...register('categoryId')}
							>
								<option value="">Select a category</option>
								{categories.map((category) => (
									<option
										key={category.id}
										value={category.id}
									>
										{category.name}
									</option>
								))}
							</select>
							{errors.categoryId && (
								<p
									id="product-category-error"
									className="form-field__error"
								>
									<AlertCircle size={14} aria-hidden="true" />
									<span>{errors.categoryId.message}</span>
								</p>
							)}
						</div>

						<div className="form-field">
							<label
								htmlFor="product-subcategory"
								className="form-field__label"
							>
								Subcategory (Optional)
							</label>
							<select
								id="product-subcategory"
								className="form-field__control"
								disabled={
									!selectedCategoryId ||
									subcategories.length === 0
								}
								{...register('subcategoryId')}
							>
								<option value="">
									{getSubcategoryPlaceholder(
										selectedCategoryId,
										subcategories.length,
									)}
								</option>
								{subcategories.map((sub) => (
									<option key={sub.id} value={sub.id}>
										{sub.name}
									</option>
								))}
							</select>
						</div>
					</section>

					<section
						className="product-form__card"
						aria-labelledby="section-publishing"
					>
						<h2
							id="section-publishing"
							className="product-form__card-title"
						>
							Status & Merchandising
						</h2>

						<Controller
							control={control}
							name="isActive"
							render={({ field }) => (
								<SwitchControl
									label="Active in Catalog"
									description="Visible and purchasable on the Armoniq storefront."
									checked={field.value}
									onChange={field.onChange}
									disabled={isPending}
								/>
							)}
						/>

						<Controller
							control={control}
							name="isFeatured"
							render={({ field }) => (
								<SwitchControl
									label="Featured Collection"
									description="Highlight this instrument on the homepage and curated showcases."
									checked={field.value}
									onChange={field.onChange}
									disabled={isPending}
								/>
							)}
						/>
					</section>
				</aside>
			</div>
		</form>
	);
}
