import test from 'node:test';
import assert from 'node:assert/strict';
import Application from '../models/Application.js';

test('company and role are required', () => {
  const { errors } = new Application({}).validateSync();
  assert.ok(errors.company && errors.role);
});

test('unknown status is rejected', () => {
  const doc = new Application({ company: 'A', role: 'B', status: 'Maybe' });
  assert.ok(doc.validateSync().errors.status);
});

test('status defaults to Applied', () => {
  assert.equal(new Application({ company: 'A', role: 'B' }).status, 'Applied');
});
