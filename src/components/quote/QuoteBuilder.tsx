'use client';

import React from 'react';
import { useQuoteBuilder } from '@/lib/useQuoteBuilder';
import type { QuoteOpt } from '@/lib/quote-types';
import { ProjectTypePicker } from './ProjectTypePicker';
import { EssentialsList } from './EssentialsList';
import { AddonChips } from './AddonChips';
import { IdeaChips } from './IdeaChips';
import { IdeaTextarea } from './IdeaTextarea';
import { ContactFields } from './ContactFields';
import { EstimateSummary } from './EstimateSummary';

type Props = { options: QuoteOpt[] };

export type { QuoteOpt };

export function QuoteBuilder({ options }: Props) {
  const q = useQuoteBuilder(options);
  const projectTypes = q.byGroup.get('project_type') || [];
  const ideas = q.byGroup.get('idea') || [];

  if (q.doneId) {
    return (
      <div className="cq-done" role="status">
        <span className="px-tag">Quote requested</span>
        <h2 className="cq-h">Got it — we&apos;ll reply with an exact quote.</h2>
        <p className="cq-help">
          Thanks {q.state.name.split(' ')[0] || ''}. Your request is in the inbox. The live total was an
          estimate only. Ref <code className="cq-ref">{q.doneId.slice(0, 8)}</code>.
        </p>
        <div className="cq-sum-ctas">
          <a className="ah-btn ah-btn-ghost" href="/contact">
            Contact us
          </a>
          <a className="ah-btn ah-btn-primary" href="/pricing">
            Back to pricing
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="cq">
      <div className="cq-main">
        <section className="cq-sec" aria-labelledby="cq-ideas">
          <div className="cq-sec-head">
            <span className="px-tag">Your idea</span>
            <h2 id="cq-ideas" className="cq-h">
              Pick ideas — merge them, or start with one.
            </h2>
            <p className="cq-help">Multi-select anything that fits.</p>
          </div>
          <IdeaChips
            options={ideas}
            selected={q.state.ideas}
            mode={q.state.ideaMode}
            onToggle={q.toggleIdea}
            onMode={q.setIdeaMode}
          />
          <IdeaTextarea value={q.state.ideaText} onChange={(v) => q.patch({ ideaText: v })} />
        </section>

        <section id="custom" className="cq-sec" aria-labelledby="cq-need" style={{ scrollMarginTop: 90 }}>
          <div className="cq-sec-head">
            <span className="px-tag">Section 1</span>
            <h2 id="cq-need" className="cq-h">
              What you need
            </h2>
            <p className="cq-help">Choose one project type. Essentials adapt to that type.</p>
          </div>
          <ProjectTypePicker
            options={projectTypes}
            value={q.state.projectType}
            onChange={q.setProjectType}
          />
          <EssentialsList
            byGroup={q.byGroup}
            projectType={q.state.projectType}
            selected={q.state.essentials}
            pagesBand={q.state.pagesBand}
            onToggle={q.toggleEssential}
            onPagesBand={(b) => q.patch({ pagesBand: b })}
          />
        </section>

        <section className="cq-sec" aria-labelledby="cq-addons">
          <div className="cq-sec-head">
            <span className="px-tag">Section 2</span>
            <h2 id="cq-addons" className="cq-h">
              Add-ons
            </h2>
            <p className="cq-help">Optional extras. Price / Time badges — amounts stay quote-on-request until set.</p>
          </div>
          <AddonChips byGroup={q.byGroup} selected={q.state.addons} onToggle={q.toggleAddon} />
        </section>

        <section className="cq-sec" aria-labelledby="cq-details" id="cq-details">
          <div className="cq-sec-head">
            <span className="px-tag">Details</span>
            <h2 id="cq-details-h" className="cq-h">
              How we reach you
            </h2>
          </div>
          <ContactFields
            state={q.state}
            onPatch={q.patch}
            onFile={(name, error) => {
              q.patch({ attachmentName: name });
              if (error) q.setErr(error);
              else q.setErr('');
            }}
          />
          {q.err ? (
            <p className="cq-err" role="alert">
              {q.err}
            </p>
          ) : null}
        </section>
      </div>

      <EstimateSummary
        estimate={q.estimate}
        projectLabel={q.state.projectType ? q.optionsById[q.state.projectType]?.label ?? null : null}
        pagesBand={q.state.pagesBand}
        essentialsCount={q.state.essentials.length}
        addonsCount={q.state.addons.length}
        ideasCount={q.state.ideas.length}
        ideaMode={q.state.ideaMode}
        contactHref={q.contactHref}
        busy={q.busy}
        canSubmit={Boolean(q.state.name && q.state.email)}
        onSubmit={() => void q.submit()}
      />
    </div>
  );
}
