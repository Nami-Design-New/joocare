import CreatePasswordContent from '@/features/hiring-manager/components/create-password/CreatePasswordContent';

type PageProps = {
  searchParams: Promise<{ token?: string | string[] }>;
};

export default async function EmployerCreatePasswordPage({
  searchParams,
}: PageProps) {
  const { token } = await searchParams;
  const value = Array.isArray(token) ? token[0] : token;

  return <CreatePasswordContent token={value?.trim() || undefined} />;
}
