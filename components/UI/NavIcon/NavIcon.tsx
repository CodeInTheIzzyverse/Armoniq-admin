import {
	FileText,
	FolderTree,
	GalleryHorizontalEnd,
	Image as ImageIcon,
	LayoutDashboard,
	MessageSquareQuote,
	Package,
	Settings,
	ShoppingBag,
	Users,
} from 'lucide-react';
import type { NavIconKey } from '@/types/navigation.types';

export interface NavIconProps {
	name: NavIconKey;
	size?: number;
}

export function NavIcon({ name, size = 18 }: NavIconProps) {
	switch (name) {
		case 'dashboard':
			return <LayoutDashboard size={size} aria-hidden="true" />;
		case 'products':
			return <Package size={size} aria-hidden="true" />;
		case 'categories':
			return <FolderTree size={size} aria-hidden="true" />;
		case 'orders':
			return <ShoppingBag size={size} aria-hidden="true" />;
		case 'users':
			return <Users size={size} aria-hidden="true" />;
		case 'reviews':
			return <MessageSquareQuote size={size} aria-hidden="true" />;
		case 'banners':
			return <ImageIcon size={size} aria-hidden="true" />;
		case 'slides':
			return <GalleryHorizontalEnd size={size} aria-hidden="true" />;
		case 'blog':
			return <FileText size={size} aria-hidden="true" />;
		case 'settings':
			return <Settings size={size} aria-hidden="true" />;
	}
}
