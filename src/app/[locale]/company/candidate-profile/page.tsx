import { notFound } from 'next/navigation';
import CandidateProfileView from '@/features/company-projects/components/candidate-profile/CandidateProfileView';
import Header from '@/shared/components/header/Header';

type PageProps = {
  searchParams: Promise<{ candidateId?: string }>;
};

// `candidateId` is the user id.
export default async function Page({ searchParams }: PageProps) {
  const { candidateId } = await searchParams;
  if (!candidateId) notFound();

  return (
    <main className="min-h-dvh bg-body-bg">
      <Header />
      <CandidateProfileView key={candidateId} userId={candidateId} />
    </main>
  );
}
