import { ChevronLeft, ChevronRight } from 'lucide-react';
import './Pagination.scss';

export interface PaginationProps {
	page: number;
	totalPages: number;
	totalItems: number;
	limit: number;
	onPageChange: (page: number) => void;
}

function buildPageNumbers(current: number, total: number): number[] {
	if (total <= 5) {
		return Array.from({ length: total }, (_, index) => index + 1);
	}
	const start = Math.max(1, Math.min(current - 2, total - 4));
	return Array.from({ length: 5 }, (_, index) => start + index);
}

export function Pagination({
	page,
	totalPages,
	totalItems,
	limit,
	onPageChange,
}: PaginationProps) {
	if (totalItems === 0) {
		return null;
	}

	const start = (page - 1) * limit + 1;
	const end = Math.min(page * limit, totalItems);
	const pages = buildPageNumbers(page, Math.max(1, totalPages));

	return (
		<nav className="ui-pagination" aria-label="Pagination">
			<p className="ui-pagination__summary">
				Showing{' '}
				<strong className="font-mono">
					{start}–{end}
				</strong>{' '}
				of <strong className="font-mono">{totalItems}</strong>
			</p>

			<div className="ui-pagination__controls">
				<button
					type="button"
					className="ui-pagination__btn"
					onClick={() => onPageChange(page - 1)}
					disabled={page <= 1}
					aria-label="Previous page"
				>
					<ChevronLeft size={16} aria-hidden="true" />
					<span className="ui-pagination__nav-text">Prev</span>
				</button>

				<div className="ui-pagination__pages">
					{pages.map((pageNum) => (
						<button
							key={pageNum}
							type="button"
							className={`ui-pagination__page ${
								pageNum === page
									? 'ui-pagination__page--active'
									: ''
							}`}
							aria-current={pageNum === page ? 'page' : undefined}
							onClick={() => onPageChange(pageNum)}
						>
							{pageNum}
						</button>
					))}
				</div>

				<button
					type="button"
					className="ui-pagination__btn"
					onClick={() => onPageChange(page + 1)}
					disabled={page >= totalPages}
					aria-label="Next page"
				>
					<span className="ui-pagination__nav-text">Next</span>
					<ChevronRight size={16} aria-hidden="true" />
				</button>
			</div>
		</nav>
	);
}
