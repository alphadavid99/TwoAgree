// AUTO-GENERATED — DO NOT EDIT BY HAND.
// Source of truth: data/path.json + data/questions.json. Regenerate with: npm run build:path

export type IntakeType = "single" | "multi";
export interface IntakeQuestion {
  id: string;
  q: string;
  hint?: string;
  type: IntakeType;
  cap?: number;
  excl?: string;
  opts: string[];
}

export type StepMechanic = "guess" | "noguess" | "finale";
export interface PathStepMeta {
  key: string;
  name: string;
  glyph: string;
  verse: string;
  ref: string;
  /** What the step is about, in one line. */
  frame: string;
  /** "noguess" is Things to share: nothing in it is scored or guessed. */
  mechanic: StepMechanic;
}

/** Friends have no path. */
export type PathStage = "relationship" | "engaged" | "married";
/** One step: seven questions, then an open one that is never scored. */
export interface PathStepSpec {
  key: string;
  qids: string[];
  bonus: string;
}

export const INTAKE: IntakeQuestion[] = [
  {
    "id": "stage",
    "q": "Where are you two right now?",
    "type": "single",
    "opts": [
      "Getting to know each other",
      "Seriously dating",
      "Engaged",
      "Married"
    ]
  },
  {
    "id": "direction",
    "q": "Where do you hope this is heading?",
    "type": "single",
    "opts": [
      "Still finding out",
      "Toward engagement",
      "Toward marriage",
      "Deepening our marriage"
    ]
  },
  {
    "id": "talk",
    "q": "Which areas do you most want the two of you to talk through?",
    "hint": "Pick up to four.",
    "type": "multi",
    "cap": 4,
    "opts": [
      "Faith & church life",
      "Money",
      "Family & children",
      "Intimacy & affection",
      "Conflict & communication",
      "Roles in the home",
      "Career & where we'll live",
      "Past & healing",
      "In-laws & wider family",
      "Health & lifestyle"
    ]
  },
  {
    "id": "avoided",
    "q": "Does anything feel avoided or unresolved between you?",
    "hint": "Pick any that apply.",
    "type": "multi",
    "excl": "Nothing comes to mind",
    "opts": [
      "Faith & church life",
      "Money",
      "Family & children",
      "Intimacy & affection",
      "Conflict & communication",
      "Roles in the home",
      "Career & where we'll live",
      "Past & healing",
      "In-laws & wider family",
      "Health & lifestyle",
      "Nothing comes to mind"
    ]
  },
  {
    "id": "depth",
    "q": "How deep are you ready to go?",
    "type": "single",
    "opts": [
      "Ease us in gently",
      "A steady middle",
      "Straight to the deep questions"
    ]
  },
  {
    "id": "realities",
    "q": "Which of these are true for the two of you?",
    "hint": "Pick any that apply.",
    "type": "multi",
    "excl": "None of these",
    "opts": [
      "We're long-distance",
      "One or both of us has been married before",
      "One or both of us has children",
      "We're currently living together",
      "We come from different church traditions",
      "We're at different places in our faith",
      "We come from different cultures or countries",
      "There is a significant age gap between us",
      "One of our families has reservations about us",
      "One or both of us serves in ministry or church leadership",
      "One of us lives with a long-term illness or disability",
      "None of these"
    ]
  },
  {
    "id": "conflict",
    "q": "When hard topics come up, what usually happens?",
    "type": "single",
    "opts": [
      "We talk it through",
      "One of us goes quiet",
      "It turns into a fight",
      "We avoid it altogether"
    ]
  },
  {
    "id": "hope",
    "q": "What do you most hope the Path gives the two of you?",
    "type": "single",
    "opts": [
      "Confidence we're right for each other",
      "Honest conversations we haven't had",
      "Preparation for marriage",
      "A stronger walk with God together"
    ]
  }
];

export const PATH_STEPS: PathStepMeta[] = [
  {
    "key": "us",
    "name": "Us",
    "glyph": "g-us",
    "verse": "Two are better than one, because they have a good reward for their labour.",
    "ref": "Ecclesiastes 4:9",
    "frame": "How the two of you are doing, and what keeps you close.",
    "mechanic": "guess"
  },
  {
    "key": "conflict",
    "name": "Conflict",
    "glyph": "g-conflict",
    "verse": "A soft answer turns away wrath, but a harsh word stirs up anger.",
    "ref": "Proverbs 15:1",
    "frame": "How you argue, when you stop, and how you make up.",
    "mechanic": "guess"
  },
  {
    "key": "going",
    "name": "Where this is going",
    "glyph": "g-going",
    "verse": "Can two walk together, unless they are agreed?",
    "ref": "Amos 3:3",
    "frame": "What each of you hopes this becomes, and how soon.",
    "mechanic": "guess"
  },
  {
    "key": "faith",
    "name": "Faith",
    "glyph": "g-faith",
    "verse": "As for me and my house, we will serve the Lord.",
    "ref": "Joshua 24:15",
    "frame": "Church, prayer, and following God together.",
    "mechanic": "guess"
  },
  {
    "key": "beliefs",
    "name": "Beliefs",
    "glyph": "g-beliefs",
    "verse": "Test all things, and hold firmly that which is good.",
    "ref": "1 Thessalonians 5:21",
    "frame": "What you each believe, and what has shaped it.",
    "mechanic": "guess"
  },
  {
    "key": "family",
    "name": "Family",
    "glyph": "g-family",
    "verse": "Therefore shall a man leave his father and his mother, and shall cleave unto his wife: and they shall be one flesh.",
    "ref": "Genesis 2:24",
    "frame": "The families you came from, and how close they will be.",
    "mechanic": "guess"
  },
  {
    "key": "money",
    "name": "Money",
    "glyph": "g-money",
    "verse": "For where your treasure is, there will your heart be also.",
    "ref": "Matthew 6:21",
    "frame": "Earning, spending, saving and giving, and who decides.",
    "mechanic": "guess"
  },
  {
    "key": "roles",
    "name": "Roles",
    "glyph": "g-roles",
    "verse": "Submitting yourselves one to another in the fear of God.",
    "ref": "Ephesians 5:21",
    "frame": "Who does what, and how you make decisions.",
    "mechanic": "guess"
  },
  {
    "key": "home",
    "name": "Home",
    "glyph": "g-home",
    "verse": "Unless the Lord builds the house, they labour in vain who build it.",
    "ref": "Psalm 127:1",
    "frame": "Where you live, how you live, and who looks after it.",
    "mechanic": "guess"
  },
  {
    "key": "children",
    "name": "Children",
    "glyph": "g-children",
    "verse": "Behold, children are a heritage of the Lord.",
    "ref": "Psalm 127:3",
    "frame": "Whether you want them, when, and what you would do if it isn’t easy.",
    "mechanic": "guess"
  },
  {
    "key": "raising",
    "name": "Raising children",
    "glyph": "g-raising",
    "verse": "Train up a child in the way he should go, and when he is old he will not depart from it.",
    "ref": "Proverbs 22:6",
    "frame": "How you want to bring them up.",
    "mechanic": "guess"
  },
  {
    "key": "big-issues",
    "name": "Big issues",
    "glyph": "g-big-issues",
    "verse": "Speaking the truth in love, we will grow up in all things into him.",
    "ref": "Ephesians 4:15",
    "frame": "Subjects Christians often disagree on. Say what you really think.",
    "mechanic": "guess"
  },
  {
    "key": "trust",
    "name": "Trust",
    "glyph": "g-trust",
    "verse": "Love bears all things, believes all things, hopes all things, endures all things.",
    "ref": "1 Corinthians 13:7",
    "frame": "What being faithful means to you, and what builds trust.",
    "mechanic": "guess"
  },
  {
    "key": "sex",
    "name": "Sex",
    "glyph": "g-sex",
    "verse": "Many waters cannot quench love, neither can the floods drown it.",
    "ref": "Song of Solomon 8:7",
    "frame": "What you believe, what you hope for, and what is hard to say.",
    "mechanic": "guess"
  },
  {
    "key": "sharing",
    "name": "Things to share",
    "glyph": "g-sharing",
    "verse": "He heals the broken-hearted, and binds up their wounds.",
    "ref": "Psalm 147:3",
    "frame": "Things to tell each other. Nothing here is scored or guessed, and you can pass on any of them.",
    "mechanic": "noguess"
  },
  {
    "key": "ready",
    "name": "Getting ready",
    "glyph": "g-ready",
    "verse": "Commit your way to the Lord; trust also in him, and he will act.",
    "ref": "Psalm 37:5",
    "frame": "What is left to talk about before you marry.",
    "mechanic": "guess"
  },
  {
    "key": "future",
    "name": "The future",
    "glyph": "g-future",
    "verse": "A man’s heart plans his way, but the Lord directs his steps.",
    "ref": "Proverbs 16:9",
    "frame": "Where you hope to be, years from now.",
    "mechanic": "guess"
  },
  {
    "key": "lookout",
    "name": "The Lookout",
    "glyph": "g-lookout",
    "verse": "Your word is a lamp to my feet, and a light to my path.",
    "ref": "Psalm 119:105",
    "frame": "Turn around. You have walked the whole path.",
    "mechanic": "finale"
  }
];

/** Each stage's steps, in order. The Lookout comes after the last one. */
export const PATHS: Record<PathStage, PathStepSpec[]> = {
  "relationship": [
    {
      "key": "conflict",
      "qids": [
        "CONF-050",
        "CONF-016",
        "NEW-025",
        "CONF-034",
        "NEW-028",
        "NEW-030",
        "NEW-031"
      ],
      "bonus": "NEW-041"
    },
    {
      "key": "going",
      "qids": [
        "US-034",
        "US-062",
        "US-063",
        "US-061",
        "US-067",
        "US-071",
        "DEAL-004"
      ],
      "bonus": "NEW-156"
    },
    {
      "key": "faith",
      "qids": [
        "FAITH-040",
        "FAITH-024",
        "NEW-045",
        "NEW-050",
        "FAITH-004",
        "FAITH-003",
        "FAITH-018"
      ],
      "bonus": "NEW-054"
    },
    {
      "key": "beliefs",
      "qids": [
        "THEO-011",
        "THEO-013",
        "THEO-016",
        "THEO-020",
        "THEO-022",
        "THEO-026",
        "NEW-060"
      ],
      "bonus": "NEW-063"
    },
    {
      "key": "family",
      "qids": [
        "INLAW-006",
        "INLAW-023",
        "INLAW-027",
        "INLAW-025",
        "INLAW-012",
        "INLAW-021",
        "INLAW-029"
      ],
      "bonus": "NEW-089"
    },
    {
      "key": "money",
      "qids": [
        "NEW-016",
        "FIN-026",
        "NEW-002",
        "NEW-003",
        "NEW-004",
        "FIN-019",
        "FIN-036"
      ],
      "bonus": "FIN-038"
    },
    {
      "key": "roles",
      "qids": [
        "FAITH-051",
        "ROLE-020",
        "ROLE-021",
        "ROLE-024",
        "ROLE-026",
        "ROLE-027",
        "ROLE-017"
      ],
      "bonus": "NEW-099"
    },
    {
      "key": "children",
      "qids": [
        "FAM-011",
        "FAM-001",
        "FAM-014",
        "FAM-016",
        "FAM-020",
        "FAM-017",
        "FAM-023"
      ],
      "bonus": "NEW-115"
    },
    {
      "key": "big-issues",
      "qids": [
        "VAL-015",
        "VAL-020",
        "VAL-026",
        "VAL-036",
        "VAL-033",
        "VAL-039",
        "VAL-019"
      ],
      "bonus": "NEW-128"
    },
    {
      "key": "trust",
      "qids": [
        "LOYAL-009",
        "LOYAL-023",
        "LOYAL-011",
        "LOYAL-022",
        "LOYAL-005",
        "LOYAL-025",
        "DEAL-027"
      ],
      "bonus": "NEW-136"
    },
    {
      "key": "sex",
      "qids": [
        "INT-012",
        "INT-026",
        "INT-029",
        "INT-031",
        "INT-032",
        "INT-037",
        "INT-034"
      ],
      "bonus": "NEW-141"
    },
    {
      "key": "sharing",
      "qids": [
        "NEW-147",
        "PAST-021",
        "PAST-022",
        "PAST-031",
        "PAST-029",
        "HEALTH-005",
        "PAST-033"
      ],
      "bonus": "PAST-018"
    }
  ],
  "engaged": [
    {
      "key": "conflict",
      "qids": [
        "CONF-002",
        "NEW-025",
        "NEW-027",
        "CONF-054",
        "NEW-033",
        "NEW-034",
        "NEW-036"
      ],
      "bonus": "NEW-042"
    },
    {
      "key": "faith",
      "qids": [
        "NEW-052",
        "NEW-045",
        "NEW-048",
        "FAITH-004",
        "FAITH-046",
        "FAITH-048",
        "FAITH-017"
      ],
      "bonus": "FAITH-012"
    },
    {
      "key": "beliefs",
      "qids": [
        "THEO-012",
        "THEO-013",
        "THEO-017",
        "THEO-021",
        "THEO-027",
        "THEO-019",
        "THEO-014"
      ],
      "bonus": "NEW-064"
    },
    {
      "key": "family",
      "qids": [
        "INLAW-024",
        "INLAW-010",
        "INLAW-017",
        "INLAW-016",
        "INLAW-009",
        "INLAW-028",
        "INLAW-027"
      ],
      "bonus": "NEW-090"
    },
    {
      "key": "money",
      "qids": [
        "FIN-018",
        "NEW-004",
        "NEW-003",
        "FIN-019",
        "NEW-006",
        "FIN-028",
        "FIN-036"
      ],
      "bonus": "NEW-013"
    },
    {
      "key": "roles",
      "qids": [
        "ROLE-023",
        "ROLE-024",
        "ROLE-025",
        "FAITH-037",
        "ROLE-013",
        "CAREER-012",
        "ROLE-015"
      ],
      "bonus": "NEW-100"
    },
    {
      "key": "home",
      "qids": [
        "HOME-006",
        "HOME-013",
        "HOME-012",
        "HOME-011",
        "HOME-010",
        "HOME-019",
        "HEALTH-017"
      ],
      "bonus": "NEW-109"
    },
    {
      "key": "children",
      "qids": [
        "FAM-001",
        "FAM-014",
        "FAM-016",
        "FAM-017",
        "FAM-018",
        "FAM-022",
        "FAM-025"
      ],
      "bonus": "NEW-116"
    },
    {
      "key": "raising",
      "qids": [
        "PAR-008",
        "NEW-120",
        "PAR-011",
        "PAR-013",
        "PAR-015",
        "PAR-018",
        "PAR-017"
      ],
      "bonus": "PAR-012"
    },
    {
      "key": "big-issues",
      "qids": [
        "VAL-036",
        "VAL-037",
        "VAL-038",
        "VAL-033",
        "VAL-034",
        "VAL-020",
        "VAL-021"
      ],
      "bonus": "NEW-129"
    },
    {
      "key": "trust",
      "qids": [
        "LOYAL-023",
        "LOYAL-024",
        "LOYAL-019",
        "LOYAL-005",
        "LOYAL-025",
        "LOYAL-027",
        "LOYAL-029"
      ],
      "bonus": "NEW-137"
    },
    {
      "key": "sex",
      "qids": [
        "INT-001",
        "INT-039",
        "INT-040",
        "INT-041",
        "INT-042",
        "INT-037",
        "INT-034"
      ],
      "bonus": "NEW-142"
    },
    {
      "key": "sharing",
      "qids": [
        "PAST-025",
        "PAST-022",
        "PAST-033",
        "HEALTH-005",
        "HEALTH-006",
        "PAST-026",
        "PAST-035"
      ],
      "bonus": "PAST-034"
    },
    {
      "key": "ready",
      "qids": [
        "US-076",
        "US-077",
        "NEW-161",
        "US-116",
        "US-119",
        "US-080",
        "US-114"
      ],
      "bonus": "US-004"
    }
  ],
  "married": [
    {
      "key": "us",
      "qids": [
        "NEW-167",
        "NEW-171",
        "CONF-041",
        "CONF-042",
        "US-102",
        "US-083",
        "US-104"
      ],
      "bonus": "US-058"
    },
    {
      "key": "conflict",
      "qids": [
        "NEW-024",
        "NEW-026",
        "NEW-025",
        "NEW-035",
        "CONF-034",
        "NOW-019",
        "NEW-034"
      ],
      "bonus": "NEW-043"
    },
    {
      "key": "faith",
      "qids": [
        "FAITH-047",
        "NEW-046",
        "NEW-045",
        "NEW-047",
        "FAITH-004",
        "NEW-049",
        "NEW-048"
      ],
      "bonus": "NEW-055"
    },
    {
      "key": "beliefs",
      "qids": [
        "NEW-062",
        "THEO-013",
        "THEO-021",
        "THEO-022",
        "THEO-027",
        "THEO-019",
        "THEO-017"
      ],
      "bonus": "NEW-065"
    },
    {
      "key": "family",
      "qids": [
        "INLAW-014",
        "NEW-086",
        "INLAW-010",
        "NEW-087",
        "INLAW-015",
        "INLAW-027",
        "INLAW-020"
      ],
      "bonus": "NEW-091"
    },
    {
      "key": "money",
      "qids": [
        "NEW-012",
        "NEW-008",
        "FIN-019",
        "NEW-005",
        "NEW-004",
        "NEW-007",
        "NEW-006"
      ],
      "bonus": "NEW-014"
    },
    {
      "key": "roles",
      "qids": [
        "NEW-096",
        "ROLE-013",
        "ROLE-014",
        "NEW-097",
        "ROLE-021",
        "NEW-098",
        "ROLE-025"
      ],
      "bonus": "NEW-101"
    },
    {
      "key": "home",
      "qids": [
        "NEW-107",
        "HOME-013",
        "NEW-108",
        "HOME-012",
        "HOME-011",
        "HEALTH-017",
        "HEALTH-014"
      ],
      "bonus": "NEW-110"
    },
    {
      "key": "children",
      "qids": [
        "NEW-114",
        "FAM-001",
        "FAM-022",
        "FAM-017",
        "FAM-020",
        "FAM-023",
        "FAM-025"
      ],
      "bonus": "NEW-117"
    },
    {
      "key": "raising",
      "qids": [
        "PAR-008",
        "PAR-013",
        "PAR-014",
        "PAR-015",
        "PAR-017",
        "PAR-020",
        "PAR-025"
      ],
      "bonus": "NEW-121"
    },
    {
      "key": "big-issues",
      "qids": [
        "VAL-015",
        "VAL-036",
        "VAL-034",
        "VAL-027",
        "VAL-023",
        "VAL-025",
        "VAL-020"
      ],
      "bonus": "NEW-130"
    },
    {
      "key": "trust",
      "qids": [
        "LOYAL-016",
        "LOYAL-022",
        "LOYAL-005",
        "LOYAL-020",
        "LOYAL-026",
        "LOYAL-027",
        "LOYAL-028"
      ],
      "bonus": "NEW-138"
    },
    {
      "key": "sex",
      "qids": [
        "INT-023",
        "INT-019",
        "INT-039",
        "INT-040",
        "INT-041",
        "INT-034",
        "INT-035"
      ],
      "bonus": "NEW-143"
    },
    {
      "key": "sharing",
      "qids": [
        "PAST-031",
        "PAST-030",
        "PAST-022",
        "HEALTH-005",
        "HEALTH-006",
        "PAST-001",
        "PAST-028"
      ],
      "bonus": "PAST-009"
    },
    {
      "key": "future",
      "qids": [
        "DREAM-017",
        "DREAM-008",
        "DREAM-020",
        "DREAM-011",
        "CAREER-009",
        "DREAM-021",
        "NEW-187"
      ],
      "bonus": "NEW-191"
    }
  ]
};
