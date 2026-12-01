import { useId } from 'react';
import './SwitchControl.scss';

export interface SwitchControlProps {
	label: string;
	description?: string;
	checked: boolean;
	onChange: (checked: boolean) => void;
	disabled?: boolean;
	id?: string;
	name?: string;
}

export function SwitchControl({
	label,
	description,
	checked,
	onChange,
	disabled = false,
	id,
	name,
}: SwitchControlProps) {
	const autoId = useId();
	const inputId = id ?? autoId;
	const descId = description ? `${inputId}-desc` : undefined;
	const switchAttr = { switch: '' } as Record<string, string>;

	return (
		<label
			htmlFor={inputId}
			className={`switch-control ${disabled ? 'switch-control--disabled' : ''}`}
		>
			<div className="switch-control__copy">
				<span className="switch-control__label">{label}</span>
				{description && (
					<span id={descId} className="switch-control__desc">
						{description}
					</span>
				)}
			</div>
			<input
				id={inputId}
				name={name}
				type="checkbox"
				className="switch-control__input"
				checked={checked}
				disabled={disabled}
				aria-describedby={descId}
				onChange={(event) => onChange(event.target.checked)}
				{...switchAttr}
			/>
		</label>
	);
}
