'use client';

import { useState, type ReactNode } from 'react';
import { RotateCcw, Save } from 'lucide-react';
import {
	FormProvider,
	type FieldValues,
	type UseFormReturn,
} from 'react-hook-form';
import { Button } from '@/components/UI/Button/Button';
import { StatusBadge } from '@/components/UI/StatusBadge/StatusBadge';
import './ValidatedForm.scss';

export interface ValidatedFormProps<TValues extends FieldValues> {
	form: UseFormReturn<TValues>;
	onSubmit: (values: TValues) => Promise<void> | void;
	children: ReactNode;
	submitLabel?: string;
	resetLabel?: string;
	showDirtyBadge?: boolean;
	showFooterActions?: boolean;
	isSubmitting?: boolean;
	className?: string;
}

export function ValidatedForm<TValues extends FieldValues>({
	form,
	onSubmit,
	children,
	submitLabel = 'Save Changes',
	resetLabel = 'Reset',
	showDirtyBadge = true,
	showFooterActions = true,
	isSubmitting = false,
	className = '',
}: ValidatedFormProps<TValues>) {
	const [announcement, setAnnouncement] = useState('');
	const {
		handleSubmit,
		reset,
		formState: { isDirty, isSubmitting: formSubmitting },
	} = form;

	const busy = isSubmitting || formSubmitting;

	const handleValid = async (values: TValues) => {
		setAnnouncement('');
		await onSubmit(values);
	};

	const handleInvalid = () => {
		setAnnouncement(
			'Please correct the highlighted validation errors before submitting.',
		);
	};

	return (
		<FormProvider {...form}>
			<form
				className={`ui-validated-form ${className}`.trim()}
				onSubmit={handleSubmit(handleValid, handleInvalid)}
				noValidate
			>
				<div className="visually-hidden" aria-live="polite">
					{announcement}
				</div>

				<div className="ui-validated-form__body">{children}</div>

				{showFooterActions && (
					<footer className="ui-validated-form__footer">
						<div className="ui-validated-form__state">
							{showDirtyBadge && (
								<StatusBadge
									label={
										isDirty
											? 'Unsaved Changes'
											: 'Up to Date'
									}
									tone={isDirty ? 'warning' : 'success'}
								/>
							)}
						</div>

						<div className="ui-validated-form__actions">
							{isDirty && (
								<Button
									type="button"
									variant="ghost"
									size="sm"
									disabled={busy}
									onClick={() => {
										reset();
										setAnnouncement(
											'Form changes discarded.',
										);
									}}
								>
									<RotateCcw size={14} aria-hidden="true" />
									<span>{resetLabel}</span>
								</Button>
							)}
							<Button
								type="submit"
								variant="primary"
								size="sm"
								loading={busy}
							>
								<Save size={14} aria-hidden="true" />
								<span>{submitLabel}</span>
							</Button>
						</div>
					</footer>
				)}
			</form>
		</FormProvider>
	);
}
