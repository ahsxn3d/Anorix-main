import React from 'react';
import type { Metadata } from 'next';
import { SectionPage } from '@/components/account/SectionPage';

export const metadata: Metadata = { title: 'Meetings' };

export default function MeetingsPage() {
  return (
    <SectionPage
      nori="cd-empty-meetings"
      title="Meetings"
      lede="Calls and reviews you book with the studio will show up here."
      emptyTitle="No meetings booked"
      emptyBody="When you are ready to talk through a brief, get in touch and a time will be set."
      action={{ href: '/account/brief', nori: 'cd-brief', label: 'Start a brief' }}
    />
  );
}
