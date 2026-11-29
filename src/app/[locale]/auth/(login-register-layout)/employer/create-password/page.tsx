import CreatePasswordContent from '@/features/hiring-manager/components/create-password/CreatePasswordContent';

type SearchParamValue = string | string[] | undefined;

type PageProps = {
  searchParams: Promise<{
    token?: SearchParamValue;
    name?: SearchParamValue;
    company?: SearchParamValue;
  }>;
};

function readParam(value: SearchParamValue) {
  const first = Array.isArray(value) ? value[0] : value;
  return first?.trim() || undefined;
}

export default async function EmployerCreatePasswordPage({
  searchParams,
}: PageProps) {
  const { token, name, company } = await searchParams;

  return (
    <CreatePasswordContent
      token={readParam(token)}
      name={readParam(name)}
      company={readParam(company)}
    />
  );
}
