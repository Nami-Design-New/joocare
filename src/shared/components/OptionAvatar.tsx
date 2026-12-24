import { cn } from '../lib/utils';
import type { Option } from './SelectInputField';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';

type OptionAvatarProps = {
  option: Option;
  className?: string;
};

// Round image of an option (e.g. a company logo), or its first letter when the
// image is missing or broken. Decorative: the label already names the option.
export default function OptionAvatar({ option, className }: OptionAvatarProps) {
  return (
    <Avatar aria-hidden size="sm" className={cn('bg-muted', className)}>
      {option.image && (
        <AvatarImage src={option.image} alt="" className="object-contain" />
      )}
      <AvatarFallback className="bg-transparent text-current">
        {option.label.trim().charAt(0).toUpperCase()}
      </AvatarFallback>
    </Avatar>
  );
}
