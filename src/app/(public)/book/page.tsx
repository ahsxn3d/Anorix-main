import React, { Suspense } from 'react';
import type { Metadata } from 'next';
import { BookPage } from '@/views/BookPage';

export const metadata: Metadata = {
  title: 'Book a call',
  description:
    'Book a short video meeting or voice call with Anorix. I am usually free 4–10 PM Pakistan time, Monday to Saturday.',
};

export default function Page() {
  return (
    <Suspense fallback={<div className="ah-page v6-page r3-page" />}>
      <BookPage />
    </Suspense>
  );
}
