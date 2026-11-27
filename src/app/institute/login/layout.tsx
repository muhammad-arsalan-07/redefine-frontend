import type { ReactNode } from 'react';
import PublicLayout from '@/app/(public)/layout';

export default function InstituteLoginLayout({ children }: { children: ReactNode }) {
  return <PublicLayout>{children}</PublicLayout>;
}
