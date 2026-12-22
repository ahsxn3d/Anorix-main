import React from 'react';
import type { Metadata } from 'next';
import { ForgotPasswordView } from '@/views/AuthViews';

export const metadata: Metadata = { title: 'Reset password | Anorix', robots: { index: false } };

export default function ForgotPasswordRoute() {
  return <ForgotPasswordView />;
}
