import { Suspense } from 'react';

import Header from './Header';

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <main id="main-content">
      <div className="mx-auto max-w-lg px-4">
        {/* The header reads the pathname, which is unknown at build time for blog posts */}
        <Suspense>
          <Header />
        </Suspense>
      </div>
      <div className="pt-8 pb-28">{children}</div>
    </main>
  );
}
