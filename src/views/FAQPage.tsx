'use client';
import React, { useMemo, useState } from 'react';
import { FAQItem, FaqHeaderConfig, Page } from '../types';
import { Btn, Split } from '../components/v6/r3/ui';
import { MailLink } from '../components/site/MailLink';
import { PixelBand } from '../components/home5/PixelBand';
import '../components/home5/home5.css';

interface FAQPageProps { faqs: FAQItem[]; headerConfig?: FaqHeaderConfig; setCurrentPage?: (page: Page) => void }

/** FAQ: same light, numbered accordion language as the home FAQ, with topic filters and a search. */
export const FAQPage: React.FC<FAQPageProps> = ({ faqs }) => {
  const all = (faqs || []).slice(0, 12);
  const cats = useMemo(() => ['All', ...Array.from(new Set(all.map((f) => f.category).filter(Boolean)))], [all]);
  const [cat, setCat] = useState('All');
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(0);
  const s = q.trim().toLowerCase();
  const list = all.filter((f) => (cat === 'All' || f.category === cat) && (!s || `${f.question} ${f.answer}`.toLowerCase().includes(s)));

  return (
    <div className="ah-page v6-page r3-page r3-faqpage">
      <section className="r3-phero r3-phero--short">
        <div className="ah-glow" aria-hidden="true" />
        <div className="r3-wrap">
          <p className="r3-kicker"><span>01</span><i />FAQ</p>
          <h1 className="r3-d1 r3-anim"><Split text="Good" /> <Split text="questions." accent={['questions.']} start={4} /></h1>
        </div>
      </section>

      <PixelBand dir="in" />
      <section className="r3-sec r3-light r3-faq">
        <div className="r3-wrap r3-faq-grid">
          <aside className="r3-faq-side">
            <p className="r3-lead">The short answers about price, timelines and how I work. Anything else, just ask.</p>
            <label className="r3-search">
              <svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="9" cy="9" r="6" fill="none" stroke="currentColor" strokeWidth="1.6" /><path d="M14 14l4 4" stroke="currentColor" strokeWidth="1.6" /></svg>
              <input value={q} onChange={(e) => { setQ(e.target.value); setOpen(0); }} placeholder="Search questions" aria-label="Search questions" />
            </label>
            {cats.length > 2 ? (
              <div className="r3-faq-cats" role="tablist" aria-label="Topics">
                {cats.map((c) => <button key={c} type="button" role="tab" aria-selected={cat === c} className={`r3-pill r3-pill--ink ${cat === c ? 'is-on' : ''}`} onClick={() => { setCat(c); setOpen(0); }}>{c}</button>)}
              </div>
            ) : null}
            <div className="r3-ask">
              <p className="r3-ask-h">Still unsure?</p>
              <p className="r3-ask-p">Send a message and get a straight answer, usually with a rough price.</p>
              <div className="r3-ask-acts">
                <Btn href="/contact" label="Ask me" variant="solid" arrow cursor="Ask" />
                <MailLink className="r3-textlink" showAddress />
              </div>
            </div>
          </aside>

          <ol className="h5-faq-list r3-faq-list">
            {list.length === 0 ? (
              <li className="h5-faq-empty">{all.length ? 'No question matches that. Try another word, or just ask me.' : 'Answers coming soon. TBD, contact us.'}</li>
            ) : list.map((f, i) => {
              const on = open === i;
              return (
                <li key={f.id || i} className="h5-faq-item" data-open={on ? '1' : undefined}>
                  <button type="button" className="h5-faq-q" aria-expanded={on} onClick={() => setOpen(on ? -1 : i)}>
                    <span className="h5-faq-n">{String(i + 1).padStart(2, '0')}</span>
                    <span className="h5-faq-t">{f.question}</span>
                    <span className="h5-faq-x" aria-hidden="true"><i /><i /></span>
                  </button>
                  <div className="h5-faq-a" role="region"><div><p>{f.answer}</p></div></div>
                </li>
              );
            })}
          </ol>
        </div>
      </section>
      <PixelBand dir="out" />
    </div>
  );
};

export default FAQPage;
