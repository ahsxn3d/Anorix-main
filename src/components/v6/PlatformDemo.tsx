'use client';

import React, { useEffect, useState } from 'react';
import type { ChatPrompt, PlatformDemo } from '../../data/platform-demos';
import { FeatureMock } from './platform-mocks';

function useReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReduced(mq.matches);
    sync();
    mq.addEventListener?.('change', sync);
    return () => mq.removeEventListener?.('change', sync);
  }, []);
  return reduced;
}

function ChatPanel({ title, note, prompts }: { title: string; note: string; prompts: ChatPrompt[] }) {
  const reduced = useReducedMotion();
  const [promptId, setPromptId] = useState(prompts[0]?.id || '');
  const prompt = prompts.find((p) => p.id === promptId) || prompts[0];
  const [lines, setLines] = useState<{ role: 'user' | 'tutor'; text: string; typing: boolean }[]>([]);

  useEffect(() => {
    if (!prompt) return;
    if (reduced) {
      setLines(prompt.turns.map((t) => ({ role: t.role, text: t.text, typing: false })));
      return;
    }

    let cancelled = false;
    let timer = 0;
    setLines([]);

    const wait = (ms: number) =>
      new Promise<void>((resolve) => {
        timer = window.setTimeout(resolve, ms);
      });

    const run = async () => {
      for (const turn of prompt.turns) {
        if (cancelled) return;
        setLines((prev) => [...prev, { role: turn.role, text: '', typing: true }]);
        const words = turn.text.split(' ');
        let acc = '';
        for (let i = 0; i < words.length; i++) {
          if (cancelled) return;
          acc = acc ? `${acc} ${words[i]}` : words[i];
          const text = acc;
          setLines((prev) => {
            const next = prev.slice();
            next[next.length - 1] = { role: turn.role, text, typing: true };
            return next;
          });
          await wait(reduced ? 0 : 28);
        }
        setLines((prev) => {
          const next = prev.slice();
          next[next.length - 1] = { role: turn.role, text: turn.text, typing: false };
          return next;
        });
        await wait(400);
      }
    };

    void run();
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [prompt, reduced]);

  if (!prompt) return null;

  return (
    <div className="r3-plat-demo">
      <div className="r3-plat-demo-bar">
        <strong>{title}</strong>
        <span>{note}</span>
      </div>
      <div className="r3-plat-chat">
        <div className="r3-plat-chat-log" aria-live="polite">
          {lines.map((line, i) => (
            <div
              key={`${prompt.id}-${i}`}
              className={`r3-plat-bubble is-${line.role}${line.typing ? ' is-typing' : ''}`}
            >
              {line.text}
            </div>
          ))}
        </div>
        <div className="r3-plat-prompts">
          {prompts.map((p) => (
            <button
              key={p.id}
              type="button"
              className={`r3-plat-prompt${p.id === prompt.id ? ' is-on' : ''}`}
              onClick={() => setPromptId(p.id)}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function UiPanel({
  title,
  note,
  panes,
}: {
  title: string;
  note: string;
  panes: Extract<PlatformDemo, { kind: 'ui' }>['panes'];
}) {
  const [id, setId] = useState(panes[0]?.id || '');
  const pane = panes.find((p) => p.id === id) || panes[0];
  if (!pane) return null;

  return (
    <div className="r3-plat-demo">
      <div className="r3-plat-demo-bar">
        <strong>{title}</strong>
        <span>{note}</span>
      </div>
      <div className="r3-plat-ui">
        <div className="r3-plat-ui-side" role="tablist" aria-label={`${title} mock`}>
          {panes.map((p) => (
            <button
              key={p.id}
              type="button"
              role="tab"
              aria-selected={p.id === pane.id}
              className={p.id === pane.id ? 'is-on' : undefined}
              onClick={() => setId(p.id)}
            >
              {p.label}
            </button>
          ))}
        </div>
        <div className="r3-plat-ui-main" role="tabpanel">
          <h3>{pane.heading}</h3>
          <p>{pane.body}</p>
          <div className="r3-plat-ui-pane">
            <FeatureMock scene={pane.scene} prefix="demo-" title={pane.heading} />
          </div>
        </div>
      </div>
    </div>
  );
}

export function PlatformDemoPanel({ demo }: { demo: PlatformDemo }) {
  if (demo.kind === 'chat') {
    return <ChatPanel title={demo.title} note={demo.note} prompts={demo.prompts} />;
  }
  return <UiPanel title={demo.title} note={demo.note} panes={demo.panes} />;
}
