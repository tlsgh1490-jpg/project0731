const STORAGE_KEY = 'legacy-keeper-cases';
const relatedTerms = { 가마: ['소성', '소성로'], 킬른: ['소성', '소성로'], 불꽃: ['화염', '버너'], 주름: ['사행', '코팅'], 흔들림: ['사행', '진동'], 끈적: ['점도', '슬러리'], 새는: ['누설', '안전'] };
const genericTerms = new Set(['제품', '작업', '문제', '상황', '방법', '알려줘', '도와줘', '확인', '발생', '안돼요', '안됨', '어떻게', '왜']);
const MINIMUM_MATCH_SCORE = 4;

const suffix = /(으로|에서|에게|은|는|이|가|을|를|에|와|과|도|만|의|로)$/;
const tokenize = (value = '') => value.toLowerCase().replace(/[^0-9a-z가-힣]+/g, ' ').split(/\s+/).filter(Boolean).flatMap((term) => {
  const stem = term.replace(suffix, '');
  return stem && stem !== term ? [term, stem] : [term];
});
const fieldText = (entry) => [entry.카테고리, ...(entry.태그 || []), entry.상황, entry.원인, entry.조치, entry.주의점, entry.관련팁].join(' ');

export function rankKnowledge(query, entries, limit = 3) {
  const terms = tokenize(query).filter((term) => !genericTerms.has(term)).flatMap((term) => [term, ...(relatedTerms[term] || [])]);
  return entries.map((entry) => {
    const text = fieldText(entry).toLowerCase();
    const score = terms.reduce((total, term) => total + (entry.카테고리 === term ? 12 : entry.카테고리.includes(term) ? 7 : 0) + (entry.태그.some((tag) => tag.toLowerCase() === term) ? 7 : entry.태그.some((tag) => tag.toLowerCase().includes(term)) ? 4 : 0) + (text.includes(term) ? 1 : 0), 0);
    return { entry, score };
  }).filter(({ score }) => score >= MINIMUM_MATCH_SCORE).sort((a, b) => b.score - a.score).slice(0, limit).map(({ entry }) => entry);
}

export function findCandidates(query, entries) {
  return rankKnowledge(query, entries, Number.POSITIVE_INFINITY);
}

export const filterByCategory = (entries, category) => category === '전체' ? entries : entries.filter((entry) => entry.카테고리 === category);

export function createAnswer(entry) {
  const actions = entry.조치.split(/\s(?=\d\)|\d\.)/).map((item) => item.replace(/^\d\)?\s*/, '').trim()).filter(Boolean);
  return { lead: `먼저 ${entry.조치.split(/\d\)/)[0].trim()} 확인해 보세요. ${entry.주의점}`, actions: actions.length ? actions : [entry.조치], details: entry };
}

export function structureCase(text) {
  const category = /소성/.test(text) ? '소성' : /믹|슬러리/.test(text) ? '믹싱' : /코팅|집전체|장력/.test(text) ? '코팅' : /NMP|안전/.test(text) ? '안전' : '설비관리';
  const hasCause = /원인|때문|파손|불량|마모/.test(text);
  const action = (text.match(/(조정|교체|중지|확인|세척|가동)[^.]{0,70}/) || [])[0] || '확인 필요';
  return { 제목: `${category} 현장 사례`, 카테고리: category, 태그: tokenize(text).slice(0, 4), 상황: text, 원인: hasCause ? '사용자 입력에서 확인된 원인' : '확인 필요', 조치: action, 결과: /해결|안정|감소|없었/.test(text) ? '사용자 입력에서 개선 결과 확인' : '확인 필요', 주의점: '확인 필요', 검토상태: '검토 전' };
}

export function loadCases(storage = globalThis.localStorage) { try { return JSON.parse(storage?.getItem(STORAGE_KEY) || '[]'); } catch { return []; } }
export function saveCase(caseData, storage = globalThis.localStorage) { const cases = [{ ...caseData, id: `UC-${Date.now()}`, 등록일: new Date().toLocaleDateString('ko-KR') }, ...loadCases(storage)]; storage.setItem(STORAGE_KEY, JSON.stringify(cases)); return cases; }
