'use client';

import React, { useState } from 'react';

export type FileNode = {
  id: string;
  name: string;
  kind: 'folder' | 'file';
  size?: string;
  date?: string;
  children?: FileNode[];
};

const EMPTY = 'Files appear here when Ahsan delivers them';

const Chevron: React.FC<{ open: boolean }> = ({ open }) => (
  <svg className={`cd-ft-ch${open ? ' is-open' : ''}`} viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
    <path d="M6 4l5 4-5 4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const kindOf = (name: string, kind: FileNode['kind']) => {
  if (kind === 'folder') return 'folder';
  const ext = name.includes('.') ? name.slice(name.lastIndexOf('.') + 1).toLowerCase() : '';
  if (['png', 'jpg', 'jpeg', 'gif', 'webp', 'svg', 'avif'].includes(ext)) return 'image';
  if (['mp4', 'mov', 'webm', 'mkv'].includes(ext)) return 'video';
  if (['mp3', 'wav', 'aac', 'flac'].includes(ext)) return 'audio';
  if (['pdf'].includes(ext)) return 'pdf';
  if (['zip', 'gz', 'rar', '7z'].includes(ext)) return 'zip';
  if (['fig', 'sketch'].includes(ext)) return 'design';
  if (['ts', 'tsx', 'js', 'jsx', 'css', 'html', 'json', 'md'].includes(ext)) return 'code';
  return 'file';
};

const FileIcon: React.FC<{ tone: string }> = ({ tone }) => {
  const common = { viewBox: '0 0 16 16', width: 16, height: 16, fill: 'none', stroke: 'currentColor', strokeWidth: 1.4, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, 'aria-hidden': true };
  if (tone === 'folder') return (
    <svg {...common} className="cd-ft-ico is-folder">
      <path d="M2 4.5h4l1.2 1.5H14V13a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V4.5z" />
    </svg>
  );
  if (tone === 'image') return (
    <svg {...common}><rect x="2.5" y="3" width="11" height="10" rx="1.4" /><path d="M2.5 11l3.2-3.2 2.3 2.3 2-2 3.5 3.5" /><circle cx="6" cy="6.4" r=".9" /></svg>
  );
  if (tone === 'video') return (
    <svg {...common}><rect x="2.5" y="3.5" width="11" height="9" rx="1.4" /><path d="M7 6.4v3.2L10 8z" /></svg>
  );
  if (tone === 'audio') return (
    <svg {...common}><path d="M5 10.5a1.6 1.6 0 1 0 0 0z" /><path d="M6.6 10.5V4.2l6-1.2v7.5" /><path d="M12.6 10.5a1.6 1.6 0 1 0 0 0z" /></svg>
  );
  if (tone === 'pdf') return (
    <svg {...common}><path d="M4 2.5h5.2L13 6.3V13.5H4z" /><path d="M9.2 2.5V6.3H13" /></svg>
  );
  if (tone === 'zip') return (
    <svg {...common}><path d="M3.5 3.5h9v9h-9z" /><path d="M7 3.5v2M9 5.5v2M7 7.5v2M9 9.5v3" /></svg>
  );
  if (tone === 'design') return (
    <svg {...common}><circle cx="8" cy="8" r="5.2" /><circle cx="8" cy="8" r="1.6" /><path d="M8 2.8V8" /></svg>
  );
  if (tone === 'code') return (
    <svg {...common}><path d="M6 5L3.5 8 6 11M10 5l2.5 3L10 11" /></svg>
  );
  return (
    <svg {...common}><path d="M4.5 2.5h5L12.5 5.5V13.5h-8z" /><path d="M9.5 2.5V5.5h3" /></svg>
  );
};

const Row: React.FC<{
  node: FileNode;
  depth: number;
  open: Record<string, boolean>;
  selectedId?: string | null;
  onToggle: (id: string) => void;
  onSelect?: (node: FileNode) => void;
}> = ({ node, depth, open, selectedId, onToggle, onSelect }) => {
  const isFolder = node.kind === 'folder';
  const expanded = isFolder && (open[node.id] ?? true);
  const tone = kindOf(node.name, node.kind);
  const on = selectedId === node.id;
  return (
    <>
      <button
        type="button"
        className={`cd-ft-row${on ? ' is-on' : ''}`}
        style={{ '--cd-ft-depth': String(depth) } as React.CSSProperties}
        aria-expanded={isFolder ? expanded : undefined}
        aria-current={on ? 'true' : undefined}
        onClick={() => {
          if (isFolder) onToggle(node.id);
          onSelect?.(node);
        }}
      >
        <span className="cd-ft-name">
          <span className="cd-ft-guides" aria-hidden="true" />
          {isFolder ? <Chevron open={!!expanded} /> : <span className="cd-ft-ch-s" />}
          <FileIcon tone={tone} />
          <span className="cd-ft-label">{node.name}</span>
        </span>
        <span className="cd-ft-size">{node.size || (isFolder ? '' : '—')}</span>
        <span className="cd-ft-date">{node.date || ''}</span>
      </button>
      {isFolder && expanded && node.children?.map((child) => (
        <Row
          key={child.id}
          node={child}
          depth={depth + 1}
          open={open}
          selectedId={selectedId}
          onToggle={onToggle}
          onSelect={onSelect}
        />
      ))}
    </>
  );
};

export const FileTree: React.FC<{
  items?: FileNode[] | null;
  empty?: string;
  selectedId?: string | null;
  onSelect?: (node: FileNode) => void;
  compact?: boolean;
}> = ({ items, empty = EMPTY, selectedId, onSelect, compact }) => {
  const list = items ?? [];
  const [open, setOpen] = useState<Record<string, boolean>>({});
  const has = list.length > 0;

  const onToggle = (id: string) => {
    setOpen((prev) => ({ ...prev, [id]: !(prev[id] ?? true) }));
  };

  return (
    <div className={`cd-ft${compact ? ' is-compact' : ''}${has ? '' : ' is-empty'}`}>
      <div className="cd-ft-head" aria-hidden="true">
        <span className="cd-ft-name">Name</span>
        <span className="cd-ft-size">Size</span>
        <span className="cd-ft-date">Date</span>
      </div>
      <div className="cd-ft-body" role="tree">
        {has ? list.map((node) => (
          <Row
            key={node.id}
            node={node}
            depth={0}
            open={open}
            selectedId={selectedId}
            onToggle={onToggle}
            onSelect={onSelect}
          />
        )) : (
          <p className="cd-ft-empty">{empty}</p>
        )}
      </div>
    </div>
  );
};

export const TREE_EMPTY = EMPTY;
