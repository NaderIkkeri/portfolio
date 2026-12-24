import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { test } from 'node:test';
import { groupOf, opportunities, receive } from '../src/opportunities.ts';
import { companies, person, products, projects, streams } from '../src/content.ts';

const ids = streams.map((s) => s.id);

test('every project is in a stream, and every stream has a project', () => {
  for (const p of projects) assert.ok(ids.includes(p.stream), `${p.name}: unknown stream "${p.stream}"`);
  for (const id of ids) assert.ok(projects.some((p) => p.stream === id), `${id} has no project`);
});

test('every picture and the CV exist in public/', () => {
  const files = [person.cv, ...companies.map((c) => c.logo), ...products.map((p) => p.still)];
  for (const file of files) assert.ok(existsSync(`public${file}`), `missing: public${file}`);
});

test('every link is https or a section of the page', () => {
  const sections = [...ids, 'contact'].map((id) => `#${id}`);
  const links = [
    person.linkedin,
    person.github,
    ...companies.map((c) => c.url),
    ...products.flatMap((p) => p.demo ?? []),
    ...projects.flatMap((p) => p.link?.href ?? []),
  ];
  for (const link of links) {
    const ok = sections.includes(link) || (URL.canParse(link) && new URL(link).protocol === 'https:');
    assert.ok(ok, `bad link: "${link}"`);
  }
});

test('Opportunity Hub: a change from someone else lands, except in the field you are in', () => {
  const mine = { ...opportunities[0], value: 100 };
  assert.equal(receive(mine, 'value', 200).value, 200);
  assert.equal(receive(mine, 'value', 200, 'title').value, 200);
  assert.equal(receive(mine, 'value', 200, 'value').value, 100);
});

test('Opportunity Hub: rows are grouped by due date, counted from Monday 11 January 2027', () => {
  const due = ['2027-01-10', '2027-01-11', '2027-01-12', '2027-01-13', '2027-01-17', '2027-01-18', '2027-01-24', '2027-01-25', ''];
  assert.deepEqual(due.map(groupOf), ['Overdue', 'Today', 'Tomorrow', 'Wednesday', 'Sunday', 'Next week', 'Next week', 'Later', 'No date']);
});
