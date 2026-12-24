'use client';

import { type ComponentProps, type CSSProperties, useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import {
  type Field,
  groupOf,
  groups,
  opportunities,
  type Opportunity,
  people,
  receive,
  stages,
  statuses,
  terms,
} from '@/opportunities';
import './hub.css';

/*
 * The Opportunity Hub as a working copy with made-up records. "Sara" is scripted, but her changes go
 * through the same rule as in the real one: field by field, and never into the field you are in.
 */

type Edit = (id: string, field: Field, value: string | number) => void;

const themes = {
  'Executive Pro': '#06b6d4',
  'Desert Rose': '#cc8b86',
  'Bold Crimson': '#e11d48',
  'Fresh Emerald': '#059669',
  'Soft Lavender': '#6d4c8e',
  'Indigo Night': '#4f46e5',
};
const icons = {
  heart: 'M12 20S4 15 4 9.200A4.200 4.200 0 0 1 12 7.200 4.200 4.200 0 0 1 20 9.200C20 15 12 20 12 20Z',
  search: 'M10.500 17a6.500 6.500 0 1 0 0-13 6.500 6.500 0 0 0 0 13ZM15.500 15.500 20 20',
  down: 'm6 9 6 6 6-6',
  back: 'M20 12H5M11 6l-6 6 6 6',
  eye: 'M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12ZM12 14.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5Z',
};
const Icon = ({ name }: { name: keyof typeof icons }) => (
  <svg className="hub-icon" viewBox="0 0 24 24" aria-hidden="true">
    <path d={icons[name]} />
  </svg>
);

const money = (n: number) => `$${n.toLocaleString('en-US')}`;
const tint = (color: string) => ({ '--c': color }) as CSSProperties;

function Avatar({ name }: { name: string }) {
  return (
    <span className="hub-avatar" style={tint(people[name])} role="img" aria-label={name} title={name}>
      {name[0]}
    </span>
  );
}

function Heart({ row, onClick }: { row: Opportunity; onClick: () => void }) {
  return (
    <button className="hub-heart" aria-pressed={row.liked} aria-label={`Priority: ${row.title}`} onClick={onClick}>
      <Icon name="heart" />
    </button>
  );
}

function Pill({ label, value, options, ...rest }: PillProps) {
  return (
    <span className="hub-pill" style={tint(options[value])}>
      <select aria-label={label} value={value} {...rest}>
        {Object.keys(options).map((o) => (
          <option key={o}>{o}</option>
        ))}
      </select>
    </span>
  );
}
type PillProps = { label: string; options: Record<string, string> } & ComponentProps<'select'> & { value: string };

/** Shows $48,200, and 48200 while you type */
function Money({ value, onValue, ...rest }: { value: number; onValue: (n: number) => void } & ComponentProps<'input'>) {
  const [typing, setTyping] = useState(false);
  return (
    <input
      {...rest}
      inputMode="numeric"
      maxLength={typing ? 9 : undefined}
      value={typing ? String(value) : money(value)}
      onFocus={(e) => {
        flushSync(() => setTyping(true)); // the new text would undo the selection that Tab makes
        e.currentTarget.select();
      }}
      onBlur={() => setTyping(false)}
      onChange={(e) => onValue(Number(e.target.value.replace(/\D/g, '')))}
    />
  );
}

/** Keeps a half-typed year to itself, so the row does not jump between groups */
function DateInput({ value, onValue, ...rest }: { value: string; onValue: (d: string) => void } & ComponentProps<'input'>) {
  const [draft, setDraft] = useState<string>();
  return (
    <input
      {...rest}
      type="date"
      value={draft ?? value}
      onBlur={() => setDraft(undefined)}
      onChange={(e) => {
        setDraft(e.target.value);
        if (!e.target.value || e.target.value >= '2000') onValue(e.target.value);
      }}
    />
  );
}

export function OpportunityHub() {
  const [rows, setRows] = useState(opportunities);
  const [open, setOpen] = useState<string>();
  const [theme, setTheme] = useState<keyof typeof themes>('Executive Pro');
  const root = useRef<HTMLDivElement>(null);
  const last = useRef<string>(undefined);

  // Going in and out of a record keeps the keyboard where the work is
  useEffect(() => {
    if (open === last.current) return;
    const target = open ? '.hub-back' : `[data-open='${last.current}']`;
    last.current = open;
    root.current!.querySelector<HTMLElement>(target)?.focus({ preventScroll: true });
    if (root.current!.getBoundingClientRect().top < 56) root.current!.scrollIntoView();
  }, [open]);

  const change = (id: string, next: (row: Opportunity) => Opportunity) =>
    setRows((all) => all.map((r) => (r.id === id ? next(r) : r)));
  const like = (id: string) => change(id, (r) => ({ ...r, liked: !r.liked }));
  const edit: Edit = (id, field, value) => change(id, (r) => ({ ...r, [field]: value }));

  const row = rows.find((r) => r.id === open);
  return (
    <figure>
      <div ref={root} className="hub" style={{ '--theme': themes[theme] } as CSSProperties}>
        {row ? (
          <Form
            key={row.id}
            row={row}
            like={like}
            edit={edit}
            remote={(field, value, editing) => change(row.id, (r) => receive(r, field, value, editing))}
            back={() => setOpen(undefined)}
          />
        ) : (
          <Grid rows={rows} like={like} edit={edit} open={setOpen} theme={theme} setTheme={setTheme} />
        )}
      </div>
      <figcaption>
        A working copy with made-up records. Edit a cell in place, or open a record: a scripted colleague joins
        you in it and edits at the same time.
      </figcaption>
    </figure>
  );
}

const columns = {
  id: 'ID',
  title: 'Opportunity name',
  customer: 'Customer',
  status: 'Status',
  stage: 'Stage',
  value: 'Value',
  due: 'Due date',
  people: 'Assignees',
  liked: 'Priority',
};

function Grid({
  rows,
  like,
  edit,
  open,
  theme,
  setTheme,
}: {
  rows: Opportunity[];
  like: (id: string) => void;
  edit: Edit;
  open: (id: string) => void;
  theme: string;
  setTheme: (t: keyof typeof themes) => void;
}) {
  const [search, setSearch] = useState('');
  const [overdue, setOverdue] = useState(true);
  const [priority, setPriority] = useState(false);
  const [closed, setClosed] = useState<string[]>([]);
  const [sort, setSort] = useState<{ by: keyof typeof columns; up: boolean }>();

  const won = rows.filter((r) => r.stage === 'Bid won');
  const lost = rows.filter((r) => r.stage === 'Bid lost');
  const active = rows.filter((r) => !won.includes(r) && !lost.includes(r));
  const total = (list: Opportunity[]) => list.reduce((sum, r) => sum + r.value, 0);
  const target = 250_000;
  const reached = Math.round((total(won) / target) * 100);

  const words = search.trim().toLowerCase();
  const shown = rows.filter(
    (r) =>
      (!priority || r.liked) &&
      (overdue || groupOf(r.due) !== 'Overdue') &&
      `${r.id} ${r.title} ${r.customer} ${r.stage} ${r.people.join(' ')}`.toLowerCase().includes(words),
  );
  if (sort) {
    shown.sort((a, b) => {
      const [x, y] = [a[sort.by], b[sort.by]];
      const order = typeof x === 'number' && typeof y === 'number' ? x - y : String(x).localeCompare(String(y));
      return sort.up ? order : -order;
    });
  }

  return (
    <div className="hub-view">
      <div className="hub-dash">
        <p className="hub-hello">Welcome back!</p>
        <p>Quarterly pipeline overview, 11 January 2027</p>
        <dl className="hub-stats">
          <div>
            <dt>Assigned to you</dt>
            <dd>{active.filter((r) => r.people.includes('You')).length}</dd>
          </div>
          <div>
            <dt>Won deals</dt>
            <dd>{won.length}</dd>
          </div>
          <div>
            <dt>Conversion</dt>
            <dd>{Math.round((won.length / (won.length + lost.length || 1)) * 100)}%</dd>
          </div>
          <div className="hub-value">
            <dt>Pipeline value</dt>
            <dd>{money(total(active))}</dd>
          </div>
        </dl>
        <div className="hub-target">
          <p>
            Quarterly target: {money(total(won))} of {money(target)}
          </p>
          <strong>{reached}%</strong>
          <i style={{ '--reached': `${Math.min(reached, 100)}%` } as CSSProperties} />
        </div>
      </div>

      <div className="hub-toolbar">
        <label className="hub-search">
          <Icon name="search" />
          <input
            type="search"
            aria-label="Search opportunities"
            placeholder="Search opportunities…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </label>
        <label className="hub-switch">
          <input type="checkbox" role="switch" checked={overdue} onChange={(e) => setOverdue(e.target.checked)} />
          Show overdue
        </label>
        <button className="hub-button" aria-pressed={priority} onClick={() => setPriority(!priority)}>
          <Icon name="heart" />
          Priority
        </button>
        <div className="hub-themes" role="group" aria-label="Colour theme">
          {(Object.keys(themes) as (keyof typeof themes)[]).map((t) => (
            <button
              key={t}
              style={tint(themes[t])}
              aria-label={t}
              title={t}
              aria-pressed={t === theme}
              onClick={() => setTheme(t)}
            />
          ))}
        </div>
      </div>

      <div className="hub-scroll">
        <table>
          <thead>
            <tr>
              {(Object.keys(columns) as (keyof typeof columns)[]).map((c) => (
                <th
                  key={c}
                  data-col={c}
                  aria-sort={sort?.by === c ? (sort.up ? 'ascending' : 'descending') : undefined}
                >
                  <button onClick={() => setSort({ by: c, up: sort?.by === c ? !sort.up : true })}>{columns[c]}</button>
                </th>
              ))}
            </tr>
          </thead>
          {/* One body, so a row that changes group is moved, not rebuilt, and keeps the focus */}
          <tbody>
            {groups.map((g) => {
              const inGroup = shown.filter((r) => groupOf(r.due) === g);
              const isOpen = !closed.includes(g);
              if (!inGroup.length) return [];
              return [
                <tr key={g} className="hub-group" data-group={g}>
                  <th colSpan={9} scope="colgroup">
                    <button
                      aria-expanded={isOpen}
                      onClick={() => setClosed(isOpen ? [...closed, g] : closed.filter((c) => c !== g))}
                    >
                      <Icon name="down" />
                      {g} <span>{inGroup.length}</span>
                    </button>
                  </th>
                </tr>,
                ...(isOpen ? inGroup : []).map((r) => (
                  <tr key={r.id} className="hub-row" data-liked={r.liked}>
                    <td data-col="id">{r.id}</td>
                    <td data-col="title">
                      <button className="hub-open" data-open={r.id} onClick={() => open(r.id)}>
                        {r.title}
                      </button>
                    </td>
                    <td data-col="customer">{r.customer}</td>
                    <td data-col="status">
                      <Pill
                        label={`Status of ${r.title}`}
                        options={statuses}
                        value={r.status}
                        onChange={(e) => edit(r.id, 'status', e.target.value)}
                      />
                    </td>
                    <td data-col="stage">
                      <Pill
                        label={`Stage of ${r.title}`}
                        options={stages}
                        value={r.stage}
                        onChange={(e) => edit(r.id, 'stage', e.target.value)}
                      />
                    </td>
                    <td data-col="value">
                      <Money
                        aria-label={`Value of ${r.title}`}
                        value={r.value}
                        onValue={(n) => edit(r.id, 'value', n)}
                      />
                    </td>
                    <td data-col="due">
                      <DateInput
                        aria-label={`Due date of ${r.title}`}
                        value={r.due}
                        onValue={(d) => {
                          setClosed(closed.filter((c) => c !== groupOf(d)));
                          edit(r.id, 'due', d);
                        }}
                      />
                    </td>
                    <td data-col="people">
                      <span className="hub-people">
                        {r.people.map((p) => (
                          <Avatar key={p} name={p} />
                        ))}
                      </span>
                    </td>
                    <td data-col="liked">
                      <Heart row={r} onClick={() => like(r.id)} />
                    </td>
                  </tr>
                )),
              ];
            }).flat()}
          </tbody>
        </table>
        {!shown.length && <p className="hub-empty">No opportunities match.</p>}
      </div>
    </div>
  );
}

const fields: Record<Field, string> = {
  title: 'Opportunity title',
  customer: 'Customer',
  status: 'Status',
  stage: 'Sales stage',
  due: 'Expected closing',
  rfq: 'Client RFQ number',
  terms: 'Delivery terms',
  value: 'Amount',
  note: 'Description',
};
const after = (list: string[], value: string) => list[(list.indexOf(value) + 1) % list.length];

/** What Sara would put in each field */
const sarasEdit: Record<Field, (r: Opportunity) => string | number> = {
  title: (r) => `${r.title}, revised`,
  customer: (r) => `${r.customer} (site 2)`,
  status: (r) => after(Object.keys(statuses), r.status),
  stage: (r) => after(Object.keys(stages), r.stage),
  due: () => '2027-01-20',
  rfq: (r) => `${r.rfq}-B`,
  terms: (r) => after(terms, r.terms),
  value: (r) => r.value + 1500,
  note: (r) => `${r.note} Supplier has stock.`,
};

function Form({
  row,
  like,
  edit,
  remote,
  back,
}: {
  row: Opportunity;
  like: (id: string) => void;
  edit: Edit;
  remote: (field: Field, value: string | number, editing?: string) => void;
  back: () => void;
}) {
  const [here, setHere] = useState(false);
  const [saraIn, setSaraIn] = useState<Field>();
  const [clash, setClash] = useState<Field>();
  const [landed, setLanded] = useState<Field>();
  const [saved, setSaved] = useState<'Saved' | 'Unsaved' | 'Saving…'>('Saved');
  const [log, setLog] = useState<string[]>([]);
  const timers = useRef<number[]>([]);
  const mine = useRef(new Set<Field>());
  const latest = useRef(row);
  latest.current = row;

  const later = (ms: number, run: () => void) => timers.current.push(window.setTimeout(run, ms));
  const say = (text: string) => setLog((l) => [...l, text]);

  function saraEdits(field: Field) {
    const value = sarasEdit[field](latest.current);
    setSaraIn(field);
    setLanded(undefined);
    later(1600, () => {
      const editing = (document.activeElement as HTMLElement | null)?.dataset.field;
      remote(field, value, editing);
      if (editing === field) {
        setClash(field);
        say(`You and Sara are both in ${fields[field]}. Your text stays as you type it, and the last save wins.`);
      } else {
        setLanded(field);
        say(
          mine.current.has(field)
            ? `Sara changed ${fields[field]} after you had left it, so hers is the latest.`
            : `Sara changed ${fields[field]}. Your copy updated without a reload.`,
        );
      }
    });
    later(3000, () => setSaraIn(undefined));
  }

  useEffect(() => {
    later(900, () => {
      setHere(true);
      say('Sara opened this record.');
    });
    later(2200, () => saraEdits('terms'));
    return () => {
      timers.current.forEach(clearTimeout);
      timers.current = [];
    };
    // Sara arrives once per opened record
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function type(field: Field, value: string | number) {
    edit(row.id, field, value);
    setSaved('Unsaved');
    // The first time you edit, Sara goes for the same field, to show what happens
    if (!mine.current.size && here && !saraIn) later(700, () => saraEdits(field));
    mine.current.add(field);
  }
  function save() {
    if (saved !== 'Unsaved') return;
    setSaved('Saving…');
    later(600, () => {
      setSaved((s) => (s === 'Saving…' ? 'Saved' : s));
      if (clash) say(`Saved. Yours was the last save, so your ${fields[clash]} is kept.`);
      setClash(undefined);
    });
  }

  const control = (field: Field) => {
    const same = { id: `hub-${field}`, 'data-field': field };
    if (field === 'value') return <Money {...same} value={row.value} onValue={(n) => type(field, n)} />;
    if (field === 'due') return <DateInput {...same} value={row.due} onValue={(d) => type(field, d)} />;
    const all = { ...same, value: row[field], onChange: (e: { target: { value: string } }) => type(field, e.target.value) };
    if (field === 'note') return <textarea {...all} rows={3} />;
    if (field === 'status' || field === 'stage')
      return <Pill {...all} label={fields[field]} options={field === 'status' ? statuses : stages} />;
    if (field === 'terms')
      return (
        <select {...all}>
          {terms.map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
      );
    return <input {...all} maxLength={80} />;
  };

  return (
    <div className="hub-view hub-form" onBlur={save}>
      <div className="hub-head">
        <div className="hub-actions">
          <button className="hub-back" onClick={back}>
            <Icon name="back" />
            Back to Hub
          </button>
          <span className="hub-saved" data-state={saved} role="status">
            {saved}
          </span>
          <button className="hub-save" onClick={save}>
            Save
          </button>
        </div>
        <p className="hub-title">{row.title || row.id}</p>
        <div className="hub-meta">
          <span># {row.id}</span>
          <span className="hub-badge" style={tint(statuses[row.status as keyof typeof statuses])}>
            {row.status}
          </span>
          <span className="hub-people">
            {row.people.map((p) => (
              <Avatar key={p} name={p} />
            ))}
          </span>
          <Heart row={row} onClick={() => like(row.id)} />
        </div>
        <p className="hub-viewers">
          {here && (
            <>
              <Icon name="eye" /> 1 viewing
              <span className="hub-viewer" style={tint(people.Sara)}>
                <Avatar name="Sara" /> Sara
                {saraIn && <i />}
              </span>
            </>
          )}
        </p>
      </div>
      <div className="hub-body">
        <div className="hub-fields">
          <p className="hub-section">Basic information</p>
          {(Object.keys(fields) as Field[]).map((f) => (
            <div
              key={f}
              className="hub-field"
              data-live={saraIn === f}
              data-landed={landed === f}
              style={tint(people.Sara)}
            >
              <label htmlFor={`hub-${f}`}>
                {fields[f]}
                {saraIn === f && <Avatar name="Sara" />}
              </label>
              {control(f)}
              {clash === f && <p className="hub-note">Sara is in this field too. Your text stays.</p>}
            </div>
          ))}
        </div>
        <div className="hub-activity">
          <p className="hub-section">Activity</p>
          <div className="hub-comment">
            <Avatar name="Omar" />
            <p>
              <strong>Omar</strong> Supplier replied this morning, prices are in the file.
            </p>
          </div>
          <div role="log">
            {log.map((text, i) => (
              <p key={i} className="hub-event">
                {text}
              </p>
            ))}
          </div>
          <p className="hub-hint">Edit any field and stay in it: Sara will try the same one.</p>
        </div>
      </div>
    </div>
  );
}
