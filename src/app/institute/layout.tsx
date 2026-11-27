import type { Metadata } from 'next';
import type { ReactNode } from 'react';

export const metadata: Metadata = {
  title: {
    template: '%s | Institute · RE-DEFINE',
    default: 'Institute · RE-DEFINE',
  },
  robots: {
    index: false,
    follow: false,
  },
};

export default function InstituteRootLayout({ children }: { children: ReactNode }) {
  return children;
}
