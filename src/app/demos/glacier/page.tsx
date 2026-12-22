import type { Metadata } from 'next';
import { GlacierExperience } from '@/components/demos/glacier/GlacierExperience';

export const metadata: Metadata = {
  title: 'GLACIER // 001 — Anorix 3D WebGL Demo',
  description:
    'Interactive 3D WebGL glacial environment with custom GLSL ice refraction shaders, scroll-driven camera spline, and live shader telemetry.',
};

export default function GlacierDemoPage() {
  return <GlacierExperience />;
}
