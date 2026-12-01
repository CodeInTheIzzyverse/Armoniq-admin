import Link from 'next/link';
import { APP_ROUTES } from '@/constants/routes';
import './status-pages.scss';

export default function NotFoundPage() {
	return (
		<section className="status-page" aria-labelledby="not-found-title">
			<div className="status-page__card animate-fade-up">
				<p className="status-page__code font-mono">HTTP 404</p>
				<h1 id="not-found-title">Page not found</h1>
				<p className="status-page__desc">
					The administrative route you requested does not exist or has
					been moved.
				</p>
				<Link href={APP_ROUTES.DASHBOARD} className="status-page__link">
					Return to Dashboard
				</Link>
			</div>
		</section>
	);
}
