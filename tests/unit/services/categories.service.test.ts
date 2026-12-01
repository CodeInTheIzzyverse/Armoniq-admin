import { afterEach, describe, expect, it, vi } from 'vitest';
import { API_ENDPOINTS } from '@/constants/routes';
import { categoriesService } from '@/services/api/categories.service';
import { httpClient } from '@/services/api/http-client';

describe('categoriesService', () => {
	afterEach(() => {
		vi.restoreAllMocks();
	});

	it('calls every category and subcategory endpoint with exact paths and payloads', async () => {
		const getSpy = vi
			.spyOn(httpClient, 'get')
			.mockResolvedValue({ data: [] });
		const postSpy = vi
			.spyOn(httpClient, 'post')
			.mockResolvedValue({ data: { id: '1', name: 'Drums' } });
		const patchSpy = vi
			.spyOn(httpClient, 'patch')
			.mockResolvedValue({ data: { id: '1', name: 'Drums Updated' } });
		const deleteSpy = vi
			.spyOn(httpClient, 'delete')
			.mockResolvedValue({ data: { message: 'Deleted' } });

		await categoriesService.listCategories();
		expect(getSpy).toHaveBeenCalledWith(API_ENDPOINTS.CATEGORIES, {
			params: { activeOnly: false },
		});

		await categoriesService.getCategoryById('cat-1');
		expect(getSpy).toHaveBeenCalledWith('/categories/cat-1');

		await categoriesService.createCategory({ name: 'Drums' });
		expect(postSpy).toHaveBeenCalledWith(API_ENDPOINTS.CATEGORIES, {
			name: 'Drums',
		});

		await categoriesService.updateCategory('cat-1', { isActive: false });
		expect(patchSpy).toHaveBeenCalledWith('/categories/cat-1', {
			isActive: false,
		});

		await categoriesService.deleteCategory('cat-1');
		expect(deleteSpy).toHaveBeenCalledWith('/categories/cat-1');

		await categoriesService.listAllSubcategories();
		expect(getSpy).toHaveBeenCalledWith(API_ENDPOINTS.SUBCATEGORIES_ALL);

		await categoriesService.createSubcategory({
			name: 'Acoustic Drums',
			categoryId: 'cat-1',
		});
		expect(postSpy).toHaveBeenCalledWith('/categories/subcategories', {
			name: 'Acoustic Drums',
			categoryId: 'cat-1',
		});

		await categoriesService.updateSubcategory('sub-1', {
			categoryId: 'cat-2',
		});
		expect(patchSpy).toHaveBeenCalledWith(
			'/categories/subcategories/sub-1',
			{ categoryId: 'cat-2' },
		);

		await categoriesService.deleteSubcategory('sub-1');
		expect(deleteSpy).toHaveBeenCalledWith(
			'/categories/subcategories/sub-1',
		);
	});
});
