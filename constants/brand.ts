export const BRAND = {
	name: 'Armoniq',
	adminName: 'Armoniq Admin',
	tagline: 'Studio & Ecommerce Control Center',
	description:
		'Administrative platform for managing Armoniq musical instruments, orders, customers, content, and store branding.',
	version: process.env.NEXT_PUBLIC_APP_VERSION || '0.1.0',
	supportEmail: 'admin@armoniq.com',
} as const;
