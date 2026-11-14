import test from 'node:test';
import assert from 'node:assert/strict';
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { testServer } from './test-server.js';

test('menu category changes preserve identity and require reassignment on deletion', { timeout: 25000 }, async t => {
  const { base, directory } = await testServer(t);
  async function request(route, method = 'GET', data) {
    const response = await fetch(base + route, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return { status: response.status, body: await response.json() };
  }

  const { body: initial } = await request('/api/menu');
  assert.equal(initial.items[0].category, 'напитки');
  assert.deepEqual(initial.activeOrder, [1, 2]);

  const custom = { id: 'category_coffee', name: 'Кофе' };
  const items = initial.items.map(item => item.id === 1 ? { ...item, category: custom.id } : item);
  assert.equal((await request('/api/menu', 'PUT', { categories: [custom, ...initial.categories], items })).status, 200);
  const renamed = { ...custom, name: 'Кофейная карта' };
  const categories = [...initial.categories, renamed];
  assert.equal((await request('/api/menus/main', 'PUT', { categories })).status, 200);
  assert.equal((await request('/api/menu', 'PUT', { categories: initial.categories })).status, 400);
  assert.equal((await request('/api/menu', 'PUT', {
    items: [{ ...items[0], category: [custom.id, 'напитки'] }, items[1]],
  })).status, 400);
  const stored = JSON.parse(await fs.readFile(path.join(directory, 'menu.json'), 'utf8'));
  assert.deepEqual(stored.menus[0].categories, categories);
  assert.equal(stored.menus[0].items[0].category, custom.id);

  const { body: newMenu } = await request('/api/menus', 'POST', { name: 'Второе меню' });
  assert.deepEqual(newMenu.categories, initial.categories);
  const { body: restored } = await request('/api/menus/main/activate', 'POST');
  assert.deepEqual(restored.categories, categories);

  const imported = await request('/api/menus/import-photo', 'POST', {
    commit: true,
    mode: 'append',
    targetMenuId: 'main',
    menuName: 'Дополнение',
    items: [{ name: 'Лимонад клубничный', price: 170, category: 'напитки' }],
  });
  assert.equal(imported.status, 200);
  assert.deepEqual(imported.body.categories, categories);
  assert.equal(imported.body.items.find(item => item.id === 1).category, custom.id);
  assert.equal(imported.body.items.find(item => item.name === 'Лимонад клубничный').category, 'напитки');

  const categoryAssignments = [{ itemId: 1, categoryId: 'еда' }];
  assert.equal((await request('/api/menus/main', 'PUT', {
    categories: initial.categories,
    previousCategories: initial.categories,
    categoryAssignments,
  })).status, 409);
  const { status, body } = await request('/api/menus/main', 'PUT', {
    categories: initial.categories,
    previousCategories: categories,
    categoryAssignments,
  });
  assert.equal(status, 200);
  assert.equal(body.updatedMenu.items[0].category, 'еда');
  assert.equal(body.items[0].category, 'еда');
  assert.deepEqual(body.activeOrder.slice(0, 2), [1, 2]);
  assert.equal(body.items.length, 3);
});
