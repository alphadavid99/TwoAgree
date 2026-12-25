# Question bank — single source of truth

The TwoAgree question bank lives here as plain JSON in the repo. There is **one**
bank and this is it. The old `.xlsx`/TSV workbook and the standalone HTML viewer
are retired — do not resurrect a second authoring surface.

## Files

| File | What it is |
| --- | --- |
| `questions.json` | Flat array, one object per question. **Edit this.** |
| `decks.json` | The 16 topics in display order: slug, name, colour, icon, stages, and their named parts (`parts: [{ name, qids }]`). |
| `path.json` | The path: each step's name, line, verse and drawing, plus the optional "what matters to you" questions. Which questions are in a step comes from `questions.json`. |

Everything the app renders is generated from these files: the bank into
`src/data/questions.generated.ts` by `scripts/build-questions.mjs`, the path into
`src/data/path.generated.ts` by `scripts/build-path.mjs` (each also writes a copy
for the Cloud Functions). The app imports
the bank through `src/lib/questions.ts`, which just re-exports the generated file.

## Question shape

```jsonc
{
  "id": "HOME-001",            // never reused, never renamed: answers are stored by it
  "deck": "everyday-life",     // topic slug from decks.json
  "type": "mc",                // "scale" | "mc" | "rank" | "open"
  "q": "...",                  // at most 100 characters; {P} is the partner's name
  "opts": ["...", "..."],      // mc / rank only. Answers are positions: never reorder
  "lo": "...", "hi": "...",    // scale only (endpoint labels), with optional "steps"
  "depth": 3,                  // 1-5, how deep it goes
  "store": "in-the-home",      // the deck it was in before Dec 2026, where its answers are kept. Never change it
  "stages": ["friends", "relationship", "engaged", "married"],  // who is asked it
  "stageWording": { "friends": { "q": "...", "opts": ["..."] } }, // other words, same choices in the same order
  "kinds": ["know", "agree"],  // a "disclosure" is something to share: never scored, never guessed
  "agreementMatters": true,    // counts towards the Agree score
  "guessable": true,           // you guess each other's answer
  "qGuess": "...",             // the guess screen's wording, about {P}
  "checkIn": true,             // about today: can be answered again after 90 days
  "showIf": "hasChildren",     // only asked if the couple have said so
  "riskOpts": [3],             // both choosing this is still worth talking about
  "notYet": true,              // offers "Not yet", which is never scored
  "who": true,                 // mc only: opts[0]/[1] are "{A}"/"{B}", your two names
  "format": "spectrum",        // scale only: answered in three steps (you, your partner, how your partner sees you). "spectrum" has two ends; "rating" runs 1 to 5
  "mirror": true,              // scale only: the ends are the two of you
  "followsId": "FIN-020",      // a follow-up, asked straight after this question
  "path": { "relationship": { "step": "Money", "place": 3 } }, // 1-7, or "bonus" (open, unscored, last)
  "retired": true, "replacedBy": "NEW-001"  // no longer asked; kept to name old answers
}
```

Check `scripts/build-questions.mjs` for the exact list of fields and checks: it
is what decides, and it names the question it stops on.

`open` questions have no `opts`/`lo`/`hi`. `mc`/`rank` need ≥2 `opts`. `scale`
needs `lo`+`hi`.

## Commands

```bash
npm run build:questions        # validate + regenerate the typed bank
node scripts/build-questions.mjs --check   # validate + fail if the generated file is stale
```

`--check` runs automatically before `npm run build` and `npm test` (`prebuild` /
`pretest`), so an invalid or un-regenerated bank fails CI instead of shipping.

Validation fails loudly and names the offending ID.

## Adding questions

Add the new objects to `questions.json`, put each ID in a part in `decks.json`,
and run `npm run build:questions` (and `npm run build:path` if it is in a path
step). To stop asking a question, mark it `retired`; never delete it.
