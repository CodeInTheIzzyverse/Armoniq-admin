'use client';

import {
	useEffect,
	useId,
	useMemo,
	useRef,
	useState,
	type ReactNode,
} from 'react';
import {
	ArrowDown,
	ArrowUp,
	ArrowUpDown,
	FilterX,
	Search,
	Table2,
} from 'lucide-react';
import { Pagination } from '@/components/UI/Pagination/Pagination';
import {
	WidgetEmpty,
	WidgetError,
	WidgetSkeleton,
} from '@/components/UI/WidgetState/WidgetState';
import './DataTable.scss';

export type DataTableSortDirection = 'asc' | 'desc';

export interface DataTableColumn<T> {
	id: string;
	header: string;
	sortable?: boolean;
	isRowHeader?: boolean;
	align?: 'start' | 'end' | 'center';
	sortAccessor?: (row: T) => string | number;
	cell: (row: T) => ReactNode;
}

export interface DataTableProps<T> {
	caption: string;
	data: readonly T[];
	columns: readonly DataTableColumn<T>[];
	getRowId: (row: T) => string;
	// Search & Filtering
	searchable?: boolean;
	searchPlaceholder?: string;
	searchValue?: string;
	onSearchChange?: (value: string) => void;
	searchMatcher?: (row: T, query: string) => boolean;
	filterControls?: ReactNode;
	onResetFilters?: () => void;
	hasActiveFilters?: boolean;
	// Sorting (controlled or uncontrolled)
	sortBy?: string;
	sortDirection?: DataTableSortDirection;
	onSortChange?: (columnId: string, direction: DataTableSortDirection) => void;
	// Row Selection & Bulk Actions
	selectable?: boolean;
	selectedIds?: readonly string[];
	onSelectionChange?: (ids: string[]) => void;
	bulkActions?: (selectedIds: readonly string[], clearSelection: () => void) => ReactNode;
	// Pagination (controlled or client-side)
	page?: number;
	pageSize?: number;
	totalItems?: number;
	onPageChange?: (page: number) => void;
	// States
	isLoading?: boolean;
	isError?: boolean;
	onRetry?: () => void;
	emptyTitle?: string;
	emptyDescription?: string;
}

const COLLATOR = new Intl.Collator(undefined, {
	numeric: true,
	sensitivity: 'base',
});

export function DataTable<T>({
	caption,
	data,
	columns,
	getRowId,
	searchable = false,
	searchPlaceholder = 'Search records...',
	searchValue,
	onSearchChange,
	searchMatcher,
	filterControls,
	onResetFilters,
	hasActiveFilters = false,
	sortBy: controlledSortBy,
	sortDirection: controlledSortDir,
	onSortChange,
	selectable = false,
	selectedIds: controlledSelectedIds,
	onSelectionChange,
	bulkActions,
	page: controlledPage,
	pageSize = 10,
	totalItems,
	onPageChange,
	isLoading = false,
	isError = false,
	onRetry,
	emptyTitle = 'No records found',
	emptyDescription = 'Try adjusting your search or filter criteria.',
}: DataTableProps<T>) {
	const captionId = useId();
	const selectAllRef = useRef<HTMLInputElement>(null);

	const [internalSearch, setInternalSearch] = useState('');
	const [internalSortBy, setInternalSortBy] = useState<string>('');
	const [internalSortDir, setInternalSortDir] =
		useState<DataTableSortDirection>('asc');
	const [internalPage, setInternalPage] = useState(1);
	const [internalSelected, setInternalSelected] = useState<string[]>([]);
	const [sortAnnouncement, setSortAnnouncement] = useState('');

	const activeSearch = searchValue ?? internalSearch;
	const activeSortBy = controlledSortBy ?? internalSortBy;
	const activeSortDir = controlledSortDir ?? internalSortDir;
	const activePage = controlledPage ?? internalPage;
	const activeSelected = useMemo(
		() => controlledSelectedIds ?? internalSelected,
		[controlledSelectedIds, internalSelected],
	);

	const setSelected = (nextIds: string[]) => {
		if (onSelectionChange) {
			onSelectionChange(nextIds);
		} else {
			setInternalSelected(nextIds);
		}
	};

	const setPage = (nextPage: number) => {
		if (onPageChange) {
			onPageChange(nextPage);
		} else {
			setInternalPage(nextPage);
		}
	};

	const processedRows = useMemo(() => {
		let rows = [...data];

		// Client-side search when uncontrolled
		if (!onSearchChange && activeSearch.trim()) {
			const needle = activeSearch.trim().toLowerCase();
			rows = rows.filter((row) => {
				if (searchMatcher) {
					return searchMatcher(row, needle);
				}
				return columns.some((col) => {
					const raw = col.sortAccessor?.(row);
					return raw !== undefined
						? String(raw).toLowerCase().includes(needle)
						: false;
				});
			});
		}

		// Client-side sort when uncontrolled
		if (!onSortChange && activeSortBy) {
			const column = columns.find((col) => col.id === activeSortBy);
			if (column?.sortAccessor) {
				const factor = activeSortDir === 'asc' ? 1 : -1;
				rows.sort((a, b) => {
					const valA = column.sortAccessor!(a);
					const valB = column.sortAccessor!(b);
					if (typeof valA === 'number' && typeof valB === 'number') {
						return factor * (valA - valB);
					}
					return (
						factor * COLLATOR.compare(String(valA), String(valB))
					);
				});
			}
		}

		return rows;
	}, [
		data,
		onSearchChange,
		activeSearch,
		searchMatcher,
		columns,
		onSortChange,
		activeSortBy,
		activeSortDir,
	]);

	const effectiveTotal = totalItems ?? processedRows.length;
	const totalPages = Math.max(1, Math.ceil(effectiveTotal / pageSize));
	const safePage = Math.min(activePage, totalPages);

	const visibleRows = useMemo(() => {
		if (totalItems !== undefined) {
			return processedRows;
		}
		const start = (safePage - 1) * pageSize;
		return processedRows.slice(start, start + pageSize);
	}, [processedRows, totalItems, safePage, pageSize]);

	const visibleIds = useMemo(
		() => visibleRows.map((row) => getRowId(row)),
		[visibleRows, getRowId],
	);
	const selectedSet = useMemo(() => new Set(activeSelected), [activeSelected]);
	const allVisibleSelected =
		visibleIds.length > 0 && visibleIds.every((id) => selectedSet.has(id));
	const someVisibleSelected =
		!allVisibleSelected && visibleIds.some((id) => selectedSet.has(id));

	useEffect(() => {
		if (selectAllRef.current) {
			selectAllRef.current.indeterminate = someVisibleSelected;
		}
	}, [someVisibleSelected]);

	const handleSortClick = (column: DataTableColumn<T>) => {
		const nextDir: DataTableSortDirection =
			activeSortBy === column.id && activeSortDir === 'asc'
				? 'desc'
				: 'asc';
		if (onSortChange) {
			onSortChange(column.id, nextDir);
		} else {
			setInternalSortBy(column.id);
			setInternalSortDir(nextDir);
		}
		setSortAnnouncement(
			`Sorted by ${column.header}, ${nextDir === 'asc' ? 'ascending' : 'descending'}.`,
		);
	};

	const handleToggleAllVisible = () => {
		if (allVisibleSelected) {
			setSelected(
				activeSelected.filter((id) => !visibleIds.includes(id)),
			);
		} else {
			const next = new Set(activeSelected);
			for (const id of visibleIds) {
				next.add(id);
			}
			setSelected([...next]);
		}
	};

	const handleToggleRow = (id: string) => {
		if (selectedSet.has(id)) {
			setSelected(activeSelected.filter((item) => item !== id));
		} else {
			setSelected([...activeSelected, id]);
		}
	};

	const showToolbar = Boolean(
		searchable || filterControls || (hasActiveFilters && onResetFilters),
	);

	return (
		<div className="ui-data-table-root">
			<div className="ui-data-table__live-status" role="status">
				{sortAnnouncement}
			</div>

			{showToolbar && (
				<div className="ui-data-table__toolbar">
					{searchable && (
						<div className="ui-data-table__search">
							<Search
								size={15}
								className="ui-data-table__search-icon"
								aria-hidden="true"
							/>
							<input
								type="search"
								aria-label={searchPlaceholder}
								className="ui-data-table__search-input"
								placeholder={searchPlaceholder}
								value={activeSearch}
								onChange={(event) => {
									const next = event.target.value;
									if (onSearchChange) {
										onSearchChange(next);
									} else {
										setInternalSearch(next);
									}
									setPage(1);
								}}
							/>
						</div>
					)}

					<div className="ui-data-table__filters">
						{filterControls}
						{(hasActiveFilters || activeSearch.trim()) &&
							(onResetFilters || !onSearchChange) && (
								<button
									type="button"
									className="ui-data-table__reset-btn"
									onClick={() => {
										setInternalSearch('');
										setPage(1);
										onResetFilters?.();
									}}
								>
									<FilterX size={14} aria-hidden="true" />
									<span>Reset</span>
								</button>
							)}
					</div>
				</div>
			)}

			{selectable && activeSelected.length > 0 && (
				<div
					className="ui-data-table__selection-bar"
					role="region"
					aria-label="Bulk selection actions"
				>
					<span className="ui-data-table__selection-count font-mono">
						{activeSelected.length}{' '}
						{activeSelected.length === 1 ? 'row' : 'rows'} selected
					</span>
					<div className="ui-data-table__bulk-actions">
						{bulkActions?.(activeSelected, () => setSelected([]))}
						<button
							type="button"
							className="ui-data-table__clear-selection"
							onClick={() => setSelected([])}
						>
							Clear selection
						</button>
					</div>
				</div>
			)}

			{isLoading ? (
				<div className="ui-data-table__surface">
					<WidgetSkeleton
						variant="table"
						label={`Loading ${caption}`}
					/>
				</div>
			) : isError ? (
				<div className="ui-data-table__surface">
					<WidgetError
						title={`Unable to load ${caption}`}
						message="An error occurred while fetching table records."
						onRetry={onRetry}
					/>
				</div>
			) : visibleRows.length === 0 ? (
				<div className="ui-data-table__surface">
					<WidgetEmpty
						title={emptyTitle}
						description={emptyDescription}
						icon={<Table2 size={22} />}
					/>
				</div>
			) : (
				<>
					<div
						tabIndex={0}
						role="region"
						aria-labelledby={captionId}
						className="ui-data-table__wrapper"
					>
						<table className="ui-data-table">
							<caption id={captionId} className="visually-hidden">
								{caption}
							</caption>
							<thead>
								<tr>
									{selectable && (
										<th
											scope="col"
											className="ui-data-table__check-col"
										>
											<input
												ref={selectAllRef}
												type="checkbox"
												aria-label="Select all visible rows"
												checked={allVisibleSelected}
												onChange={
													handleToggleAllVisible
												}
											/>
										</th>
									)}
									{columns.map((column) => {
										const isActive =
											activeSortBy === column.id;
										const ariaSort =
											column.sortable && isActive
												? activeSortDir === 'asc'
													? 'ascending'
													: 'descending'
												: undefined;
										const ariaDescriptionAttr = {
											'aria-description': 'Sortable',
										} as Record<string, string>;

										return (
											<th
												key={column.id}
												scope="col"
												aria-sort={ariaSort}
												className={
													column.align
														? `ui-data-table__align-${column.align}`
														: undefined
												}
											>
												{column.sortable ? (
													<button
														type="button"
														className="ui-data-table__sort-btn"
														{...ariaDescriptionAttr}
														onClick={() =>
															handleSortClick(
																column,
															)
														}
													>
														<span>
															{column.header}
														</span>
														<span
															className="ui-data-table__sort-icon"
															aria-hidden="true"
														>
															{isActive ? (
																activeSortDir ===
																'asc' ? (
																	<ArrowUp
																		size={
																			14
																		}
																	/>
																) : (
																	<ArrowDown
																		size={
																			14
																		}
																	/>
																)
															) : (
																<ArrowUpDown
																	size={14}
																/>
															)}
														</span>
													</button>
												) : (
													column.header
												)}
											</th>
										);
									})}
								</tr>
							</thead>
							<tbody>
								{visibleRows.map((row) => {
									const rowId = getRowId(row);
									const isSelected = selectedSet.has(rowId);

									return (
										<tr
											key={rowId}
											className={
												isSelected
													? 'ui-data-table__row--selected'
													: undefined
											}
										>
											{selectable && (
												<td
													className="ui-data-table__check-col"
													data-label="Select"
												>
													<input
														type="checkbox"
														aria-label={`Select row ${rowId}`}
														checked={isSelected}
														onChange={() =>
															handleToggleRow(
																rowId,
															)
														}
													/>
												</td>
											)}
											{columns.map((column, colIndex) => {
												const content =
													column.cell(row);
												const isHeader =
													column.isRowHeader ??
													colIndex === 0;
												const alignClass = column.align
													? `ui-data-table__align-${column.align}`
													: undefined;

												if (isHeader) {
													return (
														<th
															key={column.id}
															scope="row"
															className={
																alignClass
															}
														>
															{content}
														</th>
													);
												}

												return (
													<td
														key={column.id}
														data-label={
															column.header
														}
														className={alignClass}
													>
														{content}
													</td>
												);
											})}
										</tr>
									);
								})}
							</tbody>
						</table>
					</div>

					<Pagination
						page={safePage}
						totalPages={totalPages}
						totalItems={effectiveTotal}
						limit={pageSize}
						onPageChange={setPage}
					/>
				</>
			)}
		</div>
	);
}
