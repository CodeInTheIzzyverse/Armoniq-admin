'use client';

import {
	forwardRef,
	useId,
	type InputHTMLAttributes,
	type ReactNode,
	type SelectHTMLAttributes,
	type TextareaHTMLAttributes,
} from 'react';
import './FormField.scss';

export interface FormFieldProps {
	id?: string;
	label: string;
	required?: boolean;
	hint?: string;
	error?: string;
	children: (props: {
		id: string;
		ariaInvalid: 'true' | 'false';
		ariaDescribedBy?: string;
	}) => ReactNode;
}

export function FormField({
	id: providedId,
	label,
	required = false,
	hint,
	error,
	children,
}: FormFieldProps) {
	const autoId = useId();
	const id = providedId ?? autoId;
	const hintId = `${id}-hint`;
	const errorId = `${id}-error`;

	const describedByIds = [
		hint ? hintId : null,
		error ? errorId : null,
	].filter(Boolean);

	return (
		<div className="ui-field">
			<label htmlFor={id} className="ui-field__label">
				<span>{label}</span>
				{required && (
					<span className="ui-field__required" aria-hidden="true">
						*
					</span>
				)}
			</label>

			{children({
				id,
				ariaInvalid: error ? 'true' : 'false',
				ariaDescribedBy:
					describedByIds.length > 0
						? describedByIds.join(' ')
						: undefined,
			})}

			{hint && !error && (
				<span id={hintId} className="ui-field__hint">
					{hint}
				</span>
			)}

			{error && (
				<span id={errorId} className="ui-field__error">
					{error}
				</span>
			)}
		</div>
	);
}

export interface TextInputProps
	extends Omit<InputHTMLAttributes<HTMLInputElement>, 'id'> {
	id?: string;
	label: string;
	hint?: string;
	error?: string;
}

export const TextInput = forwardRef<HTMLInputElement, TextInputProps>(
	function TextInput(
		{ id, label, hint, error, required, className = '', ...rest },
		ref,
	) {
		return (
			<FormField
				id={id}
				label={label}
				required={required}
				hint={hint}
				error={error}
			>
				{({ id: fieldId, ariaInvalid, ariaDescribedBy }) => (
					<input
						ref={ref}
						id={fieldId}
						required={required}
						aria-invalid={ariaInvalid}
						aria-describedby={ariaDescribedBy}
						className={`ui-field__control ${className}`.trim()}
						{...rest}
					/>
				)}
			</FormField>
		);
	},
);

export interface SelectOption {
	value: string;
	label: string;
	disabled?: boolean;
}

export interface SelectFieldProps
	extends Omit<SelectHTMLAttributes<HTMLSelectElement>, 'id'> {
	id?: string;
	label: string;
	hint?: string;
	error?: string;
	options: readonly SelectOption[];
	placeholder?: string;
}

export const SelectField = forwardRef<HTMLSelectElement, SelectFieldProps>(
	function SelectField(
		{
			id,
			label,
			hint,
			error,
			required,
			options,
			placeholder,
			className = '',
			...rest
		},
		ref,
	) {
		return (
			<FormField
				id={id}
				label={label}
				required={required}
				hint={hint}
				error={error}
			>
				{({ id: fieldId, ariaInvalid, ariaDescribedBy }) => (
					<select
						ref={ref}
						id={fieldId}
						required={required}
						aria-invalid={ariaInvalid}
						aria-describedby={ariaDescribedBy}
						className={`ui-field__control ui-field__control--select ${className}`.trim()}
						{...rest}
					>
						{placeholder && <option value="">{placeholder}</option>}
						{options.map((option) => (
							<option
								key={option.value}
								value={option.value}
								disabled={option.disabled}
							>
								{option.label}
							</option>
						))}
					</select>
				)}
			</FormField>
		);
	},
);

export interface TextareaFieldProps
	extends Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'id'> {
	id?: string;
	label: string;
	hint?: string;
	error?: string;
}

export const TextareaField = forwardRef<
	HTMLTextAreaElement,
	TextareaFieldProps
>(function TextareaField(
	{ id, label, hint, error, required, className = '', ...rest },
	ref,
) {
	return (
		<FormField
			id={id}
			label={label}
			required={required}
			hint={hint}
			error={error}
		>
			{({ id: fieldId, ariaInvalid, ariaDescribedBy }) => (
				<textarea
					ref={ref}
					id={fieldId}
					required={required}
					aria-invalid={ariaInvalid}
					aria-describedby={ariaDescribedBy}
					className={`ui-field__control ui-field__control--textarea ${className}`.trim()}
					{...rest}
				/>
			)}
		</FormField>
	);
});
