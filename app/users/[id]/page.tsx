import { UserDetailView } from '@/components/Feature/Users/UserDetailView/UserDetailView';

export default async function UserDetailPage({
	params,
}: {
	params: Promise<{ id: string }>;
}) {
	const { id } = await params;
	return <UserDetailView userId={id} />;
}
