import { useRef } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { AsyncContentState } from '@/components/UI/WidgetState/WidgetState';
import { useDialogModal } from '@/hooks/useDialogModal';

function DialogHookHarness({
	open,
	onClose,
	dismissDisabled = false,
}: {
	open: boolean;
	onClose: () => void;
	dismissDisabled?: boolean;
}) {
	const dialogRef = useRef<HTMLDialogElement>(null);
	useDialogModal({ dialogRef, open, onClose, dismissDisabled });
	return (
		<dialog ref={dialogRef} aria-label="Sample modal">
			<div data-testid="modal-inner">Modal Body</div>
		</dialog>
	);
}

describe('useDialogModal hook & AsyncContentState primitive', () => {
	it('opens/closes dialog safely in JSDOM and dismisses on backdrop click unless locked', () => {
		const onClose = vi.fn();
		const { rerender } = render(
			<DialogHookHarness open={true} onClose={onClose} />,
		);

		const dialog = screen.getByRole('dialog', { hidden: true });
		expect(dialog).toHaveAttribute('open');

		// Clicking inner element should NOT dismiss
		fireEvent.click(screen.getByTestId('modal-inner'));
		expect(onClose).not.toHaveBeenCalled();

		// Clicking backdrop (dialog element itself) dismisses
		fireEvent.click(dialog);
		expect(onClose).toHaveBeenCalledTimes(1);

		// When dismissDisabled is true, backdrop click does NOT dismiss
		onClose.mockClear();
		rerender(
			<DialogHookHarness
				open={true}
				onClose={onClose}
				dismissDisabled={true}
			/>,
		);
		fireEvent.click(dialog);
		expect(onClose).not.toHaveBeenCalled();

		// Closing removes open attribute cleanly
		rerender(<DialogHookHarness open={false} onClose={onClose} />);
		expect(dialog).not.toHaveAttribute('open');
	});

	it('renders loading, error with retry, empty, and content states cleanly in AsyncContentState', async () => {
		const user = userEvent.setup();
		const onRetry = vi.fn();

		const { rerender } = render(
			<AsyncContentState
				isLoading={true}
				isError={false}
				isEmpty={false}
				loadingVariant="table"
				loadingLabel="Loading items"
				errorTitle="Load failed"
				errorMessage="Network error"
				onRetry={onRetry}
				emptyTitle="No records"
				emptyDescription="Nothing to display yet."
				surfaceClassName="test-surface"
			>
				<p>Loaded Content</p>
			</AsyncContentState>,
		);

		expect(
			screen.getByRole('status', { name: 'Loading items' }),
		).toBeInTheDocument();

		rerender(
			<AsyncContentState
				isLoading={false}
				isError={true}
				isEmpty={false}
				loadingLabel="Loading items"
				errorTitle="Load failed"
				errorMessage="Network error"
				onRetry={onRetry}
				emptyTitle="No records"
				emptyDescription="Nothing to display yet."
			>
				<p>Loaded Content</p>
			</AsyncContentState>,
		);

		expect(screen.getByRole('alert')).toHaveTextContent('Load failed');
		await user.click(screen.getByRole('button', { name: /Retry/i }));
		expect(onRetry).toHaveBeenCalledTimes(1);

		rerender(
			<AsyncContentState
				isLoading={false}
				isError={false}
				isEmpty={true}
				loadingLabel="Loading items"
				errorTitle="Load failed"
				errorMessage="Network error"
				emptyTitle="No records"
				emptyDescription="Nothing to display yet."
			>
				<p>Loaded Content</p>
			</AsyncContentState>,
		);

		expect(screen.getByText('No records')).toBeInTheDocument();

		rerender(
			<AsyncContentState
				isLoading={false}
				isError={false}
				isEmpty={false}
				loadingLabel="Loading items"
				errorTitle="Load failed"
				errorMessage="Network error"
				emptyTitle="No records"
				emptyDescription="Nothing to display yet."
			>
				<p>Loaded Content</p>
			</AsyncContentState>,
		);

		expect(screen.getByText('Loaded Content')).toBeInTheDocument();
	});
});
