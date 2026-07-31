# Recent Knowledge Registration Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the exploration page's inquiry-status rows with clickable official knowledge registration rows and a details view.

**Architecture:** Reuse the in-memory `entries` data loaded from the official JSON database. Add a small rendering function for a selected registration's detail view, and route both registration rows and search cards to that function.

**Tech Stack:** Static HTML, CSS, browser JavaScript, Node.js built-in test runner.

## Global Constraints

- Use only the official `숙련자_노하우_DB.json` entries for the registration list.
- Do not show inquiry data or a `답변 완료` status in the registration list.
- Preserve existing Q&A matching, search, and case-registration behavior.

---

### Task 1: Registration-list contract

**Files:**
- Modify: `tests/knowledge.test.mjs`

**Interfaces:**
- Consumes: `src/app.js` text.
- Produces: regression checks for the registration-list UI contract.

- [ ] **Step 1: Write the failing test**

```js
test('renders recent knowledge registrations without inquiry completion status', () => {
  const app = readFileSync(new URL('../src/app.js', import.meta.url), 'utf8');
  assert.match(app, /최근 노하우 등록/);
  assert.doesNotMatch(app, /답변 완료/);
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test`

Expected: FAIL because `src/app.js` still renders `최근 문의 현황` and `답변 완료`.

- [ ] **Step 3: Implement the smallest UI copy change**

Replace the inquiry heading and fixed inquiry strings in `explore()` with registration list copy generated from `entries`.

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test`

Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add tests/knowledge.test.mjs src/app.js
git commit -m "feat: show recent knowledge registrations"
```

### Task 2: Registration detail navigation

**Files:**
- Modify: `src/app.js`
- Modify: `tests/knowledge.test.mjs`

**Interfaces:**
- Consumes: one official knowledge entry with `id`, `상황`, `원인`, `조치`, `주의점`, `관련팁`, and `출처`.
- Produces: `showKnowledgeDetail(entry)` and click handlers for `.recent-row`.

- [ ] **Step 1: Write the failing test**

```js
test('connects registration rows to the official knowledge detail view', () => {
  const app = readFileSync(new URL('../src/app.js', import.meta.url), 'utf8');
  assert.match(app, /function showKnowledgeDetail\(e\)/);
  assert.match(app, /showKnowledgeDetail\(entries\.find/);
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test`

Expected: FAIL because no `showKnowledgeDetail` function exists.

- [ ] **Step 3: Implement the detail renderer**

Add `showKnowledgeDetail(e)` to render the selected entry's title, category, situation, cause, action, caution, related tip, source, and ID. Add a back button that returns to `explore()`.

- [ ] **Step 4: Wire row clicks**

Render each registration row with `data-id`, find that ID in `entries` when clicked, then call `showKnowledgeDetail`.

- [ ] **Step 5: Run test to verify it passes**

Run: `npm test`

Expected: all tests PASS.

- [ ] **Step 6: Commit**

```bash
git add tests/knowledge.test.mjs src/app.js
git commit -m "feat: add knowledge registration details"
```

### Task 3: Offline package refresh

**Files:**
- Modify: `제출용_오프라인/index.html`
- Modify: `Legacy_Keeper_제출용.zip`

**Interfaces:**
- Consumes: the updated `index.html`, `src/app.js`, `src/knowledge.js`, and official JSON data.
- Produces: an offline ZIP whose extracted `index.html` runs the revised registration list.

- [ ] **Step 1: Regenerate the offline HTML**

Run: `node scripts/build-offline.mjs`

- [ ] **Step 2: Recreate the submission ZIP**

Run: `Compress-Archive -LiteralPath '제출용_오프라인\index.html','제출용_오프라인\styles.css' -DestinationPath 'Legacy_Keeper_제출용.zip' -Force`

- [ ] **Step 3: Run final verification**

Run: `npm test`

Expected: all tests PASS.

- [ ] **Step 4: Commit source changes**

```bash
git add 제출용_오프라인/index.html Legacy_Keeper_제출용.zip
git commit -m "build: refresh offline submission package"
```
