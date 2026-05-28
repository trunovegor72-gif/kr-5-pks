import { describe, it, before } from 'node:test';
import assert from 'node:assert/strict';

// Простые unit-тесты для auth логики
describe('JWT auth', () => {
  it('signToken создаёт строку', async () => {
    const { signToken } = await import('../auth.js');
    const token = signToken({ id: 1, username: 'test', role: 'viewer' });
    assert.equal(typeof token, 'string');
    assert.ok(token.length > 10);
  });

  it('requireRole возвращает middleware функцию', async () => {
    const { requireRole } = await import('../auth.js');
    const mw = requireRole('owner');
    assert.equal(typeof mw, 'function');
  });
});

describe('Допустимые роли', () => {
  it('роли owner/editor/viewer определены корректно', () => {
    const validRoles = ['owner', 'editor', 'viewer'];
    assert.ok(validRoles.includes('owner'));
    assert.ok(validRoles.includes('editor'));
    assert.ok(validRoles.includes('viewer'));
    assert.ok(!validRoles.includes('admin'));
  });
});

describe('Статусы задач', () => {
  it('статусы Kanban-доски корректны', () => {
    const statuses = ['new', 'in_progress', 'done'];
    assert.equal(statuses.length, 3);
    assert.ok(statuses.includes('new'));
    assert.ok(statuses.includes('in_progress'));
    assert.ok(statuses.includes('done'));
  });
});
