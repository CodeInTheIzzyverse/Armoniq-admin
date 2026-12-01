import './LoadingSpinner.scss';

export interface LoadingSpinnerProps {
	label?: string;
	size?: 'sm' | 'md' | 'lg';
	className?: string;
}

export function LoadingSpinner({
	label = 'Loading',
	size = 'md',
	className = '',
}: LoadingSpinnerProps) {
	return (
		<progress
			aria-label={label}
			className={`loading-spinner loading-spinner--${size} ${className}`.trim()}
		/>
	);
}
