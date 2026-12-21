// AUTO-GENERATED — DO NOT EDIT BY HAND.
// Source of truth: data/questions.json + data/decks.json.
// Regenerate with: npm run build:questions   (see CLAUDE.md §9)

// Compact question metadata for the Cloud Functions.
export interface BankEntry {
  /** The deck slug its answers are kept under (sessions/{code}/decks/{store}). */
  store: string;
  /** Describes today, so its part can be opened again after a few months. */
  checkIn?: boolean;
}

/** Every live question, keyed by id. */
export const BANK: Record<string, BankEntry> = {
  "FIN-018": {
    "store": "finances-money"
  },
  "FIN-004": {
    "store": "finances-money"
  },
  "FIN-011": {
    "store": "finances-money"
  },
  "FIN-025": {
    "store": "finances-money"
  },
  "FIN-030": {
    "store": "finances-money"
  },
  "FIN-037": {
    "store": "finances-money"
  },
  "FIN-019": {
    "store": "finances-money"
  },
  "FIN-021": {
    "store": "finances-money"
  },
  "FIN-024": {
    "store": "finances-money"
  },
  "FIN-026": {
    "store": "finances-money"
  },
  "FIN-027": {
    "store": "finances-money"
  },
  "FIN-028": {
    "store": "finances-money"
  },
  "FIN-033": {
    "store": "finances-money"
  },
  "FIN-034": {
    "store": "finances-money"
  },
  "FIN-035": {
    "store": "finances-money"
  },
  "FIN-036": {
    "store": "finances-money"
  },
  "FIN-038": {
    "store": "finances-money"
  },
  "FIN-039": {
    "store": "finances-money"
  },
  "DEAL-013": {
    "store": "deal-breakers"
  },
  "NEW-001": {
    "store": "work-money"
  },
  "NEW-002": {
    "store": "work-money"
  },
  "NEW-003": {
    "store": "work-money"
  },
  "NEW-004": {
    "store": "work-money"
  },
  "NEW-006": {
    "store": "work-money"
  },
  "NEW-010": {
    "store": "work-money"
  },
  "NEW-011": {
    "store": "work-money"
  },
  "NEW-012": {
    "store": "work-money"
  },
  "NEW-008": {
    "store": "work-money"
  },
  "NEW-005": {
    "store": "work-money"
  },
  "NEW-007": {
    "store": "work-money"
  },
  "NEW-009": {
    "store": "work-money"
  },
  "NEW-013": {
    "store": "work-money"
  },
  "NEW-014": {
    "store": "work-money"
  },
  "NEW-016": {
    "store": "work-money"
  },
  "NEW-017": {
    "store": "work-money"
  },
  "NEW-018": {
    "store": "work-money"
  },
  "NEW-019": {
    "store": "work-money"
  },
  "NEW-020": {
    "store": "work-money"
  },
  "NEW-021": {
    "store": "work-money"
  },
  "NEW-022": {
    "store": "work-money"
  },
  "NEW-023": {
    "store": "work-money"
  },
  "CONF-047": {
    "store": "conflict-communication"
  },
  "CONF-048": {
    "store": "conflict-communication"
  },
  "CONF-021": {
    "store": "conflict-communication"
  },
  "CONF-049": {
    "store": "conflict-communication"
  },
  "CONF-016": {
    "store": "conflict-communication"
  },
  "CONF-002": {
    "store": "conflict-communication"
  },
  "CONF-050": {
    "store": "conflict-communication"
  },
  "CONF-052": {
    "store": "conflict-communication"
  },
  "CONF-053": {
    "store": "conflict-communication"
  },
  "CONF-054": {
    "store": "conflict-communication"
  },
  "CONF-056": {
    "store": "conflict-communication"
  },
  "CONF-012": {
    "store": "conflict-communication"
  },
  "CONF-034": {
    "store": "conflict-communication"
  },
  "CONF-030": {
    "store": "conflict-communication"
  },
  "CONF-032": {
    "store": "conflict-communication"
  },
  "CONF-058": {
    "store": "conflict-communication"
  },
  "CONF-059": {
    "store": "conflict-communication"
  },
  "CONF-060": {
    "store": "conflict-communication"
  },
  "CONF-061": {
    "store": "conflict-communication"
  },
  "CONF-045": {
    "store": "conflict-communication"
  },
  "PAST-013": {
    "store": "past-baggage"
  },
  "SELF-012": {
    "store": "character-self-awareness"
  },
  "NOW-019": {
    "store": "where-we-are-now"
  },
  "US-110": {
    "store": "us-compatibility"
  },
  "NEW-024": {
    "store": "feelings-stress"
  },
  "NEW-025": {
    "store": "feelings-stress"
  },
  "NEW-027": {
    "store": "feelings-stress"
  },
  "NEW-028": {
    "store": "feelings-stress"
  },
  "NEW-029": {
    "store": "feelings-stress"
  },
  "NEW-030": {
    "store": "feelings-stress"
  },
  "NEW-031": {
    "store": "feelings-stress"
  },
  "NEW-032": {
    "store": "feelings-stress"
  },
  "NEW-033": {
    "store": "feelings-stress"
  },
  "NEW-034": {
    "store": "feelings-stress"
  },
  "NEW-036": {
    "store": "feelings-stress"
  },
  "NEW-037": {
    "store": "feelings-stress"
  },
  "NEW-026": {
    "store": "feelings-stress"
  },
  "NEW-035": {
    "store": "feelings-stress"
  },
  "NEW-041": {
    "store": "feelings-stress"
  },
  "NEW-042": {
    "store": "feelings-stress"
  },
  "NEW-043": {
    "store": "feelings-stress"
  },
  "NEW-038": {
    "store": "feelings-stress"
  },
  "NEW-039": {
    "store": "feelings-stress"
  },
  "NEW-040": {
    "store": "feelings-stress"
  },
  "NEW-044": {
    "store": "feelings-stress"
  },
  "FAITH-007": {
    "store": "faith-worship-practice"
  },
  "FAITH-010": {
    "store": "faith-worship-practice"
  },
  "FAITH-036": {
    "store": "faith-worship-practice"
  },
  "FAITH-031": {
    "store": "faith-worship-practice"
  },
  "FAITH-003": {
    "store": "faith-worship-practice"
  },
  "FAITH-033": {
    "store": "faith-worship-practice"
  },
  "FAITH-001": {
    "store": "faith-worship-practice"
  },
  "FAITH-004": {
    "store": "faith-worship-practice"
  },
  "FAITH-017": {
    "store": "faith-worship-practice"
  },
  "FAITH-021": {
    "store": "faith-worship-practice"
  },
  "FAITH-020": {
    "store": "faith-worship-practice"
  },
  "FAITH-015": {
    "store": "faith-worship-practice"
  },
  "FAITH-040": {
    "store": "faith-worship-practice"
  },
  "FAITH-028": {
    "store": "faith-worship-practice"
  },
  "FAITH-041": {
    "store": "faith-worship-practice"
  },
  "FAITH-042": {
    "store": "faith-worship-practice"
  },
  "FAITH-043": {
    "store": "faith-worship-practice"
  },
  "FAITH-012": {
    "store": "faith-worship-practice"
  },
  "FAITH-045": {
    "store": "faith-worship-practice"
  },
  "FAITH-025": {
    "store": "faith-worship-practice"
  },
  "FAITH-030": {
    "store": "faith-worship-practice"
  },
  "FAITH-024": {
    "store": "faith-worship-practice"
  },
  "FAITH-046": {
    "store": "faith-worship-practice"
  },
  "FAITH-018": {
    "store": "faith-worship-practice"
  },
  "FAITH-047": {
    "store": "faith-worship-practice"
  },
  "FAITH-022": {
    "store": "faith-worship-practice"
  },
  "FAITH-048": {
    "store": "faith-worship-practice"
  },
  "FAITH-016": {
    "store": "faith-worship-practice"
  },
  "FAITH-049": {
    "store": "faith-worship-practice"
  },
  "FAITH-050": {
    "store": "faith-worship-practice"
  },
  "NEW-045": {
    "store": "faith"
  },
  "NEW-048": {
    "store": "faith"
  },
  "NEW-050": {
    "store": "faith"
  },
  "NEW-051": {
    "store": "faith"
  },
  "NEW-052": {
    "store": "faith"
  },
  "NEW-053": {
    "store": "faith"
  },
  "NEW-056": {
    "store": "family"
  },
  "NEW-046": {
    "store": "faith"
  },
  "NEW-047": {
    "store": "faith"
  },
  "NEW-049": {
    "store": "faith"
  },
  "NEW-054": {
    "store": "faith"
  },
  "NEW-055": {
    "store": "faith"
  },
  "NEW-057": {
    "store": "faith"
  },
  "NEW-059": {
    "store": "faith"
  },
  "THEO-011": {
    "store": "theology-beliefs"
  },
  "THEO-012": {
    "store": "theology-beliefs"
  },
  "THEO-013": {
    "store": "theology-beliefs"
  },
  "THEO-014": {
    "store": "theology-beliefs"
  },
  "THEO-016": {
    "store": "theology-beliefs"
  },
  "THEO-017": {
    "store": "theology-beliefs"
  },
  "THEO-019": {
    "store": "theology-beliefs"
  },
  "THEO-020": {
    "store": "theology-beliefs"
  },
  "THEO-021": {
    "store": "theology-beliefs"
  },
  "THEO-022": {
    "store": "theology-beliefs"
  },
  "THEO-023": {
    "store": "theology-beliefs"
  },
  "THEO-024": {
    "store": "theology-beliefs"
  },
  "THEO-025": {
    "store": "theology-beliefs"
  },
  "THEO-026": {
    "store": "theology-beliefs"
  },
  "THEO-027": {
    "store": "theology-beliefs"
  },
  "THEO-028": {
    "store": "theology-beliefs"
  },
  "THEO-029": {
    "store": "theology-beliefs"
  },
  "THEO-030": {
    "store": "theology-beliefs"
  },
  "THEO-031": {
    "store": "theology-beliefs"
  },
  "NEW-060": {
    "store": "beliefs"
  },
  "NEW-061": {
    "store": "beliefs"
  },
  "NEW-062": {
    "store": "beliefs"
  },
  "NEW-063": {
    "store": "beliefs"
  },
  "NEW-064": {
    "store": "beliefs"
  },
  "NEW-065": {
    "store": "beliefs"
  },
  "NEW-066": {
    "store": "beliefs"
  },
  "NEW-068": {
    "store": "beliefs"
  },
  "NEW-084": {
    "store": "beliefs"
  },
  "NEW-069": {
    "store": "beliefs"
  },
  "NEW-070": {
    "store": "beliefs"
  },
  "NEW-071": {
    "store": "beliefs"
  },
  "NEW-072": {
    "store": "beliefs"
  },
  "NEW-073": {
    "store": "beliefs"
  },
  "NEW-074": {
    "store": "beliefs"
  },
  "NEW-075": {
    "store": "beliefs"
  },
  "NEW-076": {
    "store": "beliefs"
  },
  "NEW-077": {
    "store": "beliefs"
  },
  "NEW-078": {
    "store": "beliefs"
  },
  "NEW-079": {
    "store": "beliefs"
  },
  "NEW-080": {
    "store": "beliefs"
  },
  "NEW-081": {
    "store": "beliefs"
  },
  "NEW-082": {
    "store": "beliefs"
  },
  "NEW-083": {
    "store": "beliefs"
  },
  "INLAW-006": {
    "store": "in-laws-extended-family"
  },
  "PAST-014": {
    "store": "past-baggage"
  },
  "PAST-015": {
    "store": "past-baggage"
  },
  "PAST-027": {
    "store": "past-baggage"
  },
  "DEAL-026": {
    "store": "deal-breakers"
  },
  "US-088": {
    "store": "us-compatibility"
  },
  "INLAW-013": {
    "store": "in-laws-extended-family"
  },
  "INLAW-014": {
    "store": "in-laws-extended-family"
  },
  "INLAW-023": {
    "store": "in-laws-extended-family"
  },
  "INLAW-024": {
    "store": "in-laws-extended-family"
  },
  "INLAW-027": {
    "store": "in-laws-extended-family"
  },
  "INLAW-025": {
    "store": "in-laws-extended-family"
  },
  "INLAW-028": {
    "store": "in-laws-extended-family"
  },
  "INLAW-029": {
    "store": "in-laws-extended-family"
  },
  "INLAW-015": {
    "store": "in-laws-extended-family"
  },
  "INLAW-016": {
    "store": "in-laws-extended-family"
  },
  "INLAW-011": {
    "store": "in-laws-extended-family"
  },
  "INLAW-010": {
    "store": "in-laws-extended-family"
  },
  "INLAW-012": {
    "store": "in-laws-extended-family"
  },
  "INLAW-017": {
    "store": "in-laws-extended-family"
  },
  "INLAW-018": {
    "store": "in-laws-extended-family"
  },
  "INLAW-009": {
    "store": "in-laws-extended-family"
  },
  "INLAW-019": {
    "store": "in-laws-extended-family"
  },
  "INLAW-020": {
    "store": "in-laws-extended-family"
  },
  "INLAW-021": {
    "store": "in-laws-extended-family"
  },
  "INLAW-022": {
    "store": "in-laws-extended-family"
  },
  "NEW-085": {
    "store": "family"
  },
  "NEW-088": {
    "store": "family"
  },
  "NEW-086": {
    "store": "family"
  },
  "NEW-087": {
    "store": "family"
  },
  "NEW-089": {
    "store": "family"
  },
  "NEW-090": {
    "store": "family"
  },
  "NEW-091": {
    "store": "family"
  },
  "NEW-092": {
    "store": "family"
  },
  "NEW-093": {
    "store": "family"
  },
  "NEW-094": {
    "store": "family"
  },
  "FAITH-051": {
    "store": "faith-worship-practice"
  },
  "ROLE-011": {
    "store": "roles-responsibilities"
  },
  "ROLE-020": {
    "store": "roles-responsibilities"
  },
  "ROLE-021": {
    "store": "roles-responsibilities"
  },
  "ROLE-023": {
    "store": "roles-responsibilities"
  },
  "ROLE-024": {
    "store": "roles-responsibilities"
  },
  "ROLE-025": {
    "store": "roles-responsibilities"
  },
  "FAITH-037": {
    "store": "faith-worship-practice"
  },
  "FAITH-038": {
    "store": "faith-worship-practice"
  },
  "ROLE-015": {
    "store": "roles-responsibilities"
  },
  "ROLE-026": {
    "store": "roles-responsibilities"
  },
  "ROLE-027": {
    "store": "roles-responsibilities"
  },
  "ROLE-016": {
    "store": "roles-responsibilities"
  },
  "ROLE-017": {
    "store": "roles-responsibilities"
  },
  "ROLE-018": {
    "store": "roles-responsibilities"
  },
  "ROLE-019": {
    "store": "roles-responsibilities"
  },
  "ROLE-013": {
    "store": "roles-responsibilities"
  },
  "ROLE-014": {
    "store": "roles-responsibilities"
  },
  "CAREER-004": {
    "store": "career-ambition"
  },
  "CAREER-012": {
    "store": "career-ambition"
  },
  "CAREER-013": {
    "store": "career-ambition"
  },
  "NEW-095": {
    "store": "marriage-roles"
  },
  "NEW-096": {
    "store": "marriage-roles"
  },
  "NEW-097": {
    "store": "marriage-roles"
  },
  "NEW-098": {
    "store": "marriage-roles"
  },
  "NEW-099": {
    "store": "marriage-roles"
  },
  "NEW-100": {
    "store": "marriage-roles"
  },
  "NEW-101": {
    "store": "marriage-roles"
  },
  "NEW-102": {
    "store": "marriage-roles"
  },
  "NEW-103": {
    "store": "marriage-roles"
  },
  "NEW-104": {
    "store": "marriage-roles"
  },
  "HOME-013": {
    "store": "in-the-home"
  },
  "HOME-012": {
    "store": "in-the-home"
  },
  "HOME-008": {
    "store": "in-the-home"
  },
  "HOME-006": {
    "store": "in-the-home"
  },
  "CONF-044": {
    "store": "conflict-communication"
  },
  "HOME-009": {
    "store": "in-the-home"
  },
  "HOME-018": {
    "store": "in-the-home"
  },
  "HOME-019": {
    "store": "in-the-home"
  },
  "HOME-020": {
    "store": "in-the-home"
  },
  "HOME-015": {
    "store": "in-the-home"
  },
  "HOME-017": {
    "store": "in-the-home"
  },
  "HOME-016": {
    "store": "in-the-home"
  },
  "HOME-007": {
    "store": "in-the-home"
  },
  "HOME-011": {
    "store": "in-the-home"
  },
  "HOME-010": {
    "store": "in-the-home"
  },
  "HEALTH-009": {
    "store": "health-lifestyle"
  },
  "HEALTH-015": {
    "store": "health-lifestyle"
  },
  "HEALTH-014": {
    "store": "health-lifestyle"
  },
  "HEALTH-017": {
    "store": "health-lifestyle"
  },
  "HEALTH-018": {
    "store": "health-lifestyle"
  },
  "HEALTH-016": {
    "store": "health-lifestyle"
  },
  "HEALTH-011": {
    "store": "health-lifestyle"
  },
  "HEALTH-012": {
    "store": "health-lifestyle"
  },
  "HEALTH-013": {
    "store": "health-lifestyle"
  },
  "HEALTH-019": {
    "store": "health-lifestyle"
  },
  "HEALTH-020": {
    "store": "health-lifestyle"
  },
  "NEW-106": {
    "store": "everyday-life"
  },
  "NEW-107": {
    "store": "everyday-life"
  },
  "NEW-108": {
    "store": "everyday-life"
  },
  "NEW-109": {
    "store": "everyday-life"
  },
  "NEW-110": {
    "store": "everyday-life"
  },
  "NEW-111": {
    "store": "everyday-life"
  },
  "NEW-112": {
    "store": "everyday-life"
  },
  "NEW-113": {
    "store": "everyday-life"
  },
  "FAM-011": {
    "store": "family-children"
  },
  "FAM-012": {
    "store": "family-children"
  },
  "FAM-013": {
    "store": "family-children"
  },
  "FAM-001": {
    "store": "family-children"
  },
  "FAM-014": {
    "store": "family-children"
  },
  "FAM-015": {
    "store": "family-children"
  },
  "FAM-016": {
    "store": "family-children"
  },
  "FAM-017": {
    "store": "family-children"
  },
  "FAM-018": {
    "store": "family-children"
  },
  "FAM-019": {
    "store": "family-children"
  },
  "FAM-020": {
    "store": "family-children"
  },
  "FAM-021": {
    "store": "family-children"
  },
  "FAM-004": {
    "store": "family-children"
  },
  "FAM-022": {
    "store": "family-children"
  },
  "FAM-023": {
    "store": "family-children"
  },
  "FAM-024": {
    "store": "family-children"
  },
  "FAM-025": {
    "store": "family-children"
  },
  "FAM-026": {
    "store": "family-children"
  },
  "NEW-114": {
    "store": "children"
  },
  "NEW-115": {
    "store": "children"
  },
  "NEW-116": {
    "store": "children"
  },
  "NEW-117": {
    "store": "children"
  },
  "NEW-118": {
    "store": "children"
  },
  "NEW-119": {
    "store": "children"
  },
  "PAR-008": {
    "store": "parenting-style"
  },
  "PAR-011": {
    "store": "parenting-style"
  },
  "PAR-012": {
    "store": "parenting-style"
  },
  "PAR-013": {
    "store": "parenting-style"
  },
  "PAR-014": {
    "store": "parenting-style"
  },
  "PAR-015": {
    "store": "parenting-style"
  },
  "PAR-016": {
    "store": "parenting-style"
  },
  "PAR-017": {
    "store": "parenting-style"
  },
  "PAR-018": {
    "store": "parenting-style"
  },
  "PAR-019": {
    "store": "parenting-style"
  },
  "PAR-020": {
    "store": "parenting-style"
  },
  "PAR-021": {
    "store": "parenting-style"
  },
  "PAR-022": {
    "store": "parenting-style"
  },
  "PAR-023": {
    "store": "parenting-style"
  },
  "PAR-024": {
    "store": "parenting-style"
  },
  "PAR-025": {
    "store": "parenting-style"
  },
  "PAR-026": {
    "store": "parenting-style"
  },
  "PAR-027": {
    "store": "parenting-style"
  },
  "PAR-028": {
    "store": "parenting-style"
  },
  "NEW-120": {
    "store": "children"
  },
  "NEW-121": {
    "store": "children"
  },
  "NEW-124": {
    "store": "children"
  },
  "NEW-125": {
    "store": "children"
  },
  "NEW-126": {
    "store": "children"
  },
  "VAL-013": {
    "store": "values-convictions"
  },
  "VAL-014": {
    "store": "values-convictions"
  },
  "VAL-015": {
    "store": "values-convictions"
  },
  "VAL-016": {
    "store": "values-convictions"
  },
  "VAL-018": {
    "store": "values-convictions"
  },
  "VAL-019": {
    "store": "values-convictions"
  },
  "VAL-020": {
    "store": "values-convictions"
  },
  "VAL-021": {
    "store": "values-convictions"
  },
  "VAL-022": {
    "store": "values-convictions"
  },
  "VAL-023": {
    "store": "values-convictions"
  },
  "VAL-024": {
    "store": "values-convictions"
  },
  "VAL-025": {
    "store": "values-convictions"
  },
  "VAL-026": {
    "store": "values-convictions"
  },
  "VAL-027": {
    "store": "values-convictions"
  },
  "VAL-028": {
    "store": "values-convictions"
  },
  "VAL-029": {
    "store": "values-convictions"
  },
  "VAL-030": {
    "store": "values-convictions"
  },
  "VAL-031": {
    "store": "values-convictions"
  },
  "VAL-032": {
    "store": "values-convictions"
  },
  "VAL-033": {
    "store": "values-convictions"
  },
  "VAL-034": {
    "store": "values-convictions"
  },
  "VAL-035": {
    "store": "values-convictions"
  },
  "VAL-036": {
    "store": "values-convictions"
  },
  "VAL-037": {
    "store": "values-convictions"
  },
  "VAL-038": {
    "store": "values-convictions"
  },
  "VAL-039": {
    "store": "values-convictions"
  },
  "VAL-040": {
    "store": "values-convictions"
  },
  "NEW-127": {
    "store": "big-issues"
  },
  "NEW-128": {
    "store": "big-issues"
  },
  "NEW-129": {
    "store": "big-issues"
  },
  "NEW-130": {
    "store": "big-issues"
  },
  "NEW-131": {
    "store": "big-issues"
  },
  "NEW-132": {
    "store": "big-issues"
  },
  "NEW-133": {
    "store": "big-issues"
  },
  "LOYAL-009": {
    "store": "faithfulness-loyalty"
  },
  "LOYAL-016": {
    "store": "faithfulness-loyalty"
  },
  "LOYAL-010": {
    "store": "faithfulness-loyalty"
  },
  "LOYAL-021": {
    "store": "faithfulness-loyalty"
  },
  "LOYAL-022": {
    "store": "faithfulness-loyalty"
  },
  "LOYAL-005": {
    "store": "faithfulness-loyalty"
  },
  "LOYAL-018": {
    "store": "faithfulness-loyalty"
  },
  "LOYAL-019": {
    "store": "faithfulness-loyalty"
  },
  "LOYAL-020": {
    "store": "faithfulness-loyalty"
  },
  "LOYAL-012": {
    "store": "faithfulness-loyalty"
  },
  "LOYAL-013": {
    "store": "faithfulness-loyalty"
  },
  "LOYAL-015": {
    "store": "faithfulness-loyalty"
  },
  "LOYAL-011": {
    "store": "faithfulness-loyalty"
  },
  "LOYAL-023": {
    "store": "faithfulness-loyalty"
  },
  "LOYAL-024": {
    "store": "faithfulness-loyalty"
  },
  "LOYAL-025": {
    "store": "faithfulness-loyalty"
  },
  "LOYAL-026": {
    "store": "faithfulness-loyalty"
  },
  "LOYAL-027": {
    "store": "faithfulness-loyalty"
  },
  "LOYAL-028": {
    "store": "faithfulness-loyalty"
  },
  "LOYAL-029": {
    "store": "faithfulness-loyalty"
  },
  "DEAL-027": {
    "store": "deal-breakers"
  },
  "DEAL-014": {
    "store": "deal-breakers"
  },
  "DEAL-012": {
    "store": "deal-breakers"
  },
  "NEW-134": {
    "store": "love-sex"
  },
  "NEW-135": {
    "store": "love-sex"
  },
  "NEW-136": {
    "store": "love-sex"
  },
  "NEW-137": {
    "store": "love-sex"
  },
  "NEW-138": {
    "store": "love-sex"
  },
  "NEW-139": {
    "store": "love-sex"
  },
  "NEW-140": {
    "store": "love-sex"
  },
  "INT-012": {
    "store": "intimacy-physical"
  },
  "INT-023": {
    "store": "intimacy-physical"
  },
  "INT-024": {
    "store": "intimacy-physical"
  },
  "INT-025": {
    "store": "intimacy-physical"
  },
  "INT-016": {
    "store": "intimacy-physical"
  },
  "INT-019": {
    "store": "intimacy-physical"
  },
  "INT-018": {
    "store": "intimacy-physical"
  },
  "INT-017": {
    "store": "intimacy-physical"
  },
  "INT-026": {
    "store": "intimacy-physical"
  },
  "INT-027": {
    "store": "intimacy-physical"
  },
  "INT-028": {
    "store": "intimacy-physical"
  },
  "INT-029": {
    "store": "intimacy-physical"
  },
  "INT-030": {
    "store": "intimacy-physical"
  },
  "INT-031": {
    "store": "intimacy-physical"
  },
  "INT-032": {
    "store": "intimacy-physical"
  },
  "INT-033": {
    "store": "intimacy-physical"
  },
  "INT-013": {
    "store": "intimacy-physical"
  },
  "INT-014": {
    "store": "intimacy-physical"
  },
  "INT-008": {
    "store": "intimacy-physical"
  },
  "INT-036": {
    "store": "intimacy-physical"
  },
  "INT-037": {
    "store": "intimacy-physical"
  },
  "INT-038": {
    "store": "intimacy-physical"
  },
  "INT-034": {
    "store": "intimacy-physical"
  },
  "INT-035": {
    "store": "intimacy-physical"
  },
  "INT-001": {
    "store": "intimacy-physical"
  },
  "INT-039": {
    "store": "intimacy-physical"
  },
  "INT-040": {
    "store": "intimacy-physical"
  },
  "INT-041": {
    "store": "intimacy-physical"
  },
  "INT-042": {
    "store": "intimacy-physical"
  },
  "INT-020": {
    "store": "intimacy-physical"
  },
  "INT-021": {
    "store": "intimacy-physical"
  },
  "NEW-141": {
    "store": "love-sex"
  },
  "NEW-142": {
    "store": "love-sex"
  },
  "NEW-143": {
    "store": "love-sex"
  },
  "NEW-144": {
    "store": "love-sex"
  },
  "NEW-145": {
    "store": "love-sex"
  },
  "NEW-146": {
    "store": "love-sex"
  },
  "PAST-018": {
    "store": "past-baggage"
  },
  "PAST-026": {
    "store": "past-baggage"
  },
  "PAST-020": {
    "store": "past-baggage"
  },
  "PAST-021": {
    "store": "past-baggage"
  },
  "PAST-022": {
    "store": "past-baggage"
  },
  "PAST-023": {
    "store": "past-baggage"
  },
  "PAST-024": {
    "store": "past-baggage"
  },
  "PAST-025": {
    "store": "past-baggage"
  },
  "PAST-009": {
    "store": "past-baggage"
  },
  "PAST-028": {
    "store": "past-baggage"
  },
  "PAST-029": {
    "store": "past-baggage"
  },
  "PAST-030": {
    "store": "past-baggage"
  },
  "PAST-031": {
    "store": "past-baggage"
  },
  "PAST-001": {
    "store": "past-baggage"
  },
  "HEALTH-005": {
    "store": "health-lifestyle"
  },
  "HEALTH-006": {
    "store": "health-lifestyle"
  },
  "PAST-033": {
    "store": "past-baggage"
  },
  "PAST-034": {
    "store": "past-baggage"
  },
  "PAST-035": {
    "store": "past-baggage"
  },
  "NEW-147": {
    "store": "family"
  },
  "NEW-148": {
    "store": "family"
  },
  "NEW-149": {
    "store": "family"
  },
  "NEW-150": {
    "store": "love-sex"
  },
  "NEW-151": {
    "store": "feelings-stress"
  },
  "US-034": {
    "store": "us-compatibility"
  },
  "US-062": {
    "store": "us-compatibility"
  },
  "US-063": {
    "store": "us-compatibility"
  },
  "US-061": {
    "store": "us-compatibility"
  },
  "US-029": {
    "store": "us-compatibility"
  },
  "US-067": {
    "store": "us-compatibility"
  },
  "US-071": {
    "store": "us-compatibility"
  },
  "US-049": {
    "store": "us-compatibility"
  },
  "US-060": {
    "store": "us-compatibility"
  },
  "US-064": {
    "store": "us-compatibility"
  },
  "US-065": {
    "store": "us-compatibility"
  },
  "US-066": {
    "store": "us-compatibility"
  },
  "US-069": {
    "store": "us-compatibility"
  },
  "US-072": {
    "store": "us-compatibility"
  },
  "US-073": {
    "store": "us-compatibility"
  },
  "US-048": {
    "store": "us-compatibility"
  },
  "DEAL-023": {
    "store": "deal-breakers"
  },
  "DEAL-022": {
    "store": "deal-breakers"
  },
  "DEAL-003": {
    "store": "deal-breakers"
  },
  "DEAL-004": {
    "store": "deal-breakers"
  },
  "DEAL-007": {
    "store": "deal-breakers"
  },
  "DEAL-006": {
    "store": "deal-breakers"
  },
  "DEAL-008": {
    "store": "deal-breakers"
  },
  "DEAL-021": {
    "store": "deal-breakers"
  },
  "NEW-152": {
    "store": "hopes"
  },
  "NEW-153": {
    "store": "us"
  },
  "NEW-154": {
    "store": "hopes"
  },
  "NEW-155": {
    "store": "hopes"
  },
  "NEW-156": {
    "store": "us"
  },
  "NEW-157": {
    "store": "love-sex"
  },
  "NEW-158": {
    "store": "love-sex"
  },
  "NEW-159": {
    "store": "love-sex"
  },
  "US-076": {
    "store": "us-compatibility"
  },
  "US-077": {
    "store": "us-compatibility"
  },
  "US-068": {
    "store": "us-compatibility"
  },
  "US-080": {
    "store": "us-compatibility"
  },
  "CONF-057": {
    "store": "conflict-communication"
  },
  "US-089": {
    "store": "us-compatibility"
  },
  "US-090": {
    "store": "us-compatibility"
  },
  "US-091": {
    "store": "us-compatibility"
  },
  "US-094": {
    "store": "us-compatibility"
  },
  "US-096": {
    "store": "us-compatibility"
  },
  "US-097": {
    "store": "us-compatibility"
  },
  "US-118": {
    "store": "us-compatibility"
  },
  "US-004": {
    "store": "us-compatibility"
  },
  "US-116": {
    "store": "us-compatibility"
  },
  "US-119": {
    "store": "us-compatibility"
  },
  "US-114": {
    "store": "us-compatibility"
  },
  "US-115": {
    "store": "us-compatibility"
  },
  "US-120": {
    "store": "us-compatibility"
  },
  "NEW-160": {
    "store": "marriage-roles"
  },
  "NEW-161": {
    "store": "getting-married"
  },
  "NEW-162": {
    "store": "getting-married"
  },
  "NEW-163": {
    "store": "marriage-roles"
  },
  "NEW-164": {
    "store": "work-money"
  },
  "NEW-165": {
    "store": "work-money"
  },
  "CONF-038": {
    "store": "conflict-communication"
  },
  "CONF-039": {
    "store": "conflict-communication"
  },
  "CONF-040": {
    "store": "conflict-communication"
  },
  "CONF-043": {
    "store": "conflict-communication"
  },
  "CONF-041": {
    "store": "conflict-communication"
  },
  "CONF-042": {
    "store": "conflict-communication"
  },
  "CONF-037": {
    "store": "conflict-communication"
  },
  "US-008": {
    "store": "us-compatibility"
  },
  "US-050": {
    "store": "us-compatibility"
  },
  "US-016": {
    "store": "us-compatibility"
  },
  "US-035": {
    "store": "us-compatibility"
  },
  "US-058": {
    "store": "us-compatibility"
  },
  "US-002": {
    "store": "us-compatibility"
  },
  "US-038": {
    "store": "us-compatibility"
  },
  "US-040": {
    "store": "us-compatibility"
  },
  "US-011": {
    "store": "us-compatibility"
  },
  "US-121": {
    "store": "us-compatibility"
  },
  "US-030": {
    "store": "us-compatibility"
  },
  "US-081": {
    "store": "us-compatibility"
  },
  "US-082": {
    "store": "us-compatibility"
  },
  "US-083": {
    "store": "us-compatibility"
  },
  "US-084": {
    "store": "us-compatibility"
  },
  "US-092": {
    "store": "us-compatibility"
  },
  "US-074": {
    "store": "us-compatibility"
  },
  "US-010": {
    "store": "us-compatibility"
  },
  "US-085": {
    "store": "us-compatibility"
  },
  "US-086": {
    "store": "us-compatibility"
  },
  "US-102": {
    "store": "us-compatibility"
  },
  "US-095": {
    "store": "us-compatibility"
  },
  "US-104": {
    "store": "us-compatibility"
  },
  "US-105": {
    "store": "us-compatibility"
  },
  "US-106": {
    "store": "us-compatibility"
  },
  "US-107": {
    "store": "us-compatibility"
  },
  "US-108": {
    "store": "us-compatibility"
  },
  "US-109": {
    "store": "us-compatibility"
  },
  "US-112": {
    "store": "us-compatibility"
  },
  "US-113": {
    "store": "us-compatibility"
  },
  "NEW-166": {
    "store": "us"
  },
  "NEW-167": {
    "store": "us"
  },
  "NEW-168": {
    "store": "us"
  },
  "NEW-169": {
    "store": "us"
  },
  "NEW-170": {
    "store": "love-sex"
  },
  "NEW-171": {
    "store": "love-sex"
  },
  "NEW-172": {
    "store": "love-sex"
  },
  "NEW-173": {
    "store": "marriage-roles"
  },
  "NEW-174": {
    "store": "us"
  },
  "NEW-175": {
    "store": "marriage-roles"
  },
  "NEW-176": {
    "store": "us"
  },
  "NEW-177": {
    "store": "us"
  },
  "NEW-178": {
    "store": "marriage-roles"
  },
  "NEW-179": {
    "store": "us"
  },
  "NEW-180": {
    "store": "us"
  },
  "NEW-181": {
    "store": "us"
  },
  "NEW-182": {
    "store": "marriage-roles"
  },
  "NEW-183": {
    "store": "marriage-roles"
  },
  "NEW-184": {
    "store": "love-sex"
  },
  "NEW-185": {
    "store": "love-sex"
  },
  "DREAM-006": {
    "store": "dreams-future"
  },
  "DREAM-013": {
    "store": "dreams-future"
  },
  "DREAM-014": {
    "store": "dreams-future"
  },
  "DREAM-015": {
    "store": "dreams-future"
  },
  "DREAM-017": {
    "store": "dreams-future"
  },
  "DREAM-001": {
    "store": "dreams-future"
  },
  "DREAM-003": {
    "store": "dreams-future"
  },
  "DREAM-004": {
    "store": "dreams-future"
  },
  "DREAM-011": {
    "store": "dreams-future"
  },
  "DREAM-021": {
    "store": "dreams-future"
  },
  "DREAM-008": {
    "store": "dreams-future"
  },
  "DREAM-016": {
    "store": "dreams-future"
  },
  "DREAM-010": {
    "store": "dreams-future"
  },
  "DREAM-020": {
    "store": "dreams-future"
  },
  "CAREER-001": {
    "store": "career-ambition"
  },
  "CAREER-011": {
    "store": "career-ambition"
  },
  "CAREER-006": {
    "store": "career-ambition"
  },
  "CAREER-008": {
    "store": "career-ambition"
  },
  "CAREER-003": {
    "store": "career-ambition"
  },
  "CAREER-010": {
    "store": "career-ambition"
  },
  "CAREER-005": {
    "store": "career-ambition"
  },
  "CAREER-007": {
    "store": "career-ambition"
  },
  "CAREER-009": {
    "store": "career-ambition"
  },
  "DEAL-010": {
    "store": "deal-breakers"
  },
  "DEAL-017": {
    "store": "deal-breakers"
  },
  "DEAL-019": {
    "store": "deal-breakers"
  },
  "NEW-186": {
    "store": "hopes"
  },
  "NEW-187": {
    "store": "us"
  },
  "NEW-191": {
    "store": "us"
  },
  "NEW-189": {
    "store": "big-issues"
  },
  "NEW-190": {
    "store": "work-money"
  },
  "FUN-024": {
    "store": "fun-icebreakers"
  },
  "FUN-025": {
    "store": "fun-icebreakers"
  },
  "FUN-026": {
    "store": "fun-icebreakers"
  },
  "FUN-027": {
    "store": "fun-icebreakers"
  },
  "FUN-029": {
    "store": "fun-icebreakers"
  },
  "FUN-030": {
    "store": "fun-icebreakers"
  },
  "FUN-008": {
    "store": "fun-icebreakers"
  },
  "FUN-009": {
    "store": "fun-icebreakers"
  },
  "FUN-010": {
    "store": "fun-icebreakers"
  },
  "FUN-011": {
    "store": "fun-icebreakers"
  },
  "FUN-012": {
    "store": "fun-icebreakers"
  },
  "FUN-013": {
    "store": "fun-icebreakers"
  },
  "FUN-014": {
    "store": "fun-icebreakers"
  },
  "FUN-015": {
    "store": "fun-icebreakers"
  },
  "FUN-032": {
    "store": "fun-icebreakers"
  },
  "FUN-033": {
    "store": "fun-icebreakers"
  },
  "FUN-034": {
    "store": "fun-icebreakers"
  },
  "FUN-036": {
    "store": "fun-icebreakers"
  },
  "FUN-037": {
    "store": "fun-icebreakers"
  },
  "FUN-038": {
    "store": "fun-icebreakers"
  },
  "FUN-016": {
    "store": "fun-icebreakers"
  },
  "FUN-020": {
    "store": "fun-icebreakers"
  },
  "FUN-023": {
    "store": "fun-icebreakers"
  },
  "FUN-019": {
    "store": "fun-icebreakers"
  },
  "FUN-021": {
    "store": "fun-icebreakers"
  },
  "FUN-039": {
    "store": "fun-icebreakers"
  },
  "FUN-028": {
    "store": "fun-icebreakers"
  },
  "FUN-007": {
    "store": "fun-icebreakers"
  },
  "FUN-018": {
    "store": "fun-icebreakers"
  },
  "NEW-192": {
    "store": "fun"
  },
  "NEW-193": {
    "store": "fun"
  },
  "NEW-194": {
    "store": "fun"
  },
  "NEW-195": {
    "store": "fun"
  },
  "NEW-196": {
    "store": "fun"
  },
  "SELF-013": {
    "store": "character-self-awareness"
  },
  "SELF-001": {
    "store": "character-self-awareness"
  },
  "SELF-004": {
    "store": "character-self-awareness"
  },
  "SELF-028": {
    "store": "character-self-awareness"
  },
  "SELF-030": {
    "store": "character-self-awareness"
  },
  "SELF-031": {
    "store": "character-self-awareness"
  },
  "SELF-032": {
    "store": "character-self-awareness"
  },
  "SELF-011": {
    "store": "character-self-awareness"
  },
  "SELF-033": {
    "store": "character-self-awareness"
  },
  "SELF-023": {
    "store": "character-self-awareness"
  },
  "SELF-024": {
    "store": "character-self-awareness"
  },
  "SELF-029": {
    "store": "character-self-awareness"
  },
  "SELF-016": {
    "store": "character-self-awareness"
  },
  "SELF-020": {
    "store": "character-self-awareness"
  },
  "SELF-015": {
    "store": "character-self-awareness"
  },
  "SELF-036": {
    "store": "character-self-awareness"
  },
  "SELF-022": {
    "store": "character-self-awareness"
  },
  "SELF-018": {
    "store": "character-self-awareness"
  },
  "SELF-037": {
    "store": "character-self-awareness"
  },
  "SELF-021": {
    "store": "character-self-awareness"
  },
  "SELF-038": {
    "store": "character-self-awareness"
  },
  "SELF-025": {
    "store": "character-self-awareness"
  },
  "SELF-026": {
    "store": "character-self-awareness"
  },
  "SELF-039": {
    "store": "character-self-awareness"
  },
  "SELF-040": {
    "store": "character-self-awareness"
  },
  "SELF-041": {
    "store": "character-self-awareness"
  },
  "SELF-042": {
    "store": "character-self-awareness"
  },
  "SELF-006": {
    "store": "character-self-awareness"
  },
  "SELF-007": {
    "store": "character-self-awareness"
  },
  "SELF-043": {
    "store": "character-self-awareness"
  },
  "CONF-046": {
    "store": "conflict-communication"
  },
  "CONF-036": {
    "store": "conflict-communication"
  },
  "HEALTH-021": {
    "store": "health-lifestyle"
  },
  "HEALTH-022": {
    "store": "health-lifestyle"
  },
  "NEW-197": {
    "store": "character"
  },
  "NEW-198": {
    "store": "character"
  },
  "NEW-199": {
    "store": "character"
  },
  "NEW-200": {
    "store": "character"
  },
  "NEW-201": {
    "store": "character"
  },
  "NOW-025": {
    "store": "where-we-are-now",
    "checkIn": true
  },
  "NOW-026": {
    "store": "where-we-are-now",
    "checkIn": true
  },
  "NOW-027": {
    "store": "where-we-are-now",
    "checkIn": true
  },
  "NOW-022": {
    "store": "where-we-are-now",
    "checkIn": true
  },
  "NOW-002": {
    "store": "where-we-are-now",
    "checkIn": true
  },
  "NOW-001": {
    "store": "where-we-are-now",
    "checkIn": true
  },
  "NOW-003": {
    "store": "where-we-are-now",
    "checkIn": true
  },
  "NOW-005": {
    "store": "where-we-are-now",
    "checkIn": true
  },
  "NOW-029": {
    "store": "where-we-are-now",
    "checkIn": true
  },
  "NOW-009": {
    "store": "where-we-are-now",
    "checkIn": true
  },
  "NOW-013": {
    "store": "where-we-are-now",
    "checkIn": true
  },
  "NOW-021": {
    "store": "where-we-are-now",
    "checkIn": true
  },
  "NOW-030": {
    "store": "where-we-are-now",
    "checkIn": true
  },
  "NOW-032": {
    "store": "where-we-are-now",
    "checkIn": true
  },
  "NOW-033": {
    "store": "where-we-are-now",
    "checkIn": true
  },
  "NOW-034": {
    "store": "where-we-are-now",
    "checkIn": true
  },
  "NOW-010": {
    "store": "where-we-are-now",
    "checkIn": true
  },
  "NOW-006": {
    "store": "where-we-are-now",
    "checkIn": true
  },
  "NOW-007": {
    "store": "where-we-are-now",
    "checkIn": true
  },
  "NOW-015": {
    "store": "where-we-are-now",
    "checkIn": true
  },
  "NOW-017": {
    "store": "where-we-are-now",
    "checkIn": true
  },
  "NOW-023": {
    "store": "where-we-are-now",
    "checkIn": true
  },
  "NOW-020": {
    "store": "where-we-are-now",
    "checkIn": true
  },
  "NOW-024": {
    "store": "where-we-are-now",
    "checkIn": true
  },
  "NOW-012": {
    "store": "where-we-are-now",
    "checkIn": true
  },
  "NOW-011": {
    "store": "where-we-are-now",
    "checkIn": true
  },
  "NOW-028": {
    "store": "where-we-are-now",
    "checkIn": true
  },
  "NEW-202": {
    "store": "right-now",
    "checkIn": true
  }
};

/** Each topic's parts, in order, as question ids (what one publish releases). */
export const LEVELS: Record<string, string[][]> = {
  "fun": [
    [
      "NEW-196",
      "NEW-195",
      "NEW-194",
      "FUN-029",
      "FUN-030"
    ],
    [
      "FUN-024",
      "FUN-025",
      "FUN-026",
      "FUN-027",
      "FUN-028",
      "NEW-192"
    ],
    [
      "FUN-016",
      "FUN-020",
      "FUN-039",
      "FUN-023",
      "FUN-007",
      "FUN-018",
      "FUN-019",
      "FUN-021"
    ],
    [
      "FUN-033",
      "FUN-034",
      "FUN-032",
      "FUN-036",
      "FUN-037",
      "NEW-193",
      "FUN-038"
    ],
    [
      "FUN-008",
      "FUN-010",
      "FUN-011",
      "FUN-012",
      "FUN-009",
      "FUN-014",
      "FUN-013",
      "FUN-015"
    ]
  ],
  "everyday-life": [
    [
      "NEW-106",
      "HOME-006",
      "NEW-111",
      "HOME-012",
      "NEW-108",
      "HOME-013",
      "NEW-107",
      "HOME-008"
    ],
    [
      "HEALTH-009",
      "NEW-112",
      "HOME-010",
      "HEALTH-015",
      "HEALTH-014",
      "HOME-011",
      "HEALTH-017",
      "HEALTH-018"
    ],
    [
      "HEALTH-013",
      "HEALTH-012",
      "HEALTH-011",
      "HEALTH-019",
      "HEALTH-020"
    ],
    [
      "HOME-015",
      "HOME-016",
      "HOME-007",
      "HOME-017",
      "HOME-009",
      "HOME-018"
    ],
    [
      "CONF-044",
      "HOME-019",
      "HOME-020",
      "HEALTH-016",
      "NEW-113",
      "NEW-109",
      "NEW-110"
    ]
  ],
  "character": [
    [
      "SELF-030",
      "SELF-031",
      "NEW-198",
      "NEW-197",
      "SELF-041",
      "SELF-042"
    ],
    [
      "SELF-011",
      "SELF-033",
      "SELF-023",
      "SELF-024",
      "SELF-029",
      "SELF-016"
    ],
    [
      "SELF-020",
      "SELF-036",
      "SELF-022",
      "SELF-018",
      "SELF-032",
      "NEW-199",
      "SELF-015"
    ],
    [
      "NEW-200",
      "SELF-037",
      "SELF-021",
      "SELF-038",
      "SELF-025",
      "NEW-201",
      "SELF-026",
      "SELF-039"
    ]
  ],
  "faith": [
    [
      "NEW-057",
      "NEW-059",
      "FAITH-007",
      "NEW-045",
      "NEW-046",
      "NEW-050",
      "NEW-051",
      "FAITH-010"
    ],
    [
      "NEW-053",
      "FAITH-004",
      "NEW-047",
      "FAITH-001",
      "FAITH-021",
      "FAITH-017",
      "FAITH-016",
      "NEW-054"
    ],
    [
      "FAITH-036",
      "FAITH-031",
      "FAITH-003",
      "NEW-048",
      "NEW-049"
    ],
    [
      "FAITH-020",
      "FAITH-015",
      "FAITH-028",
      "FAITH-042",
      "FAITH-041",
      "FAITH-043",
      "FAITH-033",
      "FAITH-040"
    ],
    [
      "FAITH-022",
      "FAITH-049",
      "FAITH-048",
      "FAITH-050",
      "FAITH-024",
      "FAITH-018",
      "FAITH-047"
    ],
    [
      "FAITH-012",
      "FAITH-046",
      "NEW-052",
      "FAITH-045",
      "NEW-055",
      "FAITH-025",
      "FAITH-030"
    ]
  ],
  "beliefs": [
    [
      "THEO-011",
      "THEO-012",
      "NEW-060",
      "NEW-064",
      "NEW-063",
      "NEW-065",
      "THEO-014"
    ],
    [
      "NEW-062",
      "NEW-081",
      "NEW-083",
      "THEO-013",
      "NEW-076"
    ],
    [
      "NEW-072",
      "NEW-071",
      "NEW-079",
      "NEW-069",
      "NEW-070",
      "THEO-016",
      "THEO-017"
    ],
    [
      "NEW-061",
      "THEO-019",
      "THEO-020",
      "THEO-021",
      "THEO-022",
      "THEO-023"
    ],
    [
      "NEW-073",
      "NEW-075",
      "NEW-074",
      "NEW-078",
      "THEO-029"
    ],
    [
      "THEO-026",
      "THEO-028",
      "NEW-084",
      "NEW-066",
      "NEW-068",
      "THEO-027"
    ],
    [
      "NEW-082",
      "NEW-080",
      "NEW-077",
      "THEO-024",
      "THEO-025",
      "THEO-030",
      "THEO-031"
    ]
  ],
  "family": [
    [
      "INLAW-014",
      "NEW-092",
      "NEW-088",
      "NEW-094",
      "NEW-093",
      "NEW-089"
    ],
    [
      "INLAW-013",
      "INLAW-010",
      "NEW-086",
      "INLAW-015",
      "NEW-087",
      "INLAW-016",
      "INLAW-011"
    ],
    [
      "NEW-090",
      "INLAW-017",
      "INLAW-018",
      "INLAW-019",
      "NEW-091"
    ],
    [
      "NEW-148",
      "NEW-149",
      "NEW-056",
      "PAST-013",
      "NEW-147"
    ],
    [
      "INLAW-012",
      "NEW-085",
      "INLAW-025",
      "INLAW-009",
      "INLAW-020",
      "INLAW-021",
      "INLAW-022"
    ],
    [
      "INLAW-023",
      "INLAW-024",
      "INLAW-027",
      "INLAW-028",
      "INLAW-029",
      "DEAL-026",
      "US-088"
    ],
    [
      "INLAW-006",
      "PAST-014",
      "PAST-015",
      "PAST-018",
      "PAST-027",
      "PAST-026"
    ]
  ],
  "work-money": [
    [
      "CAREER-011",
      "CAREER-001",
      "CAREER-006",
      "NEW-190",
      "CAREER-010"
    ],
    [
      "CAREER-005",
      "CAREER-007",
      "CAREER-003",
      "CAREER-008",
      "CAREER-009"
    ],
    [
      "FIN-018",
      "NEW-018",
      "NEW-022",
      "NEW-021",
      "FIN-025",
      "FIN-011"
    ],
    [
      "NEW-016",
      "NEW-023",
      "FIN-028",
      "FIN-026",
      "NEW-010",
      "FIN-027",
      "FIN-030"
    ],
    [
      "FIN-004",
      "FIN-024",
      "FIN-021",
      "NEW-009",
      "FIN-019",
      "NEW-008",
      "NEW-006",
      "NEW-007"
    ],
    [
      "NEW-019",
      "FIN-037",
      "NEW-011",
      "FIN-036",
      "NEW-013",
      "FIN-038"
    ],
    [
      "NEW-017",
      "NEW-020",
      "NEW-001",
      "NEW-165",
      "NEW-164",
      "NEW-004",
      "NEW-005",
      "FIN-039"
    ],
    [
      "NEW-002",
      "FIN-035",
      "NEW-003",
      "FIN-034",
      "NEW-012",
      "FIN-033",
      "NEW-014",
      "DEAL-013"
    ]
  ],
  "marriage-roles": [
    [
      "US-074",
      "NEW-173",
      "FAITH-051",
      "NEW-178",
      "NEW-175",
      "US-085",
      "US-086",
      "NEW-182"
    ],
    [
      "NEW-103",
      "NEW-102",
      "NEW-163",
      "US-094",
      "US-096",
      "US-097",
      "NEW-183",
      "NEW-160"
    ],
    [
      "ROLE-011",
      "NEW-099",
      "ROLE-013",
      "NEW-096",
      "ROLE-014",
      "ROLE-026",
      "ROLE-027"
    ],
    [
      "ROLE-017",
      "ROLE-018",
      "ROLE-016",
      "NEW-104",
      "ROLE-019",
      "CAREER-012",
      "CAREER-013"
    ],
    [
      "NEW-095",
      "ROLE-021",
      "NEW-097",
      "ROLE-020",
      "ROLE-023",
      "ROLE-024"
    ],
    [
      "CAREER-004",
      "FAITH-037",
      "FAITH-038",
      "ROLE-015",
      "ROLE-025",
      "NEW-098",
      "NEW-100",
      "NEW-101"
    ],
    [
      "CONF-057",
      "US-112",
      "US-109",
      "US-108",
      "US-107",
      "US-113"
    ]
  ],
  "children": [
    [
      "FAM-011",
      "FAM-012",
      "FAM-013",
      "NEW-118",
      "FAM-001",
      "NEW-114",
      "FAM-014",
      "FAM-015"
    ],
    [
      "NEW-120",
      "FAM-023",
      "FAM-024",
      "FAM-025",
      "FAM-026"
    ],
    [
      "PAR-008",
      "NEW-115",
      "PAR-011",
      "PAR-012",
      "PAR-013",
      "PAR-014",
      "PAR-015",
      "PAR-016"
    ],
    [
      "NEW-124",
      "PAR-022",
      "NEW-126",
      "PAR-017",
      "PAR-021",
      "PAR-018",
      "PAR-019",
      "PAR-020"
    ],
    [
      "NEW-121",
      "FAM-004",
      "NEW-116",
      "NEW-117",
      "FAM-022"
    ],
    [
      "FAM-016",
      "FAM-020",
      "FAM-021",
      "FAM-017",
      "FAM-018",
      "FAM-019"
    ],
    [
      "NEW-125",
      "PAR-023",
      "PAR-024",
      "PAR-026",
      "PAR-025",
      "PAR-027",
      "PAR-028"
    ],
    [
      "NEW-119"
    ]
  ],
  "feelings-stress": [
    [
      "SELF-013",
      "CONF-045",
      "SELF-004",
      "SELF-001",
      "SELF-028",
      "CONF-030",
      "CONF-032"
    ],
    [
      "HEALTH-021",
      "HEALTH-022",
      "CONF-046",
      "SELF-006",
      "SELF-040",
      "SELF-043",
      "SELF-007"
    ],
    [
      "NEW-040",
      "CONF-021",
      "CONF-047",
      "NEW-038",
      "CONF-048",
      "CONF-049"
    ],
    [
      "CONF-012",
      "CONF-002",
      "NEW-044",
      "CONF-034",
      "NEW-035",
      "NEW-030",
      "CONF-058",
      "CONF-059"
    ],
    [
      "CONF-016",
      "NEW-041",
      "CONF-050",
      "NEW-024",
      "CONF-052",
      "CONF-053",
      "NEW-042",
      "NEW-043"
    ],
    [
      "NEW-027",
      "NEW-025",
      "NEW-026",
      "NEW-028",
      "NEW-029",
      "CONF-054",
      "NEW-036"
    ],
    [
      "CONF-056",
      "NOW-019",
      "NEW-032",
      "NEW-037",
      "NEW-039",
      "SELF-012",
      "NEW-031"
    ],
    [
      "CONF-036",
      "CONF-060",
      "NEW-033",
      "CONF-061",
      "NEW-034",
      "US-110"
    ],
    [
      "PAST-031",
      "NEW-151",
      "PAST-028",
      "PAST-029",
      "PAST-009",
      "PAST-030"
    ],
    [
      "PAST-001",
      "HEALTH-005",
      "HEALTH-006",
      "PAST-033",
      "PAST-034",
      "PAST-035"
    ]
  ],
  "us": [
    [
      "NEW-166",
      "CONF-042",
      "CONF-041",
      "US-102",
      "NEW-180",
      "NEW-167",
      "NEW-168"
    ],
    [
      "US-081",
      "US-084",
      "US-083",
      "CONF-037",
      "NEW-174",
      "US-091",
      "US-095"
    ],
    [
      "DREAM-006",
      "DREAM-014",
      "DREAM-015",
      "DREAM-020",
      "DREAM-010",
      "DREAM-011",
      "DREAM-021",
      "NEW-191"
    ],
    [
      "US-010",
      "NEW-176",
      "NEW-169",
      "NEW-181",
      "NEW-187",
      "NEW-177",
      "US-105"
    ],
    [
      "US-034",
      "US-071",
      "US-062",
      "US-061",
      "US-067",
      "NEW-153",
      "US-063",
      "NEW-156"
    ],
    [
      "US-029",
      "US-040",
      "US-002",
      "US-049",
      "US-121",
      "US-011"
    ],
    [
      "US-104",
      "NEW-179",
      "US-106",
      "US-060",
      "DEAL-019",
      "DEAL-017",
      "DEAL-010"
    ]
  ],
  "hopes": [
    [
      "DEAL-022",
      "DEAL-023",
      "US-048",
      "NEW-154",
      "NEW-152",
      "NEW-186"
    ],
    [
      "DREAM-013",
      "DREAM-016",
      "DREAM-008",
      "DREAM-003",
      "DREAM-017",
      "DREAM-001",
      "DREAM-004"
    ],
    [
      "DEAL-003",
      "NEW-155",
      "DEAL-008",
      "DEAL-006",
      "DEAL-007",
      "DEAL-004",
      "DEAL-021"
    ]
  ],
  "big-issues": [
    [
      "NEW-132",
      "NEW-131",
      "VAL-032",
      "VAL-018",
      "NEW-133",
      "VAL-019"
    ],
    [
      "VAL-014",
      "VAL-013",
      "NEW-127",
      "VAL-015",
      "VAL-016",
      "NEW-128",
      "NEW-129",
      "NEW-130"
    ],
    [
      "VAL-024",
      "VAL-025",
      "NEW-189",
      "VAL-022",
      "VAL-023",
      "VAL-020",
      "VAL-021"
    ],
    [
      "VAL-039",
      "VAL-040",
      "VAL-026",
      "VAL-027",
      "VAL-028",
      "VAL-029",
      "VAL-030",
      "VAL-031"
    ],
    [
      "VAL-033",
      "VAL-034",
      "VAL-035",
      "VAL-036",
      "VAL-037",
      "VAL-038"
    ]
  ],
  "love-sex": [
    [
      "CONF-038",
      "CONF-039",
      "CONF-040",
      "CONF-043",
      "US-035",
      "US-038"
    ],
    [
      "US-008",
      "US-050",
      "NEW-172",
      "NEW-171",
      "NEW-170",
      "US-058",
      "US-016"
    ],
    [
      "US-030",
      "LOYAL-021",
      "LOYAL-022",
      "US-082",
      "NEW-184",
      "US-092"
    ],
    [
      "US-064",
      "NEW-157",
      "US-065",
      "NEW-159",
      "US-073",
      "US-069",
      "US-072",
      "US-066"
    ],
    [
      "INT-012",
      "INT-023",
      "NEW-144",
      "INT-024",
      "INT-025",
      "INT-019",
      "INT-017",
      "INT-018"
    ],
    [
      "LOYAL-009",
      "NEW-185",
      "LOYAL-018",
      "LOYAL-005",
      "LOYAL-016",
      "LOYAL-019",
      "LOYAL-020"
    ],
    [
      "LOYAL-010",
      "NEW-139",
      "NEW-140",
      "LOYAL-012",
      "LOYAL-013",
      "LOYAL-015"
    ],
    [
      "PAST-024",
      "NEW-150",
      "PAST-020",
      "PAST-021",
      "PAST-022",
      "PAST-023",
      "PAST-025"
    ],
    [
      "NEW-136",
      "LOYAL-011",
      "LOYAL-024",
      "LOYAL-023",
      "NEW-134"
    ],
    [
      "NEW-138",
      "NEW-137",
      "NEW-135",
      "DEAL-012",
      "DEAL-014",
      "DEAL-027"
    ],
    [
      "INT-016",
      "INT-001",
      "INT-026",
      "INT-027",
      "NEW-141",
      "NEW-145",
      "NEW-142"
    ],
    [
      "NEW-158",
      "INT-029",
      "INT-030",
      "INT-032",
      "INT-031",
      "INT-033",
      "INT-028"
    ],
    [
      "INT-014",
      "INT-013",
      "INT-008",
      "INT-037",
      "INT-036",
      "INT-038"
    ],
    [
      "INT-034",
      "NEW-143",
      "INT-040",
      "INT-039",
      "INT-020",
      "INT-035",
      "INT-021",
      "INT-041",
      "INT-042"
    ],
    [
      "LOYAL-025",
      "LOYAL-026",
      "NEW-146",
      "LOYAL-028",
      "LOYAL-027",
      "LOYAL-029"
    ]
  ],
  "getting-married": [
    [
      "US-068",
      "US-080",
      "US-076",
      "US-077",
      "US-004"
    ],
    [
      "US-089",
      "US-090",
      "US-118",
      "US-116",
      "US-119"
    ],
    [
      "NEW-162",
      "NEW-161",
      "US-114",
      "US-115",
      "US-120"
    ]
  ],
  "right-now": [
    [
      "NOW-025",
      "NOW-026",
      "NOW-027",
      "NOW-022",
      "NOW-002",
      "NOW-001"
    ],
    [
      "NOW-021",
      "NOW-012",
      "NOW-009",
      "NOW-003",
      "NOW-005",
      "NOW-028",
      "NOW-029",
      "NOW-013"
    ],
    [
      "NOW-030",
      "NEW-202",
      "NOW-033",
      "NOW-032",
      "NOW-034",
      "NOW-010",
      "NOW-011"
    ],
    [
      "NOW-006",
      "NOW-007",
      "NOW-015",
      "NOW-017",
      "NOW-023",
      "NOW-020",
      "NOW-024"
    ]
  ]
};
