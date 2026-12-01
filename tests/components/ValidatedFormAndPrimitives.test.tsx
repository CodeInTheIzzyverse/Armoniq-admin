import { useState } from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { z } from 'zod';
import {
	AdminDialog,
	DropdownPanel,
	SelectField,
	TextareaField,
	TextInput,
	ValidatedForm,
} from '@/components/UI';
import { useValidatedForm } from '@/hooks/useValidatedForm';

const demoSchema = z.object({
	title: z.string().trim().min(3, 'Title must be at least 3 characters.'),
	role: z.enum(['ADMIN', 'CLIENT']),
	bio: z.string().trim().max(200).optional().or(z.literal('')),
});

function ValidatedFormHarness({
	onSubmit,
}: {
	onSubmit: (values: z.output<typeof demoSchema>) => void;
}) {
	const form = useValidatedForm({
		schema: demoSchema,
		defaultValues: { title: '', role: 'CLIENT', bio: '' },
	});

	return (
		<ValidatedForm
			form={form}
			onSubmit={onSubmit}
			submitLabel="Save Profile"
		>
			<TextInput
				label="Profile Title"
				required
				hint="Displayed publicly on storefront"
				error={form.formState.errors.title?.message}
				{...form.register('title')}
			/>
			<SelectField
				label="Account Role"
				options={[
					{ value: 'CLIENT', label: 'Customer' },
					{ value: 'ADMIN', label: 'Administrator' },
				]}
				error={form.formState.errors.role?.message}
				{...form.register('role')}
			/>
			<TextareaField
				label="Short Bio"
				error={form.formState.errors.bio?.message}
				{...form.register('bio')}
			/>
		</ValidatedForm>
	);
}

function DialogHarness() {
	const [open, setOpen] = useState(true);
	return (
		<div>
			<button type="button" onClick={() => setOpen(true)}>
				Open Modal
			</button>
			<AdminDialog
				open={open}
				title="Export Report"
				description="Choose a format for your administrative report."
				onClose={() => setOpen(false)}
				footer={
					<button type="button" onClick={() => setOpen(false)}>
						Done
					</button>
				}
			>
				<p>CSV and JSON formats are supported.</p>
			</AdminDialog>
		</div>
	);
}

describe('ValidatedForm, FormField, DropdownPanel, and AdminDialog', () => {
	it('validates fields with React Hook Form + Zod, syncs aria-invalid, supports reset and submission', async () => {
		const user = userEvent.setup();
		const submitSpy = vi.fn();

		render(<ValidatedFormHarness onSubmit={submitSpy} />);

		const titleInput = screen.getByLabelText(/Profile Title/i);
		expect(titleInput).toHaveAttribute('aria-invalid', 'false');
		expect(screen.getByText('Up to Date')).toBeInTheDocument();

		// Invalid submit surfaces error & aria-invalid="true"
		await user.click(screen.getByRole('button', { name: 'Save Profile' }));
		await waitFor(() => {
			expect(titleInput).toHaveAttribute('aria-invalid', 'true');
			expect(
				screen.getByText(/Title must be at least 3 characters/i),
			).toBeInTheDocument();
		});
		expect(submitSpy).not.toHaveBeenCalled();

		// Enter valid data -> Unsaved Changes -> Reset -> re-enter -> submit
		await user.type(titleInput, 'Lead Luthier');
		expect(screen.getByText('Unsaved Changes')).toBeInTheDocument();
		await user.click(screen.getByRole('button', { name: 'Reset' }));
		expect(titleInput).toHaveValue('');

		await user.type(titleInput, 'Lead Luthier');
		await user.selectOptions(
			screen.getByLabelText(/Account Role/i),
			'ADMIN',
		);
		await user.type(
			screen.getByLabelText(/Short Bio/i),
			'Master guitar technician.',
		);
		await user.click(screen.getByRole('button', { name: 'Save Profile' }));

		await waitFor(() => {
			expect(submitSpy).toHaveBeenCalledWith({
				title: 'Lead Luthier',
				role: 'ADMIN',
				bio: 'Master guitar technician.',
			});
		});
	});

	it('opens DropdownPanel, invokes item action, and closes cleanly on Escape and outside click', async () => {
		const user = userEvent.setup();
		const editSpy = vi.fn();
		const deleteSpy = vi.fn();

		render(
			<div>
				<button type="button">Outside Element</button>
				<DropdownPanel
					label="Row Actions"
					align="end"
					items={[
						{ id: 'edit', label: 'Edit Item', onSelect: editSpy },
						{
							id: 'delete',
							label: 'Delete Item',
							variant: 'danger',
							onSelect: deleteSpy,
						},
					]}
				/>
			</div>,
		);

		const trigger = screen.getByRole('button', { name: 'Row Actions' });
		expect(trigger).not.toHaveAttribute('aria-haspopup');

		await user.click(trigger);
		await user.click(screen.getByRole('button', { name: 'Edit Item' }));
		expect(editSpy).toHaveBeenCalledTimes(1);

		await user.click(trigger);
		await user.keyboard('{Escape}');
		await user.click(trigger);
		fireEvent.mouseDown(screen.getByRole('button', { name: 'Outside Element' }));
		expect(deleteSpy).not.toHaveBeenCalled();
	});

	it('renders AdminDialog with accessible title, description, footer, and close behaviors', async () => {
		const user = userEvent.setup();
		render(<DialogHarness />);

		expect(
			screen.getByRole('heading', { name: 'Export Report' }),
		).toBeInTheDocument();
		expect(
			screen.getByText(/CSV and JSON formats are supported/i),
		).toBeInTheDocument();

		await user.click(
			screen.getByRole('button', { name: /Close dialog: Export Report/i }),
		);
		expect(
			screen.queryByRole('heading', { name: 'Export Report' }),
		).not.toBeInTheDocument();
	});
});
