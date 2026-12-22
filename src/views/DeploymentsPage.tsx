'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { softNavigate } from '@/components/site/navigate';
import { DeploymentProduct, Page } from '../types';
import { Showcase } from '../components/v6/Showcase';
import { Btn, Split } from '../components/v6/r3/ui';
import { PixelBand } from '../components/home5/PixelBand';
import { ScrollPhaseRail, WORK_PHASES } from '../components/site/ScrollPhaseRail';
import { sound } from '../utils/audio';
import '../components/home5/home5.css';

interface DeploymentsPageProps {
  products: DeploymentProduct[];
  setCurrentPage?: (page: Page) => void;
  onSelectProduct?: (product: DeploymentProduct) => void;
}

export const DeploymentsPage: React.FC<DeploymentsPageProps> = ({ products, onSelectProduct }) => {
  const router = useRouter();
  const open = (p: DeploymentProduct) => {
    sound.playPageSwitch();
    if (onSelectProduct) onSelectProduct(p);
    else softNavigate(p.liveUrl && p.liveUrl.startsWith('/demos/') ? p.liveUrl : `/project/${p.slug}`, (h) => router.push(h));
  };
  const stacks = Array.from(new Set(products.flatMap((p) => p.techStack || [])));
  const demoCount = products.filter((p) => String(p.category).toLowerCase() === 'demo').length;
  const ownCount = products.length - demoCount;
  const intro = demoCount === 0
    ? (products.length === 1
      ? 'This is my own work. More projects will appear here when they are ready to show.'
      : 'Selected work I designed and built. More will appear here as it is ready to show.')
    : (ownCount
      ? 'My own work, plus a few public sites I study, clearly tagged as demos. Other people’s designs are not sold as mine.'
      : 'These are public sites I study and rebuild ideas from, shown as placeholders until more of my own work is ready to publish. Each demo links to the original.');

  return (
    <div className="ah-page v6-page r3-page r3-workpage">
      <ScrollPhaseRail phases={WORK_PHASES} label="Work sections" />
      <section className="r3-phero" data-orb-slot-host>
        <div className="ah-glow" aria-hidden="true" />
        <div className="r3-wrap">
          <p className="r3-kicker"><span>01</span><i />Work</p>
          <h1 className="r3-d1 r3-anim"><Split text="Work that" /> <Split text="moves." accent={['moves.']} start={9} /></h1>
          <div className="r4-titleline" aria-hidden="true"><span /><i /></div>
          <div className="r3-strip">
            <div><b>{String(products.length).padStart(2, '0')}</b><span>{products.length === 1 ? 'Published project' : 'Published projects'}</span></div>
            <div><b>{stacks.length ? stacks.slice(0, 3).join(' / ') : '—'}</b><span>Stack</span></div>
            <div><b>{products.length === 0 ? '—' : ownCount ? 'Own work' : 'Demos'}</b><span>{products.length === 0 ? 'Nothing published yet' : demoCount ? `${ownCount} mine · ${demoCount} demo${demoCount === 1 ? '' : 's'}` : 'Ready to show'}</span></div>
            <p>{intro}</p>
          </div>
        </div>
      </section>

      <Showcase items={products} onOpen={open} />

      <PixelBand dir="in" />
      <section className="r3-endcta r3-light r4-endcta-light">
        <div className="r3-wrap r3-endcta-in">
          <h2 className="r3-h2">Like what you see? <em>Let&apos;s make yours.</em></h2>
          <div className="r3-endcta-acts">
            <Btn href="/contact" label="Start a project" variant="solid" size="lg" arrow cursor="Go" />
            <Btn href="/pricing" label="See pricing" variant="line-ink" size="lg" />
          </div>
        </div>
      </section>
      <PixelBand dir="out" />
    </div>
  );
};
