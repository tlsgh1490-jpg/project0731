import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { rankKnowledge, findCandidates, structureCase, createAnswer, filterByCategory, loadCases, saveCase } from '../src/knowledge.js';

const entries = JSON.parse(readFileSync(new URL('../숙련자_노하우_DB.json', import.meta.url)));
const memoryStorage = () => { const store = new Map(); return { getItem: (k) => store.get(k) ?? null, setItem: (k,v) => store.set(k,v) }; };

test('ranks the furnace restart knowledge for a restart defect query', () => {
  assert.equal(rankKnowledge('소성로 재가동 후 불량률이 높아요', entries)[0].id, 'KH-001');
});
test('finds coating know-how from a loose everyday phrasing', () => {
  assert.equal(rankKnowledge('코팅이 잘 안돼요', entries)[0].id, 'KH-004');
});
test('does not match a generic product-work question to a specific process know-how', () => {
  assert.equal(rankKnowledge('제품 작업 문제 알려줘', entries).length, 0);
});
test('returns every related candidate and maps a kiln synonym to calcination', () => {
  const results = findCandidates('가마 온도 문제', entries);
  assert.ok(results.length >= 3);
  assert.equal(results[0].카테고리, '소성');
  assert.ok(results.filter((entry) => entry.카테고리 === '소성').length >= 3);
});
test('marks absent case details as requiring confirmation', () => {
  assert.equal(structureCase('코팅 중 집전체가 한쪽으로 밀렸고 장력을 조정했습니다.').원인, '확인 필요');
});
test('creates an answer that keeps its source action', () => {
  assert.match(createAnswer(entries[0]).actions.join(' '), /4시간/);
});
test('returns only coating entries for a coating category filter', () => {
  assert.ok(filterByCategory(entries, '코팅').every((entry) => entry.카테고리 === '코팅'));
});
test('saves and reloads a submitted draft through injected storage', () => {
  const storage = memoryStorage(); saveCase({ 제목: '집전체 사행', 검토상태: '검토 전' }, storage);
  assert.equal(loadCases(storage)[0].제목, '집전체 사행');
});
test('contains the accessible application shell', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  assert.match(html, /<nav[^>]*aria-label="주요 메뉴"/); assert.match(html, /id="app"/);
});
test('renders recent knowledge registrations instead of inquiry completion rows', () => {
  const app = readFileSync(new URL('../src/app.js', import.meta.url), 'utf8');
  assert.match(app, /최근 노하우 등록/);
  assert.doesNotMatch(app, /답변 완료/);
});
test('connects a knowledge registration row to the official detail view', () => {
  const app = readFileSync(new URL('../src/app.js', import.meta.url), 'utf8');
  assert.match(app, /function showKnowledgeDetail\(e\)/);
  assert.match(app, /showKnowledgeDetail\(entries\.find\(e=>e\.id===b\.dataset\.id\)\)/);
  assert.match(app, /<h2>원인<\/h2>/);
  assert.match(app, /<h2>주의점<\/h2>/);
});
test('uses dedicated knowledge card styling for the exploration reference layout', () => {
  const app = readFileSync(new URL('../src/app.js', import.meta.url), 'utf8');
  assert.match(app, /knowledge-card/);
});
