import '@/styles/global.scss';
import type { ReactNode } from 'react';
import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import { BRAND } from '@/constants/brand';
import { AppProviders } from '@/components/Providers/AppProviders';
import { AdminShell } from '@/components/Layout/AdminShell/AdminShell';

const plusJakartaSans = localFont({
	src: './fonts/plus-jakarta-sans-latin.woff2',
	variable: '--font-plus-jakarta',
	weight: '200 800',
	display: 'swap',
});

const jetBrainsMono = localFont({
	src: './fonts/jetbrains-mono-latin.woff2',
	variable: '--font-jetbrains-mono',
	weight: '100 800',
	display: 'swap',
});

export const metadata: Metadata = {
	title: {
		default: BRAND.adminName,
		template: `%s | ${BRAND.adminName}`,
	},
	description: BRAND.description,
	robots: {
		index: false,
		follow: false,
	},
};

export const viewport: Viewport = {
	width: 'device-width',
	initialScale: 1,
	colorScheme: 'light dark',
};

export default function RootLayout({
	children,
}: Readonly<{ children: ReactNode }>) {
	return (
		<html
			lang="en"
			className={`${plusJakartaSans.variable} ${jetBrainsMono.variable}`}
			suppressHydrationWarning
		>
			<body>
				<AppProviders>
					<AdminShell>{children}</AdminShell>
				</AppProviders>
			</body>
		</html>
	);
}
