import type { ButtonHTMLAttributes, ReactNode } from 'react';
import './Button.scss';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
	variant?: ButtonVariant;
	size?: ButtonSize;
	fullWidth?: boolean;
	loading?: boolean;
	leftIcon?: ReactNode;
	rightIcon?: ReactNode;
}

export function Button({
	variant = 'primary',
	size = 'md',
	fullWidth = false,
	loading = false,
	leftIcon,
	rightIcon,
	disabled,
	className = '',
	type = 'button',
	children,
	...props
}: ButtonProps) {
	const isDisabled = Boolean(disabled || loading);
	const classes = [
		'ui-button',
		`ui-button--${variant}`,
		`ui-button--${size}`,
		fullWidth ? 'ui-button--full' : '',
		className,
	]
		.filter(Boolean)
		.join(' ');

	return (
		<button
			type={type}
			className={classes}
			disabled={isDisabled}
			aria-busy={loading || undefined}
			{...props}
		>
			{loading ? (
				<span className="ui-button__spinner" aria-hidden="true" />
			) : (
				leftIcon && (
					<span className="ui-button__icon" aria-hidden="true">
						{leftIcon}
					</span>
				)
			)}
			<span className="ui-button__label">{children}</span>
			{!loading && rightIcon && (
				<span className="ui-button__icon" aria-hidden="true">
					{rightIcon}
				</span>
			)}
		</button>
	);
}
