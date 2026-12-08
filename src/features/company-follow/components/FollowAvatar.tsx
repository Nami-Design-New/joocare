import { getInitials } from '@/features/jobs/utils';
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from '@/shared/components/ui/avatar';
import { cn } from '@/shared/lib/utils';

type FollowAvatarProps = {
  name: string;
  image: string | null;
  className?: string;
  fallbackClassName?: string;
};

// Company logo or follower photo, with the name's initials as a fallback.
export default function FollowAvatar({
  name,
  image,
  className,
  fallbackClassName,
}: FollowAvatarProps) {
  return (
    <Avatar className={className}>
      {image ? (
        <AvatarImage src={image} alt={name} className="object-cover" />
      ) : null}
      <AvatarFallback
        className={cn(
          'rounded-[inherit] bg-accent font-semibold text-primary',
          fallbackClassName,
        )}
      >
        {getInitials(name)}
      </AvatarFallback>
    </Avatar>
  );
}
