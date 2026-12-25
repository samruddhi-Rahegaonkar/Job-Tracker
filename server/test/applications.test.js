import test from 'node:test';
import assert from 'node:assert/strict';
import { applicationsToCsv, parseApplicationQuery } from '../lib/applications.js';

test('application list query applies safe defaults and bounded pagination', () => {
  const parsed = parseApplicationQuery({ page: '-2', limit: '1000', sort: 'unknown', status: 'Nope' });

  assert.equal(parsed.page, 1);
  assert.equal(parsed.limit, 100);
  assert.deepEqual(parsed.filter, {});
  assert.deepEqual(parsed.sort, { createdAt: -1 });
});

test('application list query escapes search and accepts known filters', () => {
  const parsed = parseApplicationQuery({
    page: '3',
    limit: '20',
    sort: 'company',
    status: 'Interview',
    q: 'a+b',
  });

  assert.equal(parsed.page, 3);
  assert.equal(parsed.limit, 20);
  assert.deepEqual(parsed.sort, { company: 1, createdAt: -1 });
  assert.equal(parsed.filter.status, 'Interview');
  assert.equal(parsed.filter.$or[0].company.test('a+b'), true);
  assert.equal(parsed.filter.$or[0].company.test('aaab'), false);
});

test('CSV export quotes fields and neutralizes spreadsheet formulas', () => {
  const csv = applicationsToCsv([
    {
      company: '=HYPERLINK("https://example.com")',
      role: 'Engineer, Intern',
      status: 'Applied',
      deadline: new Date('2026-01-02T00:00:00.000Z'),
      notes: 'First line\nSecond line',
      createdAt: null,
    },
  ]);

  assert.match(csv, /"'=HYPERLINK\(""https:\/\/example\.com""\)"/);
  assert.match(csv, /"Engineer, Intern"/);
  assert.match(csv, /"2026-01-02T00:00:00\.000Z"/);
  assert.match(csv, /"First line\nSecond line"/);
});
