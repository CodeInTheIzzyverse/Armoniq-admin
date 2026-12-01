import { BRAND } from '@/constants/brand';
import './AdminFooter.scss';

export function AdminFooter() {
	const year = new Date().getFullYear();

	return (
		<footer className="admin-footer">
			<p className="admin-footer__copy">
				&copy; {year} <strong>{BRAND.adminName}</strong> &middot;{' '}
				{BRAND.tagline}
			</p>
			<p className="admin-footer__meta font-mono">v{BRAND.version}</p>
		</footer>
	);
}
