import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import {
	DataTable,
	type DataTableColumn,
} from '@/components/UI/DataTable/DataTable';

interface InstrumentRow {
	id: string;
	name: string;
	category: string;
	price: number;
}

const ROWS: InstrumentRow[] = [
	{ id: '1', name: 'Fender Stratocaster', category: 'Guitars', price: 1500 },
	{ id: '2', name: 'Yamaha P-145', category: 'Keyboards', price: 550 },
	{ id: '3', name: 'Shure SM7B', category: 'Microphones', price: 399 },
];

const COLUMNS: DataTableColumn<InstrumentRow>[] = [
	{
		id: 'name',
		header: 'Instrument',
		sortable: true,
		sortAccessor: (row) => row.name,
		cell: (row) => row.name,
	},
	{
		id: 'category',
		header: 'Category',
		sortable: true,
		sortAccessor: (row) => row.category,
		cell: (row) => row.category,
	},
	{
		id: 'price',
		header: 'Price',
		sortable: true,
		align: 'end',
		sortAccessor: (row) => row.price,
		cell: (row) => `$${row.price}`,
	},
];

describe('DataTable reusable system', () => {
	it('supports sorting, client-side search, reset, row selection, indeterminate select-all, and bulk actions', async () => {
		const user = userEvent.setup();
		const bulkSpy = vi.fn();

		render(
			<DataTable
				caption="Instruments catalog"
				data={ROWS}
				columns={COLUMNS}
				getRowId={(row) => row.id}
				searchable
				searchPlaceholder="Search instruments..."
				selectable
				pageSize={2}
				bulkActions={(ids, clear) => (
					<button
						type="button"
						onClick={() => {
							bulkSpy(ids);
							clear();
						}}
					>
						Archive Selected
					</button>
				)}
			/>,
		);

		// First page shows 2 rows
		expect(screen.getByText('Fender Stratocaster')).toBeInTheDocument();
		expect(screen.getByText('Yamaha P-145')).toBeInTheDocument();
		expect(screen.queryByText('Shure SM7B')).not.toBeInTheDocument();

		// Sort by Price ascending puts $399 first
		await user.click(screen.getByRole('button', { name: 'Price' }));
		expect(
			screen.getByText(/Sorted by Price, ascending/i),
		).toBeInTheDocument();
		expect(screen.getByText('Shure SM7B')).toBeInTheDocument();

		// Toggle Price descending puts $1500 first
		await user.click(screen.getByRole('button', { name: 'Price' }));
		expect(
			screen.getByText(/Sorted by Price, descending/i),
		).toBeInTheDocument();
		expect(screen.getByText('Fender Stratocaster')).toBeInTheDocument();

		// Select single row -> select-all checkbox becomes indeterminate & bulk bar appears
		await user.click(screen.getByLabelText('Select row 1'));
		const selectAll = screen.getByLabelText(
			'Select all visible rows',
		) as HTMLInputElement;
		expect(selectAll.indeterminate).toBe(true);
		expect(screen.getByText('1 row selected')).toBeInTheDocument();

		// Select all visible rows -> 2 rows selected -> trigger bulk action
		await user.click(selectAll);
		expect(screen.getByText('2 rows selected')).toBeInTheDocument();
		await user.click(
			screen.getByRole('button', { name: 'Archive Selected' }),
		);
		expect(bulkSpy).toHaveBeenCalledWith(['1', '2']);
		expect(screen.queryByText(/rows selected/i)).not.toBeInTheDocument();

		// Search filters rows & Reset clears search
		await user.type(
			screen.getByLabelText('Search instruments...'),
			'SM7B',
		);
		expect(screen.getByText('Shure SM7B')).toBeInTheDocument();
		expect(
			screen.queryByText('Fender Stratocaster'),
		).not.toBeInTheDocument();
		await user.click(screen.getByRole('button', { name: 'Reset' }));
		expect(screen.getByText('Fender Stratocaster')).toBeInTheDocument();
	});

	it('renders loading, error with retry, and empty states cleanly', async () => {
		const user = userEvent.setup();
		const retrySpy = vi.fn();

		const { rerender } = render(
			<DataTable
				caption="Audit logs"
				data={[]}
				columns={COLUMNS}
				getRowId={(row) => row.id}
				isLoading
			/>,
		);
		expect(
			screen.getByRole('status', { name: 'Loading Audit logs' }),
		).toBeInTheDocument();

		rerender(
			<DataTable
				caption="Audit logs"
				data={[]}
				columns={COLUMNS}
				getRowId={(row) => row.id}
				isError
				onRetry={retrySpy}
			/>,
		);
		expect(screen.getByText(/Unable to load Audit logs/i)).toBeInTheDocument();
		await user.click(screen.getByRole('button', { name: /Retry/i }));
		expect(retrySpy).toHaveBeenCalledTimes(1);

		rerender(
			<DataTable
				caption="Audit logs"
				data={[]}
				columns={COLUMNS}
				getRowId={(row) => row.id}
				emptyTitle="No audit logs"
				emptyDescription="Nothing recorded yet."
			/>,
		);
		expect(screen.getByText('No audit logs')).toBeInTheDocument();
	});
});
