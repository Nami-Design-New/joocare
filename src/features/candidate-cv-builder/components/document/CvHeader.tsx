import Image from 'next/image';
import { CV_BUILDER_ICONS } from '../../constants';
import type { CandidateCvContact } from '../../types/cv-document.types';

type CvHeaderProps = {
  name: string;
  photo?: string;
  jobTitle: string;
  contact: CandidateCvContact;
};

export default function CvHeader({
  name,
  photo,
  jobTitle,
  contact,
}: CvHeaderProps) {
  const contactItems = [
    { icon: CV_BUILDER_ICONS.phone, value: contact.phone, isLtr: true },
    { icon: CV_BUILDER_ICONS.mail, value: contact.email, isLtr: true },
    { icon: CV_BUILDER_ICONS.pin, value: contact.location, isLtr: false },
    { icon: CV_BUILDER_ICONS.linkedin, value: contact.linkedin, isLtr: true },
  ].filter((item) => item.value);

  return (
    <header
      data-cv-keep
      className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between"
    >
      <div className="flex min-w-0 items-center gap-5">
        {photo && (
          <span className="shrink-0 rounded-full border-2 border-primary p-1">
            <Image
              src={photo}
              alt={name}
              width={120}
              height={120}
              // Optimized on purpose: it is then served from this origin, so the
              // CV PDF (an image of this document) can include it. Storage URLs
              // have no CORS headers.
              className="size-24 rounded-full object-cover sm:size-30"
            />
          </span>
        )}
        <div className="flex min-w-0 flex-col gap-1.5">
          <h2 className="text-[32px] leading-tight font-bold text-foreground sm:text-[38px]">
            {name}
          </h2>
          <p className="text-xl font-medium text-primary sm:text-[22px]">
            {jobTitle}
          </p>
        </div>
      </div>

      <ul className="flex shrink-0 flex-col gap-3 border-border sm:border-s sm:ps-5">
        {contactItems.map(({ icon, value, isLtr }) => (
          <li
            key={value}
            className="flex items-center gap-3 text-[15px] leading-5 text-secondary"
          >
            <Image
              src={icon}
              alt=""
              width={18}
              height={18}
              className="size-4.5 shrink-0"
            />
            <span dir={isLtr ? 'ltr' : undefined}>{value}</span>
          </li>
        ))}
      </ul>
    </header>
  );
}
