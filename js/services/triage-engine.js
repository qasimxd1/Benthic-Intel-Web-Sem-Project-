/* Converted from src/services/triageEngine.js (ES module -> classic script). Logic unchanged. */
(function (BI) {
'use strict';
/**
 * Rule-based triage engine (not machine learning).
 * Every decision comes from a named rule, and the result lists each rule with whether it fired,
 * so the justification shown to the user is the real logic, not a guess.
 */

const CATEGORIES = {
  POLLUTION: 'Pollution',
  STRANDED: 'Stranded animal',
  ILLEGAL_FISHING: 'Illegal fishing',
  FLOOD: 'Flood risk',
  GENERAL: 'General marine concern',
};

const DEPARTMENTS = {
  POLLUTION: 'Marine Pollution Response Unit',
  STRANDED: 'Wildlife Rescue Team',
  ILLEGAL_FISHING: 'Fisheries Compliance Desk',
  FLOOD: 'Disaster Management Cell',
  GENERAL: 'Duty Officer (general queue)',
};

const TYPE_TO_CATEGORY = {
  pollution: 'POLLUTION',
  stranded: 'STRANDED',
  'illegal-fishing': 'ILLEGAL_FISHING',
  flood: 'FLOOD',
};

// Keywords are matched as whole word starts (\bword), so "net" does not match "internet".
const KEYWORDS = {
  POLLUTION: ['oil', 'spill', 'sheen', 'chemical', 'plastic', 'sewage', 'waste'],
  STRANDED: ['stranded', 'beached', 'dead', 'turtle', 'dolphin', 'whale', 'dugong'],
  ILLEGAL_FISHING: ['net', 'trawl', 'poach', 'dynamite', 'illegal', 'unlicensed'],
  FLOOD: ['flood', 'waterlogged', 'overflow', 'surge', 'inundat'],
};

const LIFE_RISK_WORDS = ['child', 'people', 'drown', 'injur', 'trapped', 'missing'];
const PRIORITIES = ['P1', 'P2', 'P3', 'P4'];

function findWords(text, words) {
  return words.filter((w) => new RegExp(`\\b${w}`, 'i').test(text));
}

function raise(priority) {
  const index = PRIORITIES.indexOf(priority);
  return PRIORITIES[Math.max(0, index - 1)];
}

/**
 * @param {{type: string, severity: number, location: string, description: string}} input
 * @returns {{category: string, department: string, priority: string, rules: Array<{id: string, text: string, fired: boolean}>, fired: Array<{id: string, text: string}>}}
 */
function triage(input) {
  const text = `${input.location || ''} ${input.description || ''}`;
  const severity = Math.min(5, Math.max(1, Math.round(Number(input.severity) || 1)));
  const rules = [];

  // R1: an explicit type selected by the user sets the category directly.
  let categoryKey = TYPE_TO_CATEGORY[input.type] || null;
  const r1Fired = Boolean(categoryKey);
  rules.push({
    id: 'R1',
    text: r1Fired
      ? `The reporter selected the type "${input.type}", so the category is set directly.`
      : 'No specific type was selected, so keywords decide the category (rule R2).',
    fired: r1Fired,
  });

  // R2: when the type is unknown, keywords decide the category.
  let matchedWords = [];
  if (!categoryKey) {
    for (const [key, words] of Object.entries(KEYWORDS)) {
      const hits = findWords(text, words);
      if (hits.length && !matchedWords.length) {
        categoryKey = key;
        matchedWords = hits;
      }
    }
  }
  rules.push({
    id: 'R2',
    text: matchedWords.length
      ? `Keyword match "${matchedWords.join('", "')}" points to ${CATEGORIES[categoryKey]}.`
      : 'No keyword match, so the report goes to the general queue.',
    fired: !r1Fired && matchedWords.length > 0,
  });
  if (!categoryKey) categoryKey = 'GENERAL';

  // R3: severity sets the base priority (5 and 4 are P1, 3 is P2, 2 is P3, 1 is P4).
  let priority = severity >= 4 ? 'P1' : severity === 3 ? 'P2' : severity === 2 ? 'P3' : 'P4';
  rules.push({
    id: 'R3',
    text: `Severity ${severity} of 5 sets the base priority to ${priority}.`,
    fired: true,
  });

  // R4: floods at severity 3 or more are escalated because they can spread quickly.
  const r4Fired = categoryKey === 'FLOOD' && severity >= 3 && priority !== 'P1';
  if (r4Fired) priority = raise(priority);
  rules.push({
    id: 'R4',
    text: r4Fired
      ? 'Flood risk at severity 3 or more is escalated by one level.'
      : 'Flood escalation does not apply to this report.',
    fired: r4Fired,
  });

  // R5: any life-risk word raises priority by one level, to P1 at most.
  const lifeHits = findWords(text, LIFE_RISK_WORDS);
  const r5Fired = lifeHits.length > 0 && priority !== 'P1';
  if (r5Fired) priority = raise(priority);
  rules.push({
    id: 'R5',
    text: lifeHits.length
      ? `Life-risk words "${lifeHits.join('", "')}" raise priority by one level.`
      : 'No life-risk words found.',
    fired: r5Fired,
  });

  const fired = rules.filter((r) => r.fired).map(({ id, text: t }) => ({ id, text: t }));
  return {
    category: CATEGORIES[categoryKey],
    department: DEPARTMENTS[categoryKey],
    priority,
    rules,
    fired,
  };
}

BI.triage = { CATEGORIES, DEPARTMENTS, triage };
})((window.BI = window.BI || {}));
