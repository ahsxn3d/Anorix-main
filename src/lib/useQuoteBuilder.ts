'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { calcEstimate, type CalcEstimateResult } from './calcEstimate';
import {
  ESSENTIAL_BY_TYPE,
  type IdeaMode,
  type QuoteFormState,
  type QuoteOpt,
} from './quote-types';

const initial: QuoteFormState = {
  projectType: null,
  essentials: [],
  addons: [],
  ideas: [],
  ideaMode: 'merge',
  ideaText: '',
  pagesBand: '1',
  name: '',
  email: '',
  phone: '',
  contactPref: 'email',
  company: '',
  budgetRange: '',
  timeline: '',
  referenceLinks: '',
  attachmentName: null,
  primaryGoal: '',
  contentReady: '',
};

function toggle(list: string[], id: string, multi: boolean) {
  if (!multi) return list.includes(id) ? [] : [id];
  return list.includes(id) ? list.filter((x) => x !== id) : [...list, id];
}

export function useQuoteBuilder(options: QuoteOpt[]) {
  const [state, setState] = useState<QuoteFormState>(initial);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [doneId, setDoneId] = useState<string | null>(null);

  const byGroup = useMemo(() => {
    const m = new Map<string, QuoteOpt[]>();
    for (const o of options) {
      const arr = m.get(o.group) || [];
      arr.push(o);
      m.set(o.group, arr);
    }
    return m;
  }, [options]);

  const optionsById = useMemo(() => {
    const rec: Record<string, QuoteOpt> = {};
    for (const o of options) rec[o.id] = o;
    return rec;
  }, [options]);

  // Prefill essentials when project type changes
  useEffect(() => {
    if (!state.projectType) return;
    const pref = ESSENTIAL_BY_TYPE[state.projectType] || ['es-responsive', 'es-seo-basic'];
    setState((s) => {
      const keep = s.essentials.filter(
        (id) => !Object.values(ESSENTIAL_BY_TYPE).flat().includes(id) || pref.includes(id)
      );
      return { ...s, essentials: Array.from(new Set([...pref, ...keep])) };
    });
  }, [state.projectType]);

  const selectedIds = useMemo(() => {
    const ids = [
      ...(state.projectType ? [state.projectType] : []),
      ...state.essentials,
      ...state.addons,
      ...state.ideas,
    ];
    return ids;
  }, [state.projectType, state.essentials, state.addons, state.ideas]);

  const estimate: CalcEstimateResult = useMemo(
    () =>
      calcEstimate({
        selectedIds,
        optionsById,
        rushIds: ['ad-rush', 'ad-expedited'],
      }),
    [selectedIds, optionsById]
  );

  const setProjectType = (id: string) => setState((s) => ({ ...s, projectType: id }));
  const toggleEssential = (id: string) =>
    setState((s) => ({ ...s, essentials: toggle(s.essentials, id, true) }));
  const toggleAddon = (id: string) => setState((s) => ({ ...s, addons: toggle(s.addons, id, true) }));
  const toggleIdea = (id: string) =>
    setState((s) => ({
      ...s,
      ideas: toggle(s.ideas, id, s.ideaMode !== 'pick_one'),
    }));
  const setIdeaMode = (mode: IdeaMode) =>
    setState((s) => ({
      ...s,
      ideaMode: mode,
      ideas: mode === 'pick_one' && s.ideas.length > 1 ? s.ideas.slice(0, 1) : s.ideas,
    }));
  const patch = (partial: Partial<QuoteFormState>) => setState((s) => ({ ...s, ...partial }));

  const contactHref = useMemo(() => {
    const params = new URLSearchParams();
    params.set('from', 'quote');
    if (state.name) params.set('name', state.name);
    if (state.email) params.set('email', state.email);
    if (state.company) params.set('company', state.company);
    if (state.budgetRange) params.set('budget', state.budgetRange);
    if (state.timeline) params.set('timeline', state.timeline);
    if (state.projectType) params.set('projectType', state.projectType);
    const bits = [
      state.ideaText && `Idea: ${state.ideaText}`,
      state.ideas.length && `Ideas (${state.ideaMode}): ${state.ideas.join(', ')}`,
      state.essentials.length && `Essentials: ${state.essentials.join(', ')}`,
      state.addons.length && `Add-ons: ${state.addons.join(', ')}`,
      `Pages: ${state.pagesBand}`,
      estimate.pricedCount
        ? `Estimate: $${(estimate.totalCents / 100).toFixed(0)} (${estimate.unpricedCount} QoR)`
        : 'Estimate: quote on request',
    ].filter(Boolean);
    if (bits.length) params.set('message', bits.join('\n'));
    return `/contact?${params.toString()}`;
  }, [state, estimate]);

  const submit = useCallback(async () => {
    setErr('');
    setBusy(true);
    try {
      const essentials = state.pagesBand
        ? Array.from(new Set([...state.essentials, `es-pages-band:${state.pagesBand}`]))
        : state.essentials;
      const r = await fetch('/api/quote', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          projectType: state.projectType,
          essentials,
          addons: state.addons,
          ideas: state.ideas,
          ideaMode: state.ideaMode,
          ideaText: state.ideaText,
          name: state.name,
          email: state.email,
          phone: state.phone || null,
          contactPref: state.contactPref,
          company: state.company || null,
          budgetRange: state.budgetRange || null,
          timeline: state.timeline || null,
          referenceLinks: state.referenceLinks || null,
          attachmentName: state.attachmentName,
          primaryGoal: state.primaryGoal || null,
          contentReady: state.contentReady || null,
        }),
      });
      const j = await r.json();
      if (!r.ok || !j.ok) throw new Error(j.error || 'Could not submit');
      setDoneId(j.id);
    } catch (x) {
      setErr((x as Error).message);
    } finally {
      setBusy(false);
    }
  }, [state]);

  return {
    state,
    byGroup,
    optionsById,
    estimate,
    busy,
    err,
    setErr,
    doneId,
    contactHref,
    setProjectType,
    toggleEssential,
    toggleAddon,
    toggleIdea,
    setIdeaMode,
    patch,
    submit,
  };
}
