'use client';

import { useState } from 'react';
import {
	Globe,
	Mail,
	MapPin,
	Moon,
	Music2,
	Phone,
	Search,
	ShoppingCart,
	Sun,
} from 'lucide-react';
import { getActiveSocialEntries } from '@/lib/settings-utils';
import type { StoreSettingsFormValues } from '@/lib/validations/settings.schema';
import type { BrandingPreviewSurface } from '@/types/settings.types';
import './BrandingPreview.scss';

export interface BrandingPreviewProps {
	values: StoreSettingsFormValues;
	hasUnsavedChanges: boolean;
}

export function BrandingPreview({
	values,
	hasUnsavedChanges,
}: BrandingPreviewProps) {
	const [surface, setSurface] = useState<BrandingPreviewSurface>('light');

	const storeName = values.storeName.trim() || 'Armoniq';
	const slogan =
		values.slogan?.trim() || 'Premium Musical Instruments & Pro Audio';
	const description =
		values.description?.trim() ||
		'Curated guitars, pianos, synthesizers, and studio equipment delivered nationwide.';
	const currency = values.currency?.trim().toUpperCase() || 'COP';
	const activeSocials = getActiveSocialEntries(values.socialLinks);
	const tabIcon = values.favicon?.trim() || values.isotipo?.trim();

	return (
		<aside
			className="branding-preview"
			aria-labelledby="branding-preview-heading"
		>
			<div className="branding-preview__head">
				<div>
					<h3 id="branding-preview-heading">Live Branding Preview</h3>
					<p className="branding-preview__subtitle">
						{hasUnsavedChanges
							? 'Previewing unsaved changes in real time.'
							: 'Showing currently published storefront branding.'}
					</p>
				</div>

				<div
					className="branding-preview__surface-toggle"
					role="group"
					aria-label="Preview theme surface"
				>
					<button
						type="button"
						className={`branding-preview__surface-btn ${surface === 'light' ? 'branding-preview__surface-btn--active' : ''}`}
						aria-pressed={surface === 'light'}
						onClick={() => setSurface('light')}
					>
						<Sun size={13} aria-hidden="true" />
						<span>Light</span>
					</button>
					<button
						type="button"
						className={`branding-preview__surface-btn ${surface === 'dark' ? 'branding-preview__surface-btn--active' : ''}`}
						aria-pressed={surface === 'dark'}
						onClick={() => setSurface('dark')}
					>
						<Moon size={13} aria-hidden="true" />
						<span>Dark</span>
					</button>
				</div>
			</div>

			{/* Browser Tab Preview */}
			<div
				className="preview-browser-bar"
				aria-label="Browser tab branding preview"
			>
				<div className="preview-browser-bar__dots" aria-hidden="true">
					<span />
					<span />
					<span />
				</div>
				<div className="preview-browser-bar__tab">
					{tabIcon ? (
						/* eslint-disable-next-line @next/next/no-img-element */
						<img
							src={tabIcon}
							alt=""
							className="preview-browser-bar__favicon"
						/>
					) : (
						<Music2 size={12} aria-hidden="true" />
					)}
					<span>
						{storeName} — {slogan}
					</span>
				</div>
			</div>

			{/* Storefront Viewport Mockup */}
			<div
				className={`preview-canvas preview-canvas--${surface}`}
				data-preview-surface={surface}
			>
				{/* Storefront Header */}
				<div className="preview-header">
					<div className="preview-header__brand">
						{values.headerLogo ? (
							/* eslint-disable-next-line @next/next/no-img-element */
							<img
								src={values.headerLogo}
								alt={`${storeName} header logo`}
								className="preview-header__logo"
							/>
						) : (
							<div className="preview-header__fallback">
								{values.isotipo ? (
									/* eslint-disable-next-line @next/next/no-img-element */
									<img
										src={values.isotipo}
										alt=""
										className="preview-header__isotipo"
									/>
								) : (
									<span className="preview-header__monogram">
										{storeName[0]?.toUpperCase() ?? 'A'}
									</span>
								)}
								<strong>{storeName}</strong>
							</div>
						)}
					</div>

					<div className="preview-header__nav" aria-hidden="true">
						<span>Guitars</span>
						<span>Studio</span>
						<span>Blog</span>
						<Search size={13} />
						<ShoppingCart size={13} />
					</div>
				</div>

				{/* Storefront Hero Strip */}
				<div className="preview-hero">
					<div className="preview-hero__mark">
						{values.isotipo ? (
							/* eslint-disable-next-line @next/next/no-img-element */
							<img
								src={values.isotipo}
								alt={`${storeName} isotipo`}
								className="preview-hero__isotipo"
							/>
						) : (
							<span className="preview-hero__monogram">
								{storeName[0]?.toUpperCase() ?? 'A'}
							</span>
						)}
						<span className="preview-hero__currency font-mono">
							{currency}
						</span>
					</div>
					<h4 className="preview-hero__name">{storeName}</h4>
					<p className="preview-hero__slogan">{slogan}</p>
					<p className="preview-hero__desc">{description}</p>
				</div>

				{/* Storefront Footer */}
				<div className="preview-footer">
					<div className="preview-footer__brand">
						{values.footerLogo ? (
							/* eslint-disable-next-line @next/next/no-img-element */
							<img
								src={values.footerLogo}
								alt={`${storeName} footer logo`}
								className="preview-footer__logo"
							/>
						) : (
							<strong className="preview-footer__name">
								{storeName}
							</strong>
						)}
						<p className="preview-footer__copy">
							© {new Date().getFullYear()} {storeName}. All rights
							reserved.
						</p>
					</div>

					<div className="preview-footer__contact">
						{values.contact.email && (
							<span>
								<Mail size={12} aria-hidden="true" />
								<span>{values.contact.email}</span>
							</span>
						)}
						{values.contact.phone && (
							<span className="font-mono">
								<Phone size={12} aria-hidden="true" />
								<span>{values.contact.phone}</span>
							</span>
						)}
						{values.contact.address && (
							<span>
								<MapPin size={12} aria-hidden="true" />
								<span>{values.contact.address}</span>
							</span>
						)}
					</div>

					{activeSocials.length > 0 && (
						<div className="preview-footer__socials">
							{activeSocials.map((item) => (
								<span
									key={item.key}
									className="preview-footer__social-pill"
								>
									<Globe size={11} aria-hidden="true" />
									<span>{item.label}</span>
								</span>
							))}
						</div>
					)}
				</div>
			</div>
		</aside>
	);
}
