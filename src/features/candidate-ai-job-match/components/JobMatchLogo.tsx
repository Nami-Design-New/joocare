import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from '@/shared/components/ui/avatar';

type JobMatchLogoProps = {
  companyName: string;
  logo: string;
};

// Company logo, or the first letter of its name when the logo is missing or broken.
export default function JobMatchLogo({ companyName, logo }: JobMatchLogoProps) {
  return (
    <Avatar className="h-11.5 w-13 rounded-[11.52px] bg-match-primary/8">
      {logo ? (
        <AvatarImage src={logo} alt="" className="aspect-auto object-contain" />
      ) : null}
      <AvatarFallback
        aria-hidden
        className="rounded-[inherit] bg-transparent text-lg font-semibold text-match-primary"
      >
        {companyName.trim().charAt(0).toUpperCase()}
      </AvatarFallback>
    </Avatar>
  );
}
