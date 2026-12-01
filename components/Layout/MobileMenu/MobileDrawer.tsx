'use client';

import { useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Music2, X } from 'lucide-react';
import { BRAND } from '@/constants/brand';
import { ADMIN_NAV_GROUPS, APP_ROUTES } from '@/constants/routes';
import { isNavItemActive } from '@/components/Layout/Navbar/Sidebar';
import { NavIcon } from '@/components/UI/NavIcon/NavIcon';
import { usePermissions } from '@/hooks/usePermissions';
import { useUiStore } from '@/store/ui.store';
import './MobileDrawer.scss';

export function MobileDrawer() {
	const dialogRef = useRef<HTMLDialogElement>(null);
	const pathname = usePathname() || APP_ROUTES.DASHBOARD;
	const previousPathnameRef = useRef(pathname);
	const isOpen = useUiStore((state) => state.mobileDrawerOpen);
	const closeDrawer = useUiStore((state) => state.closeMobileDrawer);
	const { can } = usePermissions();

	const visibleGroups = ADMIN_NAV_GROUPS.map((group) => ({
		...group,
		items: group.items.filter(
			(item) => !item.requiredPermission || can(item.requiredPermission),
		),
	})).filter((group) => group.items.length > 0);

	useEffect(() => {
		const dialog = dialogRef.current;
		if (!dialog) {
			return;
		}

		if (isOpen && !dialog.open) {
			if (typeof dialog.showModal === 'function') {
				dialog.showModal();
			} else {
				dialog.setAttribute('open', '');
			}
		} else if (!isOpen && dialog.open) {
			if (typeof dialog.close === 'function') {
				dialog.close();
			} else {
				dialog.removeAttribute('open');
			}
		}
	}, [isOpen]);

	useEffect(() => {
		if (previousPathnameRef.current !== pathname) {
			previousPathnameRef.current = pathname;
			closeDrawer();
		}
	}, [pathname, closeDrawer]);

	return (
		<dialog
			ref={dialogRef}
			id="mobile-admin-drawer"
			className="mobile-drawer"
			aria-label="Admin navigation menu"
			onCancel={(event) => {
				event.preventDefault();
				closeDrawer();
			}}
			onClick={(event) => {
				if (event.target === dialogRef.current) {
					closeDrawer();
				}
			}}
		>
			<div className="mobile-drawer__sheet">
				<div className="mobile-drawer__header">
					<Link
						href={APP_ROUTES.DASHBOARD}
						className="mobile-drawer__brand"
						onClick={closeDrawer}
					>
						<span
							className="mobile-drawer__logo-mark"
							aria-hidden="true"
						>
							<Music2 size={18} />
						</span>
						<span className="mobile-drawer__title">
							{BRAND.adminName}
						</span>
					</Link>
					<button
						type="button"
						className="mobile-drawer__close"
						onClick={closeDrawer}
						aria-label="Close navigation menu"
						autoFocus
					>
						<X size={20} aria-hidden="true" />
					</button>
				</div>

				<nav className="mobile-drawer__nav" aria-label="Mobile primary">
					{visibleGroups.map((group) => (
						<div key={group.id} className="mobile-drawer__group">
							<p className="mobile-drawer__group-label">
								{group.label}
							</p>
							<ul className="mobile-drawer__list">
								{group.items.map((item) => {
									const active = isNavItemActive(
										pathname,
										item.href,
									);
									return (
										<li key={item.id}>
											<Link
												href={item.href}
												className="mobile-drawer__link"
												aria-current={
													active ? 'page' : undefined
												}
												onClick={closeDrawer}
											>
												<NavIcon name={item.icon} />
												<span>{item.label}</span>
											</Link>
										</li>
									);
								})}
							</ul>
						</div>
					))}
				</nav>
			</div>
		</dialog>
	);
}
