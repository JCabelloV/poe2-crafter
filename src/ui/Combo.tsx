import { useId, useState, type KeyboardEvent, type ReactNode } from 'react';

export interface Option { key: string; label: ReactNode; note?: string }

/** Buscador con lista: escribir, flechas y Enter. */
export function Combo<T extends Option>({ label, placeholder, find, empty, autoFocus, onPick, onClose }: {
  label: string; placeholder: string; find: (query: string) => T[]; empty: (query: string) => string; autoFocus?: boolean; onPick: (o: T, query: string) => void; onClose?: () => void;
}) {
  const id = useId(), [query, setQuery] = useState(''), [open, setOpen] = useState(false), [at, setAt] = useState(0);
  const list = open ? find(query) : [];
  const close = () => { setOpen(false); onClose?.(); };
  const pick = (o: T) => { onPick(o, query); setQuery(''); setOpen(false); setAt(0); };
  const keys = (e: KeyboardEvent) => {
    if (e.key === 'Escape') { setQuery(''); close(); }
    else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (!open) { setOpen(true); return; }
      const next = Math.max(0, Math.min(list.length - 1, at + (e.key === 'ArrowDown' ? 1 : -1)));
      setAt(next); document.getElementById(`${id}${next}`)?.scrollIntoView({ block: 'nearest' });
    } else if (e.key === 'Enter' && list[at] && !e.repeat) { e.preventDefault(); pick(list[at]); }
  };
  return (
    <div className="combo" onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) close(); }}>
      <input type="text" role="combobox" autoComplete="off" spellCheck={false} aria-label={label} aria-expanded={open} aria-controls={`${id}list`} aria-autocomplete="list" aria-activedescendant={list[at] ? `${id}${at}` : undefined}
        autoFocus={autoFocus} placeholder={placeholder} value={query} onFocus={() => setOpen(true)} onClick={() => setOpen(true)} onKeyDown={keys} onChange={(e) => { setQuery(e.target.value); setOpen(true); setAt(0); }} />
      {open && (
        <div className="combo-list" role="listbox" id={`${id}list`} aria-label={label} tabIndex={-1}>
          {list.map((o, i) => (
            <div key={o.key} id={`${id}${i}`} role="option" aria-selected={i === at} onMouseDown={(e) => e.preventDefault()} onClick={() => pick(o)}><span>{o.label}</span>{o.note && <small>{o.note}</small>}</div>
          ))}
          {!list.length && <p className="dim">{empty(query)}</p>}
        </div>
      )}
    </div>
  );
}
