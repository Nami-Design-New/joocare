'use client';

import Image from 'next/image';

import { useAppSelector } from '@/shared/providers/redux/hooks';

const DEFAULT_LOGO = '/assets/new-logo-dot.svg';

type SiteLogoProps = {
  alt: string;
  width: number;
  height: number;
  priority?: boolean;
  className?: string;
};

/** Site logo from the dashboard settings, or the local file when none is set. */
export default function SiteLogo({
  alt,
  width,
  height,
  priority,
  className,
}: SiteLogoProps) {
  const logo = useAppSelector((state) => state.settings.data?.logo);

  return (
    <Image
      src={logo || DEFAULT_LOGO}
      alt={alt}
      width={width}
      height={height}
      priority={priority}
      className={className}
    />
  );
}
