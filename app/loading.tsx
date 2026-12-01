import './status-pages.scss';

export default function LoadingPage() {
	return (
		<div
			className="status-page"
			role="status"
			aria-label="Loading Armoniq Admin"
		>
			<div className="status-page__card">
				<span className="status-page__spinner" aria-hidden="true" />
				<p className="status-page__desc">Loading workspace...</p>
			</div>
		</div>
	);
}
