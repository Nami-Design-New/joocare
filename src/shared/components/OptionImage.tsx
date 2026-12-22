import Image from 'next/image';

type OptionImageProps = {
  src: string;
};

// Small image beside a select option's label (e.g. a country flag). Decorative:
// the label already names the option. Served as is, so SVG files work too.
export default function OptionImage({ src }: OptionImageProps) {
  return (
    <Image
      src={src}
      alt=""
      width={24}
      height={16}
      unoptimized
      className="h-4 w-6 shrink-0 rounded-xs object-cover"
    />
  );
}
