'use client';
import React, { useRef, useState } from 'react';
import { useReveal } from './useReveal';
import type { FAQItem } from '../../types';
import { Btn } from '../v6/r3/ui';

export const Faq: React.FC<{ faqs: FAQItem[]; onAll: () => void; onAsk: () => void }> = ({ faqs, onAll, onAsk }) => {
  const root = useRef<HTMLElement>(null);
  const [open, setOpen] = useState<number>(0);
  useReveal(root);
  const list = (faqs || []).slice(0, 3);
  return (
    <section ref={root} className="h5-sec h5-faq h5-light" id="faq" aria-label="Questions">
      <div className="h5-wrap h5-faq-grid">
        <aside className="h5-faq-side">
          <p className="h5-kicker" data-r><span>06</span><i />Questions</p>
          <h2 className="h5-title" data-r style={{ ['--i' as string]: 1 }}>Asked <em>before</em><br />every project.</h2>
          <div className="h5-faq-actions" data-r style={{ ['--i' as string]: 3 }}>
            <Btn label="Ask a question" variant="ink" arrow onClick={onAsk} />
            <Btn label="All questions" variant="line-ink" onClick={onAll} />
          </div>
        </aside>
        <ol className="h5-faq-list">
          {list.length === 0 ? (
            <li className="h5-faq-empty">Questions are being written. TBD, contact us for anything you need to know.</li>
          ) : (
            list.map((f, i) => {
              const isOpen = open === i;
              return (
                <li key={f.id || i} className="h5-faq-item" data-open={isOpen ? '1' : undefined} data-r style={{ ['--i' as string]: i }}>
                  <button type="button" className="h5-faq-q" aria-expanded={isOpen} onClick={() => setOpen(isOpen ? -1 : i)}>
                    <span className="h5-faq-n">{String(i + 1).padStart(2, '0')}</span>
                    <span className="h5-faq-t">{f.question}</span>
                    <span className="h5-faq-x" aria-hidden="true"><i /><i /></span>
                  </button>
                  <div className="h5-faq-a" role="region">
                    <div><p>{f.answer}</p></div>
                  </div>
                </li>
              );
            })
          )}
        </ol>
      </div>
    </section>
  );
};
