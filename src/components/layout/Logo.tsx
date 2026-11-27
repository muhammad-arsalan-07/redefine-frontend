import Image from 'next/image';
import Link from 'next/link';
import { cn } from '@/lib/utils';

const LOGO_WIDTH = 698;
const LOGO_HEIGHT = 470;

export interface LogoProps {
  variant?: 'default' | 'footer';
  className?: string;
  preload?: boolean;
  onClick?: () => void;
}

export function Logo({ variant = 'default', className, preload = false, onClick }: LogoProps) {
  return (
    <Link
      href="/"
      onClick={onClick}
      aria-label="RE-DEFINE — home"
      className={cn(
        'inline-flex shrink-0 items-center',
        variant === 'footer' && 'rounded-xl bg-white p-3',
        className,
      )}
    >
      <Image
        src="/images/branding/logo-full.png"
        alt="RE-DEFINE"
        width={LOGO_WIDTH}
        height={LOGO_HEIGHT}
        preload={preload}
        className="h-12 w-auto md:h-14"
      />
    </Link>
  );
}
