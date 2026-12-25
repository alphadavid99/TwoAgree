// AUTO-GENERATED — DO NOT EDIT BY HAND.
// Source of truth: data/questions.json + data/decks.json.
// Regenerate with: npm run build:questions   (see CLAUDE.md §9)

// Compact question metadata for the Cloud Functions.
export interface BankEntry {
  /** The deck slug its answers are kept under (sessions/{code}/decks/{store}). */
  store: string;
  /** Describes today, so its part can be opened again after a few months. */
  checkIn?: boolean;
  /** The stages it's asked at; absent means all of them. */
  stages?: string[];
}

/** Every live question, keyed by id. */
export const BANK: Record<string, BankEntry> = {
  "FIN-018": {
    "store": "finances-money",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "FIN-004": {
    "store": "finances-money",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "FIN-011": {
    "store": "finances-money",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "FIN-025": {
    "store": "finances-money",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "FIN-030": {
    "store": "finances-money",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "FIN-037": {
    "store": "finances-money",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "FIN-019": {
    "store": "finances-money",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "FIN-021": {
    "store": "finances-money",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "FIN-024": {
    "store": "finances-money",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "FIN-026": {
    "store": "finances-money",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "FIN-027": {
    "store": "finances-money",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "FIN-028": {
    "store": "finances-money",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "FIN-033": {
    "store": "finances-money",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "FIN-034": {
    "store": "finances-money",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "FIN-035": {
    "store": "finances-money",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "FIN-036": {
    "store": "finances-money",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "FIN-038": {
    "store": "finances-money",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "FIN-039": {
    "store": "finances-money",
    "stages": [
      "friends",
      "relationship",
      "engaged"
    ]
  },
  "DEAL-013": {
    "store": "deal-breakers",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-001": {
    "store": "work-money",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-002": {
    "store": "work-money",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-003": {
    "store": "work-money",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-004": {
    "store": "work-money",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-006": {
    "store": "work-money",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-010": {
    "store": "work-money",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-011": {
    "store": "work-money",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-012": {
    "store": "work-money",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-008": {
    "store": "work-money",
    "stages": [
      "married"
    ]
  },
  "NEW-005": {
    "store": "work-money",
    "stages": [
      "married"
    ]
  },
  "NEW-007": {
    "store": "work-money",
    "stages": [
      "married"
    ]
  },
  "NEW-009": {
    "store": "work-money",
    "stages": [
      "married"
    ]
  },
  "NEW-013": {
    "store": "work-money",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-014": {
    "store": "work-money",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-016": {
    "store": "work-money",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-017": {
    "store": "work-money",
    "stages": [
      "friends",
      "relationship"
    ]
  },
  "NEW-018": {
    "store": "work-money",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-019": {
    "store": "work-money",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-020": {
    "store": "work-money",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-021": {
    "store": "work-money",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-022": {
    "store": "work-money",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-023": {
    "store": "work-money",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "CONF-047": {
    "store": "conflict-communication",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "CONF-048": {
    "store": "conflict-communication",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "CONF-021": {
    "store": "conflict-communication",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "CONF-049": {
    "store": "conflict-communication",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "CONF-016": {
    "store": "conflict-communication",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "CONF-002": {
    "store": "conflict-communication",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "CONF-050": {
    "store": "conflict-communication",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "CONF-052": {
    "store": "conflict-communication",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "CONF-053": {
    "store": "conflict-communication",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "CONF-054": {
    "store": "conflict-communication",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "CONF-056": {
    "store": "conflict-communication",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "CONF-012": {
    "store": "conflict-communication",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "CONF-034": {
    "store": "conflict-communication",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "CONF-030": {
    "store": "conflict-communication",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "CONF-032": {
    "store": "conflict-communication",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "CONF-058": {
    "store": "conflict-communication",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-264": {
    "store": "feelings-stress",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "CONF-060": {
    "store": "conflict-communication",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "CONF-061": {
    "store": "conflict-communication",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "CONF-045": {
    "store": "conflict-communication",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "PAST-013": {
    "store": "past-baggage",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "SELF-012": {
    "store": "character-self-awareness",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NOW-019": {
    "store": "where-we-are-now",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "US-110": {
    "store": "us-compatibility",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-024": {
    "store": "feelings-stress",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-025": {
    "store": "feelings-stress",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-027": {
    "store": "feelings-stress",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-028": {
    "store": "feelings-stress",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-029": {
    "store": "feelings-stress",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-030": {
    "store": "feelings-stress",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-031": {
    "store": "feelings-stress",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-032": {
    "store": "feelings-stress",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-033": {
    "store": "feelings-stress",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-034": {
    "store": "feelings-stress",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-036": {
    "store": "feelings-stress",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-037": {
    "store": "feelings-stress",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-026": {
    "store": "feelings-stress",
    "stages": [
      "married"
    ]
  },
  "NEW-035": {
    "store": "feelings-stress",
    "stages": [
      "married"
    ]
  },
  "NEW-041": {
    "store": "feelings-stress",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-042": {
    "store": "feelings-stress",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-043": {
    "store": "feelings-stress",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-038": {
    "store": "feelings-stress",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-039": {
    "store": "feelings-stress",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-040": {
    "store": "feelings-stress",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-044": {
    "store": "feelings-stress",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "FAITH-007": {
    "store": "faith-worship-practice",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "FAITH-010": {
    "store": "faith-worship-practice",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "FAITH-036": {
    "store": "faith-worship-practice",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "FAITH-031": {
    "store": "faith-worship-practice",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "FAITH-003": {
    "store": "faith-worship-practice",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "FAITH-033": {
    "store": "faith-worship-practice",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "FAITH-001": {
    "store": "faith-worship-practice",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "FAITH-004": {
    "store": "faith-worship-practice",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "FAITH-017": {
    "store": "faith-worship-practice",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "FAITH-021": {
    "store": "faith-worship-practice",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "FAITH-020": {
    "store": "faith-worship-practice",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "FAITH-015": {
    "store": "faith-worship-practice",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "FAITH-040": {
    "store": "faith-worship-practice",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "FAITH-028": {
    "store": "faith-worship-practice",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-255": {
    "store": "faith",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "FAITH-042": {
    "store": "faith-worship-practice",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-256": {
    "store": "faith",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "FAITH-012": {
    "store": "faith-worship-practice",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-257": {
    "store": "faith",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "FAITH-025": {
    "store": "faith-worship-practice",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "FAITH-030": {
    "store": "faith-worship-practice",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "FAITH-024": {
    "store": "faith-worship-practice",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "FAITH-046": {
    "store": "faith-worship-practice",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "FAITH-018": {
    "store": "faith-worship-practice",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "FAITH-047": {
    "store": "faith-worship-practice",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "FAITH-022": {
    "store": "faith-worship-practice",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "FAITH-048": {
    "store": "faith-worship-practice",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "FAITH-016": {
    "store": "faith-worship-practice",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "FAITH-049": {
    "store": "faith-worship-practice",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-258": {
    "store": "faith",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-045": {
    "store": "faith",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-048": {
    "store": "faith",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-050": {
    "store": "faith",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-051": {
    "store": "faith",
    "stages": [
      "friends",
      "relationship",
      "engaged"
    ]
  },
  "NEW-052": {
    "store": "faith",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-053": {
    "store": "faith",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-056": {
    "store": "family",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-046": {
    "store": "faith",
    "stages": [
      "married"
    ]
  },
  "NEW-047": {
    "store": "faith",
    "stages": [
      "married"
    ]
  },
  "NEW-049": {
    "store": "faith",
    "stages": [
      "married"
    ]
  },
  "NEW-054": {
    "store": "faith",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-055": {
    "store": "faith",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-057": {
    "store": "faith",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-059": {
    "store": "faith",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "THEO-011": {
    "store": "theology-beliefs",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "THEO-012": {
    "store": "theology-beliefs",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "THEO-013": {
    "store": "theology-beliefs",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "THEO-014": {
    "store": "theology-beliefs",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "THEO-016": {
    "store": "theology-beliefs",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "THEO-017": {
    "store": "theology-beliefs",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-244": {
    "store": "beliefs",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "THEO-020": {
    "store": "theology-beliefs",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "THEO-021": {
    "store": "theology-beliefs",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "THEO-022": {
    "store": "theology-beliefs",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "THEO-023": {
    "store": "theology-beliefs",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "THEO-024": {
    "store": "theology-beliefs",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "THEO-025": {
    "store": "theology-beliefs",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-245": {
    "store": "beliefs",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "THEO-027": {
    "store": "theology-beliefs",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "THEO-028": {
    "store": "theology-beliefs",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "THEO-029": {
    "store": "theology-beliefs",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "THEO-030": {
    "store": "theology-beliefs",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "THEO-031": {
    "store": "theology-beliefs",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-060": {
    "store": "beliefs",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-061": {
    "store": "beliefs",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-062": {
    "store": "beliefs",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-063": {
    "store": "beliefs",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-064": {
    "store": "beliefs",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-065": {
    "store": "beliefs",
    "stages": [
      "married"
    ]
  },
  "NEW-066": {
    "store": "beliefs",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-246": {
    "store": "beliefs",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-084": {
    "store": "beliefs",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-069": {
    "store": "beliefs",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-070": {
    "store": "beliefs",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-071": {
    "store": "beliefs",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-072": {
    "store": "beliefs",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-073": {
    "store": "beliefs",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-074": {
    "store": "beliefs",
    "stages": [
      "friends",
      "relationship",
      "engaged"
    ]
  },
  "NEW-075": {
    "store": "beliefs",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-076": {
    "store": "beliefs",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-077": {
    "store": "beliefs",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-078": {
    "store": "beliefs",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-079": {
    "store": "beliefs",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-080": {
    "store": "beliefs",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-081": {
    "store": "beliefs",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-082": {
    "store": "beliefs",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-083": {
    "store": "beliefs",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "INLAW-006": {
    "store": "in-laws-extended-family",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "PAST-014": {
    "store": "past-baggage",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "PAST-015": {
    "store": "past-baggage",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-259": {
    "store": "family",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "DEAL-026": {
    "store": "deal-breakers",
    "stages": [
      "friends",
      "relationship",
      "engaged"
    ]
  },
  "US-088": {
    "store": "us-compatibility",
    "stages": [
      "relationship",
      "engaged"
    ]
  },
  "INLAW-013": {
    "store": "in-laws-extended-family",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "INLAW-014": {
    "store": "in-laws-extended-family",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "INLAW-023": {
    "store": "in-laws-extended-family",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-260": {
    "store": "family",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "INLAW-027": {
    "store": "in-laws-extended-family",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-261": {
    "store": "family",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-262": {
    "store": "family",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-263": {
    "store": "family",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "INLAW-015": {
    "store": "in-laws-extended-family",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "INLAW-016": {
    "store": "in-laws-extended-family",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "INLAW-011": {
    "store": "in-laws-extended-family",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "INLAW-010": {
    "store": "in-laws-extended-family",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "INLAW-012": {
    "store": "in-laws-extended-family",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "INLAW-017": {
    "store": "in-laws-extended-family",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "INLAW-018": {
    "store": "in-laws-extended-family",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "INLAW-009": {
    "store": "in-laws-extended-family",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "INLAW-019": {
    "store": "in-laws-extended-family",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "INLAW-020": {
    "store": "in-laws-extended-family",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "INLAW-021": {
    "store": "in-laws-extended-family",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "INLAW-022": {
    "store": "in-laws-extended-family",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-085": {
    "store": "family",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-088": {
    "store": "family",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-086": {
    "store": "family",
    "stages": [
      "married"
    ]
  },
  "NEW-087": {
    "store": "family",
    "stages": [
      "married"
    ]
  },
  "NEW-089": {
    "store": "family",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-090": {
    "store": "family",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-091": {
    "store": "family",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-092": {
    "store": "family",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-093": {
    "store": "family",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-094": {
    "store": "family",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "FAITH-051": {
    "store": "faith-worship-practice",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "ROLE-011": {
    "store": "roles-responsibilities",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "ROLE-020": {
    "store": "roles-responsibilities",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "ROLE-021": {
    "store": "roles-responsibilities",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-224": {
    "store": "marriage-roles",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-225": {
    "store": "marriage-roles",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "ROLE-025": {
    "store": "roles-responsibilities",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-220": {
    "store": "marriage-roles",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "FAITH-038": {
    "store": "faith-worship-practice",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "ROLE-015": {
    "store": "roles-responsibilities",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "ROLE-026": {
    "store": "roles-responsibilities",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "ROLE-027": {
    "store": "roles-responsibilities",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "ROLE-016": {
    "store": "roles-responsibilities",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "ROLE-017": {
    "store": "roles-responsibilities",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "ROLE-018": {
    "store": "roles-responsibilities",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "ROLE-019": {
    "store": "roles-responsibilities",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "ROLE-013": {
    "store": "roles-responsibilities",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "ROLE-014": {
    "store": "roles-responsibilities",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "CAREER-004": {
    "store": "career-ambition",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "CAREER-012": {
    "store": "career-ambition",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "CAREER-013": {
    "store": "career-ambition",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-095": {
    "store": "marriage-roles",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-096": {
    "store": "marriage-roles",
    "stages": [
      "married"
    ]
  },
  "NEW-097": {
    "store": "marriage-roles",
    "stages": [
      "married"
    ]
  },
  "NEW-098": {
    "store": "marriage-roles",
    "stages": [
      "married"
    ]
  },
  "NEW-099": {
    "store": "marriage-roles",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-100": {
    "store": "marriage-roles",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-101": {
    "store": "marriage-roles",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-102": {
    "store": "marriage-roles",
    "stages": [
      "friends",
      "relationship",
      "engaged"
    ]
  },
  "NEW-103": {
    "store": "marriage-roles",
    "stages": [
      "friends",
      "relationship"
    ]
  },
  "NEW-104": {
    "store": "marriage-roles",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "HOME-013": {
    "store": "in-the-home",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "HOME-012": {
    "store": "in-the-home",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "HOME-008": {
    "store": "in-the-home",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "HOME-006": {
    "store": "in-the-home",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "CONF-044": {
    "store": "conflict-communication",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "HOME-009": {
    "store": "in-the-home",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "HOME-018": {
    "store": "in-the-home",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "HOME-019": {
    "store": "in-the-home",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "HOME-020": {
    "store": "in-the-home",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "HOME-015": {
    "store": "in-the-home",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "HOME-017": {
    "store": "in-the-home",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "HOME-016": {
    "store": "in-the-home",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "HOME-007": {
    "store": "in-the-home",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "HOME-011": {
    "store": "in-the-home",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "HOME-010": {
    "store": "in-the-home",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "HEALTH-009": {
    "store": "health-lifestyle",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "HEALTH-015": {
    "store": "health-lifestyle",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "HEALTH-014": {
    "store": "health-lifestyle",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "HEALTH-017": {
    "store": "health-lifestyle",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "HEALTH-018": {
    "store": "health-lifestyle",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "HEALTH-016": {
    "store": "health-lifestyle",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "HEALTH-011": {
    "store": "health-lifestyle",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "HEALTH-012": {
    "store": "health-lifestyle",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "HEALTH-013": {
    "store": "health-lifestyle",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "HEALTH-019": {
    "store": "health-lifestyle",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "HEALTH-020": {
    "store": "health-lifestyle",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-106": {
    "store": "everyday-life",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-107": {
    "store": "everyday-life",
    "stages": [
      "married"
    ]
  },
  "NEW-108": {
    "store": "everyday-life",
    "stages": [
      "married"
    ]
  },
  "NEW-109": {
    "store": "everyday-life",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-110": {
    "store": "everyday-life",
    "stages": [
      "married"
    ]
  },
  "NEW-111": {
    "store": "everyday-life",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-112": {
    "store": "everyday-life",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-113": {
    "store": "everyday-life",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "FAM-011": {
    "store": "family-children",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "FAM-012": {
    "store": "family-children",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "FAM-013": {
    "store": "family-children",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "FAM-001": {
    "store": "family-children",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "FAM-014": {
    "store": "family-children",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "FAM-015": {
    "store": "family-children",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "FAM-016": {
    "store": "family-children",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "FAM-017": {
    "store": "family-children",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "FAM-018": {
    "store": "family-children",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "FAM-019": {
    "store": "family-children",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "FAM-020": {
    "store": "family-children",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-217": {
    "store": "children",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "FAM-004": {
    "store": "family-children",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-214": {
    "store": "children",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-207": {
    "store": "children",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "FAM-024": {
    "store": "family-children",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-208": {
    "store": "children",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-209": {
    "store": "children",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-114": {
    "store": "children",
    "stages": [
      "married"
    ]
  },
  "NEW-115": {
    "store": "children",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-116": {
    "store": "children",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-117": {
    "store": "children",
    "stages": [
      "married"
    ]
  },
  "NEW-118": {
    "store": "children",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-119": {
    "store": "children",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "PAR-008": {
    "store": "parenting-style",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "PAR-011": {
    "store": "parenting-style",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "PAR-012": {
    "store": "parenting-style",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-212": {
    "store": "children",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "PAR-014": {
    "store": "parenting-style",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-211": {
    "store": "children",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "PAR-016": {
    "store": "parenting-style",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "PAR-017": {
    "store": "parenting-style",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-216": {
    "store": "children",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "PAR-019": {
    "store": "parenting-style",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-215": {
    "store": "children",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "PAR-021": {
    "store": "parenting-style",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "PAR-022": {
    "store": "parenting-style",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-203": {
    "store": "children",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-204": {
    "store": "children",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-213": {
    "store": "children",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-206": {
    "store": "children",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-205": {
    "store": "children",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "PAR-027": {
    "store": "parenting-style",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "PAR-028": {
    "store": "parenting-style",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-120": {
    "store": "children",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-121": {
    "store": "children",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-124": {
    "store": "children",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-125": {
    "store": "children",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-126": {
    "store": "children",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "VAL-013": {
    "store": "values-convictions",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "VAL-014": {
    "store": "values-convictions",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "VAL-015": {
    "store": "values-convictions",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-247": {
    "store": "big-issues",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "VAL-018": {
    "store": "values-convictions",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "VAL-019": {
    "store": "values-convictions",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-248": {
    "store": "big-issues",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "VAL-021": {
    "store": "values-convictions",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-249": {
    "store": "big-issues",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "VAL-023": {
    "store": "values-convictions",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "VAL-024": {
    "store": "values-convictions",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-250": {
    "store": "big-issues",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "VAL-026": {
    "store": "values-convictions",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "VAL-027": {
    "store": "values-convictions",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "VAL-028": {
    "store": "values-convictions",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-251": {
    "store": "big-issues",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "VAL-030": {
    "store": "values-convictions",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "VAL-031": {
    "store": "values-convictions",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "VAL-032": {
    "store": "values-convictions",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-252": {
    "store": "big-issues",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-253": {
    "store": "big-issues",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "VAL-035": {
    "store": "values-convictions",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "VAL-036": {
    "store": "values-convictions",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "VAL-037": {
    "store": "values-convictions",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "VAL-038": {
    "store": "values-convictions",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-254": {
    "store": "big-issues",
    "stages": [
      "friends",
      "relationship",
      "engaged"
    ]
  },
  "VAL-040": {
    "store": "values-convictions",
    "stages": [
      "relationship",
      "engaged"
    ]
  },
  "NEW-127": {
    "store": "big-issues",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-128": {
    "store": "big-issues",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-129": {
    "store": "big-issues",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-130": {
    "store": "big-issues",
    "stages": [
      "married"
    ]
  },
  "NEW-131": {
    "store": "big-issues",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-132": {
    "store": "big-issues",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-133": {
    "store": "big-issues",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "LOYAL-009": {
    "store": "faithfulness-loyalty",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "LOYAL-016": {
    "store": "faithfulness-loyalty",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "LOYAL-010": {
    "store": "faithfulness-loyalty",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "LOYAL-021": {
    "store": "faithfulness-loyalty",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "LOYAL-022": {
    "store": "faithfulness-loyalty",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "LOYAL-005": {
    "store": "faithfulness-loyalty",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "LOYAL-018": {
    "store": "faithfulness-loyalty",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "LOYAL-019": {
    "store": "faithfulness-loyalty",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "LOYAL-020": {
    "store": "faithfulness-loyalty",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "LOYAL-012": {
    "store": "faithfulness-loyalty",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "LOYAL-013": {
    "store": "faithfulness-loyalty",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "LOYAL-015": {
    "store": "faithfulness-loyalty",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "LOYAL-011": {
    "store": "faithfulness-loyalty",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "LOYAL-023": {
    "store": "faithfulness-loyalty",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-226": {
    "store": "love-sex",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-227": {
    "store": "love-sex",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-228": {
    "store": "love-sex",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-229": {
    "store": "love-sex",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "LOYAL-028": {
    "store": "faithfulness-loyalty",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "LOYAL-029": {
    "store": "faithfulness-loyalty",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-230": {
    "store": "love-sex",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "DEAL-014": {
    "store": "deal-breakers",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "DEAL-012": {
    "store": "deal-breakers",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-134": {
    "store": "love-sex",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-135": {
    "store": "love-sex",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-136": {
    "store": "love-sex",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-137": {
    "store": "love-sex",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-138": {
    "store": "love-sex",
    "stages": [
      "married"
    ]
  },
  "NEW-139": {
    "store": "love-sex",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-140": {
    "store": "love-sex",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "INT-012": {
    "store": "intimacy-physical",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "INT-023": {
    "store": "intimacy-physical",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "INT-024": {
    "store": "intimacy-physical",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "INT-025": {
    "store": "intimacy-physical",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "INT-016": {
    "store": "intimacy-physical",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "INT-019": {
    "store": "intimacy-physical",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-231": {
    "store": "love-sex",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "INT-017": {
    "store": "intimacy-physical",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-232": {
    "store": "love-sex",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "INT-027": {
    "store": "intimacy-physical",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "INT-028": {
    "store": "intimacy-physical",
    "stages": [
      "relationship",
      "engaged"
    ]
  },
  "INT-029": {
    "store": "intimacy-physical",
    "stages": [
      "friends",
      "relationship",
      "engaged"
    ]
  },
  "INT-030": {
    "store": "intimacy-physical",
    "stages": [
      "friends",
      "relationship",
      "engaged"
    ]
  },
  "NEW-233": {
    "store": "love-sex",
    "stages": [
      "relationship",
      "engaged"
    ]
  },
  "INT-032": {
    "store": "intimacy-physical",
    "stages": [
      "relationship",
      "engaged"
    ]
  },
  "NEW-234": {
    "store": "love-sex",
    "stages": [
      "relationship",
      "engaged"
    ]
  },
  "INT-013": {
    "store": "intimacy-physical",
    "stages": [
      "friends",
      "relationship",
      "engaged"
    ]
  },
  "INT-014": {
    "store": "intimacy-physical",
    "stages": [
      "friends",
      "relationship",
      "engaged"
    ]
  },
  "INT-008": {
    "store": "intimacy-physical",
    "stages": [
      "friends",
      "relationship",
      "engaged"
    ]
  },
  "INT-036": {
    "store": "intimacy-physical",
    "stages": [
      "relationship",
      "engaged"
    ]
  },
  "NEW-235": {
    "store": "love-sex",
    "stages": [
      "relationship",
      "engaged"
    ]
  },
  "NEW-236": {
    "store": "love-sex",
    "stages": [
      "relationship",
      "engaged"
    ]
  },
  "INT-034": {
    "store": "intimacy-physical",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "INT-035": {
    "store": "intimacy-physical",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "INT-001": {
    "store": "intimacy-physical",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "INT-039": {
    "store": "intimacy-physical",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-237": {
    "store": "love-sex",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-238": {
    "store": "love-sex",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-239": {
    "store": "love-sex",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "INT-020": {
    "store": "intimacy-physical",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "INT-021": {
    "store": "intimacy-physical",
    "stages": [
      "engaged",
      "married"
    ]
  },
  "NEW-141": {
    "store": "love-sex",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-142": {
    "store": "love-sex",
    "stages": [
      "relationship",
      "engaged"
    ]
  },
  "NEW-143": {
    "store": "love-sex",
    "stages": [
      "married"
    ]
  },
  "NEW-144": {
    "store": "love-sex",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-145": {
    "store": "love-sex",
    "stages": [
      "relationship",
      "engaged"
    ]
  },
  "NEW-146": {
    "store": "love-sex",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "PAST-018": {
    "store": "past-baggage",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "PAST-026": {
    "store": "past-baggage",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "PAST-020": {
    "store": "past-baggage",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "PAST-021": {
    "store": "past-baggage",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "PAST-022": {
    "store": "past-baggage",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "PAST-023": {
    "store": "past-baggage",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "PAST-024": {
    "store": "past-baggage",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "PAST-025": {
    "store": "past-baggage",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "PAST-009": {
    "store": "past-baggage",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "PAST-028": {
    "store": "past-baggage",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "PAST-029": {
    "store": "past-baggage",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-265": {
    "store": "feelings-stress",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "PAST-031": {
    "store": "past-baggage",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "PAST-001": {
    "store": "past-baggage",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "HEALTH-005": {
    "store": "health-lifestyle",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "HEALTH-006": {
    "store": "health-lifestyle",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "PAST-033": {
    "store": "past-baggage",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "PAST-034": {
    "store": "past-baggage",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "PAST-035": {
    "store": "past-baggage",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-147": {
    "store": "family",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-148": {
    "store": "family",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-149": {
    "store": "family",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-150": {
    "store": "love-sex",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-151": {
    "store": "feelings-stress",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "US-034": {
    "store": "us-compatibility",
    "stages": [
      "relationship"
    ]
  },
  "US-062": {
    "store": "us-compatibility",
    "stages": [
      "relationship"
    ]
  },
  "US-063": {
    "store": "us-compatibility",
    "stages": [
      "relationship"
    ]
  },
  "US-061": {
    "store": "us-compatibility",
    "stages": [
      "relationship"
    ]
  },
  "US-029": {
    "store": "us-compatibility",
    "stages": [
      "relationship",
      "engaged"
    ]
  },
  "US-067": {
    "store": "us-compatibility",
    "stages": [
      "relationship"
    ]
  },
  "US-071": {
    "store": "us-compatibility",
    "stages": [
      "relationship"
    ]
  },
  "US-049": {
    "store": "us-compatibility",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "US-060": {
    "store": "us-compatibility",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-240": {
    "store": "love-sex",
    "stages": [
      "friends",
      "relationship"
    ]
  },
  "NEW-241": {
    "store": "love-sex",
    "stages": [
      "friends",
      "relationship"
    ]
  },
  "US-066": {
    "store": "us-compatibility",
    "stages": [
      "friends",
      "relationship"
    ]
  },
  "US-069": {
    "store": "us-compatibility",
    "stages": [
      "friends",
      "relationship"
    ]
  },
  "NEW-242": {
    "store": "love-sex",
    "stages": [
      "friends",
      "relationship"
    ]
  },
  "US-073": {
    "store": "us-compatibility",
    "stages": [
      "friends",
      "relationship"
    ]
  },
  "US-048": {
    "store": "us-compatibility",
    "stages": [
      "friends",
      "relationship",
      "engaged"
    ]
  },
  "DEAL-023": {
    "store": "deal-breakers",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "DEAL-022": {
    "store": "deal-breakers",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "DEAL-003": {
    "store": "deal-breakers",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "DEAL-004": {
    "store": "deal-breakers",
    "stages": [
      "friends",
      "relationship",
      "engaged"
    ]
  },
  "NEW-222": {
    "store": "hopes",
    "stages": [
      "friends",
      "relationship",
      "engaged"
    ]
  },
  "DEAL-006": {
    "store": "deal-breakers",
    "stages": [
      "friends",
      "relationship",
      "engaged"
    ]
  },
  "NEW-223": {
    "store": "hopes",
    "stages": [
      "friends",
      "relationship",
      "engaged"
    ]
  },
  "DEAL-021": {
    "store": "deal-breakers",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-152": {
    "store": "hopes",
    "stages": [
      "friends",
      "relationship",
      "engaged"
    ]
  },
  "NEW-153": {
    "store": "us",
    "stages": [
      "relationship"
    ]
  },
  "NEW-154": {
    "store": "hopes",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-155": {
    "store": "hopes",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-156": {
    "store": "us",
    "stages": [
      "relationship"
    ]
  },
  "NEW-157": {
    "store": "love-sex",
    "stages": [
      "friends",
      "relationship"
    ]
  },
  "NEW-158": {
    "store": "love-sex",
    "stages": [
      "friends",
      "relationship",
      "engaged"
    ]
  },
  "NEW-159": {
    "store": "love-sex",
    "stages": [
      "friends",
      "relationship"
    ]
  },
  "US-076": {
    "store": "us-compatibility",
    "stages": [
      "relationship",
      "engaged"
    ]
  },
  "US-077": {
    "store": "us-compatibility",
    "stages": [
      "relationship",
      "engaged"
    ]
  },
  "US-068": {
    "store": "us-compatibility",
    "stages": [
      "relationship",
      "engaged"
    ]
  },
  "US-080": {
    "store": "us-compatibility",
    "stages": [
      "relationship",
      "engaged"
    ]
  },
  "CONF-057": {
    "store": "conflict-communication",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "US-089": {
    "store": "us-compatibility",
    "stages": [
      "relationship",
      "engaged"
    ]
  },
  "US-090": {
    "store": "us-compatibility",
    "stages": [
      "relationship",
      "engaged"
    ]
  },
  "US-091": {
    "store": "us-compatibility",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "US-094": {
    "store": "us-compatibility",
    "stages": [
      "friends",
      "relationship",
      "engaged"
    ]
  },
  "US-096": {
    "store": "us-compatibility",
    "stages": [
      "friends",
      "relationship",
      "engaged"
    ]
  },
  "US-097": {
    "store": "us-compatibility",
    "stages": [
      "friends",
      "relationship",
      "engaged"
    ]
  },
  "US-118": {
    "store": "us-compatibility",
    "stages": [
      "relationship",
      "engaged"
    ]
  },
  "US-004": {
    "store": "us-compatibility",
    "stages": [
      "relationship",
      "engaged"
    ]
  },
  "US-116": {
    "store": "us-compatibility",
    "stages": [
      "relationship",
      "engaged"
    ]
  },
  "US-119": {
    "store": "us-compatibility",
    "stages": [
      "relationship",
      "engaged"
    ]
  },
  "US-114": {
    "store": "us-compatibility",
    "stages": [
      "relationship",
      "engaged"
    ]
  },
  "US-115": {
    "store": "us-compatibility",
    "stages": [
      "relationship",
      "engaged"
    ]
  },
  "US-120": {
    "store": "us-compatibility",
    "stages": [
      "relationship",
      "engaged"
    ]
  },
  "NEW-160": {
    "store": "marriage-roles",
    "stages": [
      "friends",
      "relationship",
      "engaged"
    ]
  },
  "NEW-161": {
    "store": "getting-married",
    "stages": [
      "relationship",
      "engaged"
    ]
  },
  "NEW-162": {
    "store": "getting-married",
    "stages": [
      "relationship",
      "engaged"
    ]
  },
  "NEW-163": {
    "store": "marriage-roles",
    "stages": [
      "friends",
      "relationship",
      "engaged"
    ]
  },
  "NEW-164": {
    "store": "work-money",
    "stages": [
      "friends",
      "relationship",
      "engaged"
    ]
  },
  "NEW-165": {
    "store": "work-money",
    "stages": [
      "friends",
      "relationship",
      "engaged"
    ]
  },
  "CONF-038": {
    "store": "conflict-communication",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "CONF-039": {
    "store": "conflict-communication",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "CONF-040": {
    "store": "conflict-communication",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "CONF-043": {
    "store": "conflict-communication",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "CONF-041": {
    "store": "conflict-communication",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "CONF-042": {
    "store": "conflict-communication",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "CONF-037": {
    "store": "conflict-communication",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "US-008": {
    "store": "us-compatibility",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "US-050": {
    "store": "us-compatibility",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "US-016": {
    "store": "us-compatibility",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "US-035": {
    "store": "us-compatibility",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "US-058": {
    "store": "us-compatibility",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "US-002": {
    "store": "us-compatibility",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "US-038": {
    "store": "us-compatibility",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "US-040": {
    "store": "us-compatibility",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "US-011": {
    "store": "us-compatibility",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "US-121": {
    "store": "us-compatibility",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "US-030": {
    "store": "us-compatibility",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-221": {
    "store": "us",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-243": {
    "store": "love-sex",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "US-083": {
    "store": "us-compatibility",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "US-084": {
    "store": "us-compatibility",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "US-092": {
    "store": "us-compatibility",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "US-074": {
    "store": "us-compatibility",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "US-010": {
    "store": "us-compatibility",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "US-085": {
    "store": "us-compatibility",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "US-086": {
    "store": "us-compatibility",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "US-102": {
    "store": "us-compatibility",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "US-095": {
    "store": "us-compatibility",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "US-104": {
    "store": "us-compatibility",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "US-105": {
    "store": "us-compatibility",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-218": {
    "store": "us",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "US-107": {
    "store": "us-compatibility",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "US-108": {
    "store": "us-compatibility",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "US-109": {
    "store": "us-compatibility",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "US-112": {
    "store": "us-compatibility",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-219": {
    "store": "marriage-roles",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-166": {
    "store": "us",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-167": {
    "store": "us",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-168": {
    "store": "us",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-169": {
    "store": "us",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-170": {
    "store": "love-sex",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-171": {
    "store": "love-sex",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-172": {
    "store": "love-sex",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-173": {
    "store": "marriage-roles",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-174": {
    "store": "us",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-175": {
    "store": "marriage-roles",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-176": {
    "store": "us",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-177": {
    "store": "us",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-178": {
    "store": "marriage-roles",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-179": {
    "store": "us",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-180": {
    "store": "us",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-181": {
    "store": "us",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-182": {
    "store": "marriage-roles",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-183": {
    "store": "marriage-roles",
    "stages": [
      "friends",
      "relationship",
      "engaged"
    ]
  },
  "NEW-184": {
    "store": "love-sex",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-185": {
    "store": "love-sex",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "DREAM-006": {
    "store": "dreams-future",
    "stages": [
      "relationship",
      "engaged"
    ]
  },
  "DREAM-013": {
    "store": "dreams-future",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "DREAM-014": {
    "store": "dreams-future",
    "stages": [
      "relationship",
      "engaged"
    ]
  },
  "DREAM-015": {
    "store": "dreams-future",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "DREAM-017": {
    "store": "dreams-future",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "DREAM-001": {
    "store": "dreams-future",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "DREAM-003": {
    "store": "dreams-future",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "DREAM-004": {
    "store": "dreams-future",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "DREAM-011": {
    "store": "dreams-future",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "DREAM-021": {
    "store": "dreams-future",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "DREAM-008": {
    "store": "dreams-future",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "DREAM-016": {
    "store": "dreams-future",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "DREAM-010": {
    "store": "dreams-future",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "DREAM-020": {
    "store": "dreams-future",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "CAREER-001": {
    "store": "career-ambition",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "CAREER-011": {
    "store": "career-ambition",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "CAREER-006": {
    "store": "career-ambition",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "CAREER-008": {
    "store": "career-ambition",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "CAREER-003": {
    "store": "career-ambition",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "CAREER-010": {
    "store": "career-ambition",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "CAREER-005": {
    "store": "career-ambition",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "CAREER-007": {
    "store": "career-ambition",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "CAREER-009": {
    "store": "career-ambition",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "DEAL-010": {
    "store": "deal-breakers",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "DEAL-017": {
    "store": "deal-breakers",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "DEAL-019": {
    "store": "deal-breakers",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-186": {
    "store": "hopes",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-187": {
    "store": "us",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-191": {
    "store": "us",
    "stages": [
      "married"
    ]
  },
  "NEW-189": {
    "store": "big-issues",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-190": {
    "store": "work-money",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "FUN-024": {
    "store": "fun-icebreakers",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "FUN-025": {
    "store": "fun-icebreakers",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "FUN-026": {
    "store": "fun-icebreakers",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "FUN-027": {
    "store": "fun-icebreakers",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "FUN-029": {
    "store": "fun-icebreakers",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "FUN-030": {
    "store": "fun-icebreakers",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "FUN-008": {
    "store": "fun-icebreakers",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "FUN-009": {
    "store": "fun-icebreakers",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "FUN-010": {
    "store": "fun-icebreakers",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "FUN-011": {
    "store": "fun-icebreakers",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "FUN-012": {
    "store": "fun-icebreakers",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "FUN-013": {
    "store": "fun-icebreakers",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "FUN-014": {
    "store": "fun-icebreakers",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "FUN-015": {
    "store": "fun-icebreakers",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "FUN-032": {
    "store": "fun-icebreakers",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "FUN-033": {
    "store": "fun-icebreakers",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "FUN-034": {
    "store": "fun-icebreakers",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-267": {
    "store": "fun",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "FUN-037": {
    "store": "fun-icebreakers",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "FUN-038": {
    "store": "fun-icebreakers",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "FUN-016": {
    "store": "fun-icebreakers",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "FUN-020": {
    "store": "fun-icebreakers",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "FUN-023": {
    "store": "fun-icebreakers",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "FUN-019": {
    "store": "fun-icebreakers",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "FUN-021": {
    "store": "fun-icebreakers",
    "stages": [
      "relationship",
      "engaged"
    ]
  },
  "FUN-039": {
    "store": "fun-icebreakers",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-266": {
    "store": "fun",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "FUN-007": {
    "store": "fun-icebreakers",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "FUN-018": {
    "store": "fun-icebreakers",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-192": {
    "store": "fun",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-193": {
    "store": "fun",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-194": {
    "store": "fun",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-195": {
    "store": "fun",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-196": {
    "store": "fun",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "SELF-013": {
    "store": "character-self-awareness",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "SELF-001": {
    "store": "character-self-awareness",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "SELF-004": {
    "store": "character-self-awareness",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "SELF-028": {
    "store": "character-self-awareness",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "SELF-030": {
    "store": "character-self-awareness",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "SELF-031": {
    "store": "character-self-awareness",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "SELF-032": {
    "store": "character-self-awareness",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "SELF-011": {
    "store": "character-self-awareness",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "SELF-033": {
    "store": "character-self-awareness",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "SELF-023": {
    "store": "character-self-awareness",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "SELF-024": {
    "store": "character-self-awareness",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "SELF-029": {
    "store": "character-self-awareness",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "SELF-016": {
    "store": "character-self-awareness",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "SELF-020": {
    "store": "character-self-awareness",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "SELF-015": {
    "store": "character-self-awareness",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "SELF-036": {
    "store": "character-self-awareness",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "SELF-022": {
    "store": "character-self-awareness",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "SELF-018": {
    "store": "character-self-awareness",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "SELF-037": {
    "store": "character-self-awareness",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "SELF-021": {
    "store": "character-self-awareness",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "SELF-038": {
    "store": "character-self-awareness",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "SELF-025": {
    "store": "character-self-awareness",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "SELF-026": {
    "store": "character-self-awareness",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "SELF-039": {
    "store": "character-self-awareness",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "SELF-040": {
    "store": "character-self-awareness",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "SELF-041": {
    "store": "character-self-awareness",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "SELF-042": {
    "store": "character-self-awareness",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "SELF-006": {
    "store": "character-self-awareness",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "SELF-007": {
    "store": "character-self-awareness",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "SELF-043": {
    "store": "character-self-awareness",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "CONF-046": {
    "store": "conflict-communication",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "CONF-036": {
    "store": "conflict-communication",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "HEALTH-021": {
    "store": "health-lifestyle",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "HEALTH-022": {
    "store": "health-lifestyle",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-197": {
    "store": "character",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-198": {
    "store": "character",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-199": {
    "store": "character",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-200": {
    "store": "character",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-201": {
    "store": "character",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NOW-025": {
    "store": "where-we-are-now",
    "checkIn": true,
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NOW-026": {
    "store": "where-we-are-now",
    "checkIn": true,
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NOW-027": {
    "store": "where-we-are-now",
    "checkIn": true,
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NOW-022": {
    "store": "where-we-are-now",
    "checkIn": true,
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NOW-002": {
    "store": "where-we-are-now",
    "checkIn": true,
    "stages": [
      "relationship"
    ]
  },
  "NOW-001": {
    "store": "where-we-are-now",
    "checkIn": true,
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NOW-003": {
    "store": "where-we-are-now",
    "checkIn": true,
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NOW-005": {
    "store": "where-we-are-now",
    "checkIn": true,
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NOW-029": {
    "store": "where-we-are-now",
    "checkIn": true,
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NOW-009": {
    "store": "where-we-are-now",
    "checkIn": true,
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NOW-013": {
    "store": "where-we-are-now",
    "checkIn": true,
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NOW-021": {
    "store": "where-we-are-now",
    "checkIn": true,
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NOW-030": {
    "store": "where-we-are-now",
    "checkIn": true,
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NOW-032": {
    "store": "where-we-are-now",
    "checkIn": true,
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NOW-033": {
    "store": "where-we-are-now",
    "checkIn": true,
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NOW-034": {
    "store": "where-we-are-now",
    "checkIn": true,
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NOW-010": {
    "store": "where-we-are-now",
    "checkIn": true,
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NOW-006": {
    "store": "where-we-are-now",
    "checkIn": true,
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NOW-007": {
    "store": "where-we-are-now",
    "checkIn": true,
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NOW-015": {
    "store": "where-we-are-now",
    "checkIn": true,
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NOW-017": {
    "store": "where-we-are-now",
    "checkIn": true,
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NOW-023": {
    "store": "where-we-are-now",
    "checkIn": true,
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NOW-020": {
    "store": "where-we-are-now",
    "checkIn": true,
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NOW-024": {
    "store": "where-we-are-now",
    "checkIn": true,
    "stages": [
      "relationship",
      "engaged"
    ]
  },
  "NOW-012": {
    "store": "where-we-are-now",
    "checkIn": true,
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NOW-011": {
    "store": "where-we-are-now",
    "checkIn": true,
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NOW-028": {
    "store": "where-we-are-now",
    "checkIn": true,
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-202": {
    "store": "right-now",
    "checkIn": true,
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-268": {
    "store": "fun",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-269": {
    "store": "fun",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-270": {
    "store": "fun",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-271": {
    "store": "everyday-life",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-272": {
    "store": "everyday-life",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-273": {
    "store": "everyday-life",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-274": {
    "store": "character",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-275": {
    "store": "character",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-276": {
    "store": "character",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-277": {
    "store": "character",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-278": {
    "store": "character",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-279": {
    "store": "character",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-280": {
    "store": "feelings-stress",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-281": {
    "store": "feelings-stress",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-282": {
    "store": "feelings-stress",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-283": {
    "store": "feelings-stress",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-284": {
    "store": "feelings-stress",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-285": {
    "store": "feelings-stress",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-286": {
    "store": "work-money",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-287": {
    "store": "hopes",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-288": {
    "store": "faith",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-290": {
    "store": "marriage-roles",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-291": {
    "store": "big-issues",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-292": {
    "store": "love-sex",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-293": {
    "store": "getting-married",
    "stages": [
      "relationship",
      "engaged"
    ]
  },
  "NEW-294": {
    "store": "right-now",
    "checkIn": true,
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-295": {
    "store": "feelings-stress",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-296": {
    "store": "feelings-stress",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-297": {
    "store": "character",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-298": {
    "store": "character",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-299": {
    "store": "everyday-life",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-300": {
    "store": "everyday-life",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-301": {
    "store": "fun",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-302": {
    "store": "fun",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-303": {
    "store": "work-money",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-304": {
    "store": "faith",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-305": {
    "store": "beliefs",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-306": {
    "store": "family",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-307": {
    "store": "marriage-roles",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-308": {
    "store": "children",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-309": {
    "store": "big-issues",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-310": {
    "store": "love-sex",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-311": {
    "store": "love-sex",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-312": {
    "store": "hopes",
    "stages": [
      "friends",
      "relationship",
      "engaged",
      "married"
    ]
  },
  "NEW-313": {
    "store": "us",
    "stages": [
      "relationship",
      "engaged",
      "married"
    ]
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
      "NEW-266",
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
      "NEW-267",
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
    ],
    [
      "NEW-268",
      "NEW-269",
      "NEW-270",
      "NEW-301",
      "NEW-302"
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
    ],
    [
      "NEW-271",
      "NEW-272",
      "NEW-273",
      "NEW-299",
      "NEW-300"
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
    ],
    [
      "NEW-274",
      "NEW-275",
      "NEW-276",
      "NEW-277",
      "NEW-278",
      "NEW-279",
      "NEW-297",
      "NEW-298"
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
      "FAITH-010",
      "NEW-288"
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
      "NEW-049",
      "NEW-304"
    ],
    [
      "FAITH-020",
      "FAITH-015",
      "FAITH-028",
      "FAITH-042",
      "NEW-255",
      "NEW-256",
      "FAITH-033",
      "FAITH-040"
    ],
    [
      "FAITH-022",
      "FAITH-049",
      "FAITH-048",
      "NEW-258",
      "FAITH-024",
      "FAITH-018",
      "FAITH-047"
    ],
    [
      "FAITH-012",
      "FAITH-046",
      "NEW-052",
      "NEW-257",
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
      "NEW-076",
      "NEW-305"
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
      "NEW-244",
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
      "NEW-245",
      "THEO-028",
      "NEW-084",
      "NEW-066",
      "NEW-246",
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
      "NEW-089",
      "NEW-306"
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
      "NEW-261",
      "INLAW-009",
      "INLAW-020",
      "INLAW-021",
      "INLAW-022"
    ],
    [
      "INLAW-023",
      "NEW-260",
      "INLAW-027",
      "NEW-262",
      "NEW-263",
      "DEAL-026",
      "US-088"
    ],
    [
      "INLAW-006",
      "PAST-014",
      "PAST-015",
      "PAST-018",
      "NEW-259",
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
      "FIN-011",
      "NEW-286",
      "NEW-303"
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
      "ROLE-027",
      "NEW-290"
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
      "NEW-224",
      "NEW-225"
    ],
    [
      "CAREER-004",
      "NEW-220",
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
      "NEW-219",
      "NEW-307"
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
      "NEW-207",
      "FAM-024",
      "NEW-208",
      "NEW-209"
    ],
    [
      "PAR-008",
      "NEW-115",
      "PAR-011",
      "PAR-012",
      "NEW-212",
      "PAR-014",
      "NEW-211",
      "PAR-016",
      "NEW-308"
    ],
    [
      "NEW-124",
      "PAR-022",
      "NEW-126",
      "PAR-017",
      "PAR-021",
      "NEW-216",
      "PAR-019",
      "NEW-215"
    ],
    [
      "NEW-121",
      "FAM-004",
      "NEW-116",
      "NEW-117",
      "NEW-214"
    ],
    [
      "FAM-016",
      "FAM-020",
      "NEW-217",
      "FAM-017",
      "FAM-018",
      "FAM-019"
    ],
    [
      "NEW-125",
      "NEW-203",
      "NEW-204",
      "NEW-213",
      "NEW-205",
      "NEW-206",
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
      "NEW-264"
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
      "NEW-265"
    ],
    [
      "PAST-001",
      "HEALTH-005",
      "HEALTH-006",
      "PAST-033",
      "PAST-034",
      "PAST-035"
    ],
    [
      "NEW-280",
      "NEW-281",
      "NEW-282",
      "NEW-283",
      "NEW-284",
      "NEW-285",
      "NEW-295",
      "NEW-296"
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
      "NEW-168",
      "NEW-313"
    ],
    [
      "NEW-221",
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
      "NEW-218",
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
      "DREAM-004",
      "NEW-287",
      "NEW-312"
    ],
    [
      "DEAL-003",
      "NEW-155",
      "NEW-223",
      "DEAL-006",
      "NEW-222",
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
      "VAL-019",
      "NEW-291",
      "NEW-309"
    ],
    [
      "VAL-014",
      "VAL-013",
      "NEW-127",
      "VAL-015",
      "NEW-247",
      "NEW-128",
      "NEW-129",
      "NEW-130"
    ],
    [
      "VAL-024",
      "NEW-250",
      "NEW-189",
      "NEW-249",
      "VAL-023",
      "NEW-248",
      "VAL-021"
    ],
    [
      "NEW-254",
      "VAL-040",
      "VAL-026",
      "VAL-027",
      "VAL-028",
      "NEW-251",
      "VAL-030",
      "VAL-031"
    ],
    [
      "NEW-252",
      "NEW-253",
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
      "US-038",
      "NEW-311"
    ],
    [
      "US-008",
      "US-050",
      "NEW-172",
      "NEW-171",
      "NEW-170",
      "US-058",
      "US-016",
      "NEW-310"
    ],
    [
      "US-030",
      "LOYAL-021",
      "LOYAL-022",
      "NEW-243",
      "NEW-184",
      "US-092"
    ],
    [
      "NEW-240",
      "NEW-157",
      "NEW-241",
      "NEW-159",
      "US-073",
      "US-069",
      "NEW-242",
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
      "NEW-231",
      "NEW-292"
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
      "NEW-226",
      "LOYAL-023",
      "NEW-134"
    ],
    [
      "NEW-138",
      "NEW-137",
      "NEW-135",
      "DEAL-012",
      "DEAL-014",
      "NEW-230"
    ],
    [
      "INT-016",
      "INT-001",
      "NEW-232",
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
      "NEW-233",
      "NEW-234",
      "INT-028"
    ],
    [
      "INT-014",
      "INT-013",
      "INT-008",
      "NEW-235",
      "INT-036",
      "NEW-236"
    ],
    [
      "INT-034",
      "NEW-143",
      "NEW-237",
      "INT-039",
      "INT-020",
      "INT-035",
      "INT-021",
      "NEW-238",
      "NEW-239"
    ],
    [
      "NEW-227",
      "NEW-228",
      "NEW-146",
      "LOYAL-028",
      "NEW-229",
      "LOYAL-029"
    ]
  ],
  "getting-married": [
    [
      "US-068",
      "US-080",
      "US-076",
      "US-077",
      "US-004",
      "NEW-293"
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
      "NOW-001",
      "NEW-294"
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
