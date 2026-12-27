import { cn } from '@/shared/lib/utils';

type CharacterCountProps = {
  count: number;
  max: number;
  className?: string;
};

// "120/1000" under a text field with a length limit; keeps counting in red past
// the limit, so the user sees how much to remove.
export default function CharacterCount({
  count,
  max,
  className,
}: CharacterCountProps) {
  return (
    <p
      className={cn(
        'text-end text-xs text-muted-foreground',
        count > max && 'text-destructive',
        className,
      )}
    >
      <span dir="ltr">
        {count}/{max}
      </span>
    </p>
  );
}
