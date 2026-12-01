'use client';

import { useEffect, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import {
	Building2,
	Image as ImageIcon,
	PhoneCall,
	RotateCcw,
	Save,
} from 'lucide-react';
import {
	useForm,
	useWatch,
	type FieldErrors,
	type UseFormRegister,
} from 'react-hook-form';
import { ADMIN_PERMISSIONS } from '@/constants/permissions';
import { usePermissions } from '@/hooks/usePermissions';
import {
	useStoreSettings,
	useUpdateStoreSettings,
} from '@/hooks/useStoreSettings';
import { formatShortDate } from '@/lib/formatters';
import {
	BRAND_LOGO_SLOTS,
	countConfiguredBrandAssets,
	getActiveSocialEntries,
	mapSettingsRecordToFormValues,
	normalizeSettingsFormToPayload,
	SOCIAL_PLATFORMS,
	SUPPORTED_CURRENCIES,
} from '@/lib/settings-utils';
import {
	type StoreSettingsFormValues,
	storeSettingsFormSchema,
} from '@/lib/validations/settings.schema';
import { PermissionGate } from '@/components/Feature/Auth/PermissionGate';
import { BrandLogoSlot } from '@/components/Feature/Settings/BrandLogoSlot/BrandLogoSlot';
import { BrandingPreview } from '@/components/Feature/Settings/BrandingPreview/BrandingPreview';
import { Button } from '@/components/UI/Button/Button';
import { StatusBadge } from '@/components/UI/StatusBadge/StatusBadge';
import { Tabs, type TabItem } from '@/components/UI/Tabs/Tabs';
import {
	WidgetError,
	WidgetSkeleton,
} from '@/components/UI/WidgetState/WidgetState';
import './StoreSettingsManager.scss';

function normalizeLiveSettings(
	watched?: Partial<StoreSettingsFormValues>,
): StoreSettingsFormValues {
	return {
		storeName: watched?.storeName ?? 'Armoniq',
		slogan: watched?.slogan ?? '',
		description: watched?.description ?? '',
		currency: watched?.currency ?? 'COP',
		isotipo: watched?.isotipo ?? '',
		headerLogo: watched?.headerLogo ?? '',
		footerLogo: watched?.footerLogo ?? '',
		favicon: watched?.favicon ?? '',
		contact: {
			email: watched?.contact?.email ?? '',
			phone: watched?.contact?.phone ?? '',
			address: watched?.contact?.address ?? '',
		},
		socialLinks: {
			facebook: watched?.socialLinks?.facebook ?? '',
			instagram: watched?.socialLinks?.instagram ?? '',
			twitter: watched?.socialLinks?.twitter ?? '',
			youtube: watched?.socialLinks?.youtube ?? '',
			tiktok: watched?.socialLinks?.tiktok ?? '',
		},
	};
}

interface SettingsTabFieldsProps {
	canManage: boolean;
	errors: FieldErrors<StoreSettingsFormValues>;
	register: UseFormRegister<StoreSettingsFormValues>;
}

function IdentitySettingsTab({
	canManage,
	errors,
	register,
}: SettingsTabFieldsProps) {
	return (
		<section className="settings-card" aria-label="Store identity settings">
			<div className="settings-form__field">
				<label
					htmlFor="settings-store-name"
					className="settings-form__label"
				>
					Store Name *
				</label>
				<input
					id="settings-store-name"
					type="text"
					required
					disabled={!canManage}
					className="settings-form__input settings-form__input--lg"
					placeholder="Armoniq"
					aria-invalid={errors.storeName ? 'true' : 'false'}
					aria-describedby={
						errors.storeName
							? 'settings-store-name-error'
							: undefined
					}
					{...register('storeName')}
				/>
				{errors.storeName && (
					<span
						id="settings-store-name-error"
						className="settings-form__error"
					>
						{errors.storeName.message}
					</span>
				)}
			</div>

			<div className="settings-form__field">
				<label
					htmlFor="settings-slogan"
					className="settings-form__label"
				>
					Store Slogan / Tagline
				</label>
				<input
					id="settings-slogan"
					type="text"
					disabled={!canManage}
					className="settings-form__input"
					placeholder="Premium Musical Instruments & Pro Audio Gear"
					aria-invalid={errors.slogan ? 'true' : 'false'}
					aria-describedby={
						errors.slogan ? 'settings-slogan-error' : undefined
					}
					{...register('slogan')}
				/>
				{errors.slogan && (
					<span
						id="settings-slogan-error"
						className="settings-form__error"
					>
						{errors.slogan.message}
					</span>
				)}
			</div>

			<div className="settings-form__field">
				<label
					htmlFor="settings-description"
					className="settings-form__label"
				>
					Store Description
				</label>
				<textarea
					id="settings-description"
					disabled={!canManage}
					className="settings-form__textarea"
					placeholder="Short brand introduction displayed across storefront hero, footer, and SEO metadata..."
					maxLength={600}
					aria-invalid={errors.description ? 'true' : 'false'}
					aria-describedby={
						errors.description
							? 'settings-description-error'
							: undefined
					}
					{...register('description')}
				/>
				{errors.description && (
					<span
						id="settings-description-error"
						className="settings-form__error"
					>
						{errors.description.message}
					</span>
				)}
			</div>

			<div className="settings-form__field">
				<label
					htmlFor="settings-currency"
					className="settings-form__label"
				>
					Storefront Currency
				</label>
				<select
					id="settings-currency"
					disabled={!canManage}
					className="settings-form__select"
					aria-invalid={errors.currency ? 'true' : 'false'}
					aria-describedby={
						errors.currency ? 'settings-currency-error' : undefined
					}
					{...register('currency')}
				>
					{SUPPORTED_CURRENCIES.map((item) => (
						<option key={item.code} value={item.code}>
							{item.label}
						</option>
					))}
				</select>
				{errors.currency && (
					<span
						id="settings-currency-error"
						className="settings-form__error"
					>
						{errors.currency.message}
					</span>
				)}
			</div>
		</section>
	);
}

function ContactSettingsTab({
	canManage,
	errors,
	register,
}: SettingsTabFieldsProps) {
	return (
		<div className="settings-stack">
			<section
				className="settings-card"
				aria-labelledby="settings-contact-heading"
			>
				<h3 id="settings-contact-heading">Contact Information</h3>

				<div className="settings-form__field">
					<label
						htmlFor="settings-contact-email"
						className="settings-form__label"
					>
						Support Email
					</label>
					<input
						id="settings-contact-email"
						type="email"
						disabled={!canManage}
						className="settings-form__input"
						placeholder="support@armoniq.com"
						aria-invalid={errors.contact?.email ? 'true' : 'false'}
						aria-describedby={
							errors.contact?.email
								? 'settings-contact-email-error'
								: undefined
						}
						{...register('contact.email')}
					/>
					{errors.contact?.email && (
						<span
							id="settings-contact-email-error"
							className="settings-form__error"
						>
							{errors.contact.email.message}
						</span>
					)}
				</div>

				<div className="settings-form__field">
					<label
						htmlFor="settings-contact-phone"
						className="settings-form__label"
					>
						Phone / WhatsApp
					</label>
					<input
						id="settings-contact-phone"
						type="tel"
						disabled={!canManage}
						className="settings-form__input font-mono"
						placeholder="+57 300 123 4567"
						aria-invalid={errors.contact?.phone ? 'true' : 'false'}
						aria-describedby={
							errors.contact?.phone
								? 'settings-contact-phone-error'
								: undefined
						}
						{...register('contact.phone')}
					/>
					{errors.contact?.phone && (
						<span
							id="settings-contact-phone-error"
							className="settings-form__error"
						>
							{errors.contact.phone.message}
						</span>
					)}
				</div>

				<div className="settings-form__field">
					<label
						htmlFor="settings-contact-address"
						className="settings-form__label"
					>
						Store Showroom Address
					</label>
					<input
						id="settings-contact-address"
						type="text"
						disabled={!canManage}
						className="settings-form__input"
						placeholder="Calle 100 #15-20, Bogotá, Colombia"
						aria-invalid={
							errors.contact?.address ? 'true' : 'false'
						}
						aria-describedby={
							errors.contact?.address
								? 'settings-contact-address-error'
								: undefined
						}
						{...register('contact.address')}
					/>
					{errors.contact?.address && (
						<span
							id="settings-contact-address-error"
							className="settings-form__error"
						>
							{errors.contact.address.message}
						</span>
					)}
				</div>
			</section>

			<section
				className="settings-card"
				aria-labelledby="settings-social-heading"
			>
				<h3 id="settings-social-heading">Social Media Links</h3>

				{SOCIAL_PLATFORMS.map((platform) => {
					const fieldError = errors.socialLinks?.[platform.key];
					const inputId = `settings-social-${platform.key}`;
					const errId = `${inputId}-error`;
					return (
						<div key={platform.key} className="settings-form__field">
							<label
								htmlFor={inputId}
								className="settings-form__label"
							>
								{platform.label}
							</label>
							<input
								id={inputId}
								type="url"
								disabled={!canManage}
								className="settings-form__input"
								placeholder={platform.placeholder}
								aria-invalid={fieldError ? 'true' : 'false'}
								aria-describedby={
									fieldError ? errId : undefined
								}
								{...register(`socialLinks.${platform.key}`)}
							/>
							{fieldError && (
								<span
									id={errId}
									className="settings-form__error"
								>
									{fieldError.message}
								</span>
							)}
						</div>
					);
				})}
			</section>
		</div>
	);
}

export function StoreSettingsManager() {
	const { can } = usePermissions();
	const canManage = can(ADMIN_PERMISSIONS.SETTINGS_MANAGE);
	const [activeTab, setActiveTab] = useState<'identity' | 'logos' | 'contact'>(
		'identity',
	);
	const [formAnnouncement, setFormAnnouncement] = useState('');

	const settingsQuery = useStoreSettings();
	const updateMutation = useUpdateStoreSettings();

	const {
		control,
		register,
		handleSubmit,
		reset,
		setValue,
		formState: { errors, isDirty },
	} = useForm<StoreSettingsFormValues>({
		resolver: zodResolver(storeSettingsFormSchema),
		mode: 'onTouched',
		shouldFocusError: true,
		defaultValues: mapSettingsRecordToFormValues(undefined),
	});

	useEffect(() => {
		if (settingsQuery.data) {
			reset(mapSettingsRecordToFormValues(settingsQuery.data));
		}
	}, [settingsQuery.data, reset]);

	const watchedValues = useWatch({ control }) as StoreSettingsFormValues;
	const liveValues = normalizeLiveSettings(watchedValues);
	const configuredAssetsCount = countConfiguredBrandAssets(liveValues);
	const activeSocialCount = getActiveSocialEntries(
		liveValues.socialLinks,
	).length;

	const handleValidSubmit = async (values: StoreSettingsFormValues) => {
		setFormAnnouncement('');
		const payload = normalizeSettingsFormToPayload(values);
		const updated = await updateMutation.mutateAsync(payload);
		reset(mapSettingsRecordToFormValues(updated));
		setFormAnnouncement(`Store settings saved for ${updated.storeName}.`);
	};

	const handleInvalidSubmit = () => {
		setFormAnnouncement(
			'Please fix the highlighted validation errors before saving store settings.',
		);
	};

	if (settingsQuery.isLoading) {
		return (
			<div className="settings-manager">
				<div className="settings-surface">
					<WidgetSkeleton
						variant="list"
						label="Loading store settings"
					/>
				</div>
			</div>
		);
	}

	if (settingsQuery.isError) {
		return (
			<div className="settings-manager">
				<div className="settings-surface">
					<WidgetError
						title="Unable to load store settings"
						message="Could not retrieve global store branding and contact settings from the Armoniq API."
						onRetry={() => void settingsQuery.refetch()}
					/>
				</div>
			</div>
		);
	}

	const tabs: TabItem[] = [
		{
			id: 'identity',
			label: 'Store Identity',
			icon: <Building2 size={15} />,
			content: (
				<IdentitySettingsTab
					canManage={canManage}
					errors={errors}
					register={register}
				/>
			),
		},
		{
			id: 'logos',
			label: 'Logos & Brand Marks',
			badge: `${configuredAssetsCount}/4`,
			icon: <ImageIcon size={15} />,
			content: (
				<section
					className="settings-card"
					aria-label="Brand logos and assets"
				>
					<div className="brand-slots-grid">
						{BRAND_LOGO_SLOTS.map((slot) => (
							<BrandLogoSlot
								key={slot.key}
								slotKey={slot.key}
								label={slot.label}
								hint={slot.hint}
								surface={slot.surface}
								value={liveValues[slot.key] ?? ''}
								error={errors[slot.key]?.message}
								disabled={!canManage}
								onChangeUrl={(nextUrl) =>
									setValue(slot.key, nextUrl, {
										shouldDirty: true,
										shouldValidate: true,
									})
								}
							/>
						))}
					</div>
				</section>
			),
		},
		{
			id: 'contact',
			label: 'Contact & Social',
			badge: activeSocialCount,
			icon: <PhoneCall size={15} />,
			content: (
				<ContactSettingsTab
					canManage={canManage}
					errors={errors}
					register={register}
				/>
			),
		},
	];

	return (
		<form
			className="settings-manager"
			onSubmit={handleSubmit(handleValidSubmit, handleInvalidSubmit)}
			noValidate
		>
			<div className="visually-hidden" aria-live="polite">
				{formAnnouncement}
			</div>

			<header className="settings-manager__header">
				<div>
					<div className="settings-manager__title-row">
						<h2>Store Settings</h2>
						<StatusBadge
							label={isDirty ? 'Unsaved Changes' : 'Synced'}
							tone={isDirty ? 'warning' : 'success'}
						/>
					</div>
					<p className="settings-manager__subtitle">
						Manage your global store name, isotipo, header/footer
						logos, contact details, and social profiles with live
						branding preview.
						{settingsQuery.data?.updatedAt && (
							<>
								{' '}
								Last saved{' '}
								{formatShortDate(settingsQuery.data.updatedAt)}.
							</>
						)}
					</p>
				</div>

				<PermissionGate permission={ADMIN_PERMISSIONS.SETTINGS_MANAGE}>
					<div className="settings-manager__actions">
						{isDirty && (
							<Button
								type="button"
								variant="ghost"
								size="sm"
								onClick={() => {
									reset(
										mapSettingsRecordToFormValues(
											settingsQuery.data,
										),
									);
									setFormAnnouncement(
										'Unsaved store settings changes discarded.',
									);
								}}
							>
								<RotateCcw size={15} aria-hidden="true" />
								<span>Discard</span>
							</Button>
						)}

						<Button
							type="submit"
							variant="primary"
							size="sm"
							loading={updateMutation.isPending}
						>
							<Save size={15} aria-hidden="true" />
							<span>Save Settings</span>
						</Button>
					</div>
				</PermissionGate>
			</header>

			<div className="settings-manager__grid">
				<div className="settings-manager__editor">
					<Tabs
						items={tabs}
						activeTabId={activeTab}
						onTabChange={(id) =>
							setActiveTab(
								id as 'identity' | 'logos' | 'contact',
							)
						}
						ariaLabel="Store settings sections"
					/>
				</div>

				<BrandingPreview
					values={liveValues}
					hasUnsavedChanges={isDirty}
				/>
			</div>
		</form>
	);
}
