import './StatusBadge.scss';

export type StatusTone =
	| 'neutral'
	| 'info'
	| 'success'
	| 'warning'
	| 'danger'
	| 'accent';

export interface StatusBadgeProps {
	label: string;
	tone?: StatusTone;
	dot?: boolean;
	className?: string;
}

export function StatusBadge({
	label,
	tone = 'neutral',
	dot = true,
	className = '',
}: StatusBadgeProps) {
	return (
		<span
			className={`status-badge status-badge--${tone} ${className}`.trim()}
		>
			{dot && <span className="status-badge__dot" aria-hidden="true" />}
			<span>{label}</span>
		</span>
	);
}
