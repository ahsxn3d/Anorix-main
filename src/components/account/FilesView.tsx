'use client';

import React, { useState } from 'react';
import { Btn } from '@/components/v6/r3/ui';
import { SectionHead } from './EmptyState';
import { FileTree, type FileNode } from './FileTree';

export type Delivery = {
  id: string;
  label: string;
  when: string;
};

export const FilesView: React.FC<{
  items?: FileNode[] | null;
  latest?: { label: string; when: string } | null;
  history?: Delivery[] | null;
  project?: string | null;
}> = ({ items, latest, history, project }) => {
  const [selected, setSelected] = useState<FileNode | null>(null);
  const files = items ?? [];
  const log = history ?? [];
  const canFile = !!selected && selected.kind === 'file';
  const canFolder = !!selected && selected.kind === 'folder';
  const filtered = !!project;

  return (
    <div className="cd-files">
      <SectionHead
        title="Files"
        lede={filtered
          ? 'Files for this project. Previews, exports and anything shared on the order will be collected here.'
          : 'Previews, exports and anything shared on an order will be collected here.'}
      />

      <div className="cd-live ax-glass" data-nori="cd-files" aria-live="polite">
        <span className={`cd-live-dot${latest ? ' is-on' : ''}`} aria-hidden="true" />
        <div className="cd-live-copy">
          <p className="cd-kicker">{filtered ? 'This project' : 'Latest delivery'}</p>
          {latest ? (
            <p>{latest.label} · {latest.when}</p>
          ) : (
            <p>{filtered ? 'Waiting on a delivery for this project' : 'Waiting on a delivery from Anorix'}</p>
          )}
        </div>
      </div>

      <div className="cd-files-work">
        <article className="cd-card ax-glass cd-files-tree" data-nori="cd-files">
          <FileTree items={files} selectedId={selected?.id ?? null} onSelect={setSelected} />
        </article>
        <aside className="cd-card ax-glass cd-files-preview" data-nori="cd-files">
          <p className="cd-kicker">Preview</p>
          {canFile ? (
            <div className="cd-files-preview-body">
              <h2>{selected!.name}</h2>
              <p className="cd-hint">{[selected!.size, selected!.date].filter(Boolean).join(' · ')}</p>
            </div>
          ) : (
            <p className="cd-files-preview-empty">
              {selected?.kind === 'folder' ? 'Select a file in this folder to preview it.' : 'Select a file to preview it here.'}
            </p>
          )}
        </aside>
      </div>

      <div className="cd-files-actions">
        <span className="cd-nori" data-nori="cd-files">
          <Btn type="button" label="Download file" variant="cream" size="sm" disabled={!canFile} />
        </span>
        <span className="cd-nori" data-nori="cd-files">
          <Btn type="button" label="Download folder (.zip)" variant="ghost" size="sm" disabled={!canFolder} />
        </span>
      </div>

      <article className="cd-card ax-glass" data-nori="cd-files">
        <p className="cd-kicker">Delivery history</p>
        {log.length ? (
          <ul className="cd-files-log">
            {log.map((d) => (
              <li key={d.id}>
                <strong>{d.label}</strong>
                <span>{d.when}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="cd-hint">Each handoff will be listed here once a delivery lands.</p>
        )}
      </article>
    </div>
  );
};
