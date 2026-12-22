'use client';
import React from 'react';
import { useRouter } from 'next/navigation';
import { softNavigate } from '@/components/site/navigate';
import { Btn, Split } from '../components/v6/r3/ui';
import { Showcase } from '../components/v6/Showcase';
import { PixelBand } from '../components/home5/PixelBand';
import type { TemplateKit } from '../data/templates';
import type { DeploymentProduct } from '../types';
import '../components/home5/home5.css';

function toProduct(item: TemplateKit): DeploymentProduct {
  return {
    id: item.slug,
    slug: item.slug,
    title: item.title,
    category: 'UI Templates',
    shortDescription: item.description,
    thumbnailUrl: item.image || '',
    coverImageUrl: item.image || '',
    demoUrl: item.checkoutUrl || '',
    techStack: item.stack,
    isFeatured: false,
    isPublished: true,
  };
}

export const TemplatesPage: React.FC<{ items: TemplateKit[] }> = ({ items }) => {
  const router = useRouter();
  const open = (p: DeploymentProduct) => softNavigate(`/templates/${p.slug}`, (h) => router.push(h));

  return (
    <div className="ah-page v6-page r3-page">
      <section className="r3-phero r3-phero--short">
        <div className="ah-glow" aria-hidden="true" />
        <div className="r3-wrap">
          <p className="r3-kicker"><span>01</span><i />Templates</p>
          <h1 className="r3-d1 r3-anim"><Split text="Templates" /> <Split text="and kits." accent={['kits.']} start={10} /></h1>
          <p className="r3-lead">Ready-to-use landing pages and dashboards, sold through an external checkout when they are ready.</p>
        </div>
      </section>

      {items.length === 0 ? (
        <>
          <PixelBand dir="in" />
          <section className="r3-sec r3-light">
            <div className="r3-wrap">
              <p className="r3-lead">First kits dropping soon</p>
              <div className="r3-endcta-acts" style={{ marginTop: 28 }}>
                <Btn href="/contact?package=templates" label="Get notified" variant="solid" arrow cursor="Go" />
              </div>
            </div>
          </section>
          <PixelBand dir="out" />
        </>
      ) : (
        <Showcase items={items.map(toProduct)} onOpen={open} label="Templates" />
      )}
    </div>
  );
};

export default TemplatesPage;
