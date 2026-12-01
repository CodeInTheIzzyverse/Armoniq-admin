import '@/styles/global.scss';
import type { ReactNode } from 'react';
import type { Metadata, Viewport } from 'next';
import { JetBrains_Mono, Plus_Jakarta_Sans } from 'next/font/google';
import { BRAND } from '@/constants/brand';
import { AppProviders } from '@/components/Providers/AppProviders';
import { AdminShell } from '@/components/Layout/AdminShell/AdminShell';

const plusJakartaSans = Plus_Jakarta_Sans({
	variable: '--font-plus-jakarta',
	subsets: ['latin'],
	weight: ['400', '500', '600', '700', '800'],
	display: 'swap',
});

const jetBrainsMono = JetBrains_Mono({
	variable: '--font-jetbrains-mono',
	subsets: ['latin'],
	weight: ['400', '500', '600', '700'],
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
