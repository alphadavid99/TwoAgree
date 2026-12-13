# Illustration brief

The brief for TwoAgree's first set of illustrations. Dave generates the images in Higgsfield; a later session wires them in. Audit and decisions behind this: the session of 2 to 3 Dec 2026.

## Decided

- **Direction:** paper cut. **Model:** GPT Image 2.6 for the whole set. Do not mix models.
- **Style reference:** the Welcome gate, saved at `docs/illustration/reference-welcome-gate.webp`. Attach it to every generation from picture 2 onward.
- **No people or figures anywhere.** Objects and places only. No text, no scripture, no religious symbols, no brand mark.
- **Nine pictures, three kinds of placement** (taken from how Liven, Ahead, Fiverr and Flo do it):
  1. The scene is the screen: Welcome.
  2. The controls stand in the picture: the Path.
  3. A small object with no frame: the stage picker and the Home invite card.
- **No art** on question, guess and disclosure screens, the reveal and its result card, results and scores, Waiting and Ready to open (the two discs are the picture), sign-up and account screens, or the ten old Path landmarks.
- **One variant each.** The app has no dark theme (`color-scheme: light`), so there are no dark versions.

## Chosen set (3 Dec 2026)

All nine are generated and Dave has picked one option for each. The other option's prompt stays below for the record.

| # | Picture | Chosen | Note |
|---|---|---|---|
| 1 | Welcome gate | the gate | Style reference. |
| 2 | Dating hill | A, picnic under the tree | |
| 3 | Engaged hill | A, house frame | |
| 4 | Married hill | B, home in the morning | Dusk was much darker than the set. |
| 5 | Friends object | B, bench, two cups, rucksack | The bicycles read a little like a couple. |
| 6 | Dating object | A, rug and cups | Came out 4:3: crop square. |
| 7 | Engaged object | A, house frame | Regenerated without the sun; it now has a lit lantern on the post. Came out 4:3: crop square. |
| 8 | Married object | A, lit home | |
| 9 | Home invite | A, two lanterns | |

Each stage's object matches its hill (picnic, house frame, home). The originals are in `docs/illustration/source/`, named as in the asset spec.

## Not built yet

Pictures 2 to 8 are for screens that do not exist. Friends is not a stage in the code (`OnbStage` is dating / engaged / married; `Stage` adds blended), and the four-stage picker, the Road and stage change are items 11, 13 and 15 of `docs/split/DECISIONS.md`. Only Welcome (1) and the Home lamps (9) can ship today. File names use the code's stage keys: `dating` is In a relationship.

## Style lock

This paragraph and the palette are written out in full inside every prompt below. They describe the reference as it was actually drawn; the hex values were sampled from it.

> Style: flat paper-cut illustration. Every form is a clean, solid, flat shape with crisp edges and rounded corners, like layers of matte cut paper stacked on top of each other. There are no outlines and no gradients inside shapes. Each layer casts a very faint, soft shadow on the layer behind it, and the paper has a barely visible fine grain. The only glow is a soft round halo around the sun and around lit lanterns and windows. Shapes are simple, rounded and generous, with very little detail; slatted wood is shown as a few plain bars. Light is soft, even dawn light with no hard cast shadows.

| Role | Hex | Nearest app token |
|---|---|---|
| Sky, top | `#FFF0E5` | `--scene-sky-top` `#FDF6EC` |
| Sky, horizon | `#FBDDE3` | `--scene-sky-bot` `#F9E6E6` |
| Sun | `#F9CE7D` | `--scene-sun` `#F9DFA6` |
| Far hills | `#F1CDD7` | `--scene-hill-far` `#EED3DC` |
| Middle hills | `#E1A3B6` | `--scene-hill-mid` `#DFB6C6` |
| Foreground claret | `#5C213C` | `--scene-hill-near` `#4A2138` |
| Road, pale paper | `#FDE8CF` | `--scene-road` `#F8EBD2` |
| Wood | `#9B6149` | `--scene-wood` `#7A4A3A` |
| Lantern and window light | `#F6C46B` | `--scene-lamp` `#F6C46B` |
| Foliage | `#A8B994` | `--scene-leaf` `#A9BC9A` |

The model drew a little pinker and brighter than the tokens. That is fine for the art, but any app colour that has to meet a picture edge (see Integration) must be taken from the finished file, not from the old token.

## How to keep the set consistent

1. Paste each prompt whole. Never trim the style or palette sentences.
2. Attach the reference every time. Where a prompt asks for two references, attach both, style reference first.
3. Generate in this order: 2, 3, 4, then 5 to 8, then 9. Each hill builds on the one before.
4. Pick the hill option first, then the object option that pairs with it.
5. If a result drifts (outlines appear, colours shift, detail creeps in), do not fix it by editing the prompt. Regenerate against the reference until one matches.
6. Judge every candidate next to the reference, side by side, before accepting it.

## The pictures

Each picture has two composition options in the same style. Generate both, keep one.

### 1. Welcome gate (done)

- **Slot:** Welcome, `src/screens/Onboarding.tsx`. The picture is the whole screen, replacing the waves on this screen only. Also the invite landing screen if wanted.
- **Subject:** an open gate at the start of a road at dawn, a lit lantern on each post.
- **Aspect ratio:** 9:16. Phones are taller (about 9:19.5), so the picture is shown with `object-fit: cover`, anchored to the bottom, and the sides crop by about 9 percent each. The gate sits well inside that.
- **Export:** 1080 x 1920 and 540 x 960. **Background:** solid. **Variant:** light only.
- **Prompt used** (GPT Image 2.6, no reference attached):

```text
A tall illustration of an open wooden garden gate standing at the start of a pale cream road, at dawn, in soft rolling hills. The gate has two posts joined by a simple curved arch, both leaves swung open, and a small lit lantern glowing on each post. The road rises from the bottom centre of the picture, passes through the gate and continues over the hills toward a low, soft sun. Composition: portrait, 9:16. The gate sits in the centre, slightly below the middle. The upper 40 percent is calm, empty dawn sky with no objects, because text will be placed there. The lowest fifth is one dark hill in deep claret running the full width, plain and uncluttered, because a button will be placed there. Three layers of hills in total: palest furthest away, darkest nearest. Style: flat paper-cut illustration. Every form is a clean, solid, flat shape with crisp edges and rounded corners, like layers of matte cut paper stacked on top of each other. There are no outlines and no gradients inside shapes. Each layer casts a very faint, soft shadow on the layer behind it, and the paper has a barely visible fine grain. The only glow is a soft round halo around the sun and around lit lanterns and windows. Shapes are simple, rounded and generous, with very little detail; slatted wood is shown as a few plain bars. Light is soft, even dawn light with no hard cast shadows. Use only this palette: sky from warm cream #FFF0E5 at the top down to pale pink #FBDDE3 at the horizon; sun #F9CE7D; far hills pale pink #F1CDD7; middle hills rose pink #E1A3B6; darkest foreground deep claret #5C213C; road and pale paper cream #FDE8CF; wood warm brown #9B6149; lantern and window light #F6C46B; foliage sage green #A8B994 with small touches of rose #E1A3B6. No other colours, no pure black, no bright white. There are no people, no animals and no figures of any kind. There is no text, no lettering, no numbers, no logo and no religious symbols anywhere in the image. The mood is calm, warm, hopeful and quiet. Fill the whole frame edge to edge with no border, no frame and no rounded corners. High resolution, 2K.
```

One thing to check on the next pictures: the model added sage bushes with rose centres either side of the gate. They are in keeping, so the palette above allows them.

### 2. In a relationship: the hill

- **Slot:** Top of the Path for the In a relationship stage (the Road header), and that stage's step arrival header.
- **Composition:** landscape scene, subject right of centre on the middle hill, empty sky upper left for the title, a plain empty hill across the bottom quarter. **No road in the picture:** the app draws the road and the steps over it.
- **Aspect ratio:** 4:3 (the slot is about 390 x 300, so no crop on phones; on wide columns crop a little off the top).
- **Export:** 1200 x 900 and 600 x 450, as `stage-dating-hill`. **Background:** Solid: the picture is its own sky and hills. **Variant:** light only.
- **Attach:** the Welcome gate reference.

**A. Picnic under a young tree**

```text
A wide illustration of a quiet hilltop at dawn with a young, slender tree. Beside the tree a picnic rug is spread on the grass with two cups and a small basket on it. Match the attached reference image exactly for shape language, paper-cut layering, soft layer shadows, paper grain, level of detail and colour. It must look like another page from the same picture book by the same hand. Style: flat paper-cut illustration. Every form is a clean, solid, flat shape with crisp edges and rounded corners, like layers of matte cut paper stacked on top of each other. There are no outlines and no gradients inside shapes. Each layer casts a very faint, soft shadow on the layer behind it, and the paper has a barely visible fine grain. The only glow is a soft round halo around the sun and around lit lanterns and windows. Shapes are simple, rounded and generous, with very little detail; slatted wood is shown as a few plain bars. Light is soft, even dawn light with no hard cast shadows. Use only this palette: sky from warm cream #FFF0E5 at the top down to pale pink #FBDDE3 at the horizon; sun #F9CE7D; far hills pale pink #F1CDD7; middle hills rose pink #E1A3B6; darkest foreground deep claret #5C213C; road and pale paper cream #FDE8CF; wood warm brown #9B6149; lantern and window light #F6C46B; foliage sage green #A8B994 with small touches of rose #E1A3B6. No other colours, no pure black, no bright white. There are no people, no animals and no figures of any kind. There is no text, no lettering, no numbers, no logo and no religious symbols anywhere in the image. The mood is calm, warm, hopeful and quiet. Composition: landscape, 4:3. Soft rolling hills in three layers, palest furthest away. The subject stands on the crest of the middle hill, right of centre, with its base about two thirds of the way down the picture. The upper left third is calm, empty sky with no objects, because a title will be placed there. A low soft sun sits behind the subject. The lowest quarter of the picture is one plain, empty hill in rose pink #E1A3B6 running the full width, with nothing on it. There is no road or path anywhere in the picture, because the app draws its own road over it. Fill the whole frame edge to edge with no border, no frame and no rounded corners. High resolution, 2K.
```

**B. Two chairs and the view**

```text
A wide illustration of a quiet hilltop at dawn with a young, slender tree. Beside the tree two simple folding chairs stand side by side facing the sunrise, with a flask and two cups on the ground between them. Match the attached reference image exactly for shape language, paper-cut layering, soft layer shadows, paper grain, level of detail and colour. It must look like another page from the same picture book by the same hand. Style: flat paper-cut illustration. Every form is a clean, solid, flat shape with crisp edges and rounded corners, like layers of matte cut paper stacked on top of each other. There are no outlines and no gradients inside shapes. Each layer casts a very faint, soft shadow on the layer behind it, and the paper has a barely visible fine grain. The only glow is a soft round halo around the sun and around lit lanterns and windows. Shapes are simple, rounded and generous, with very little detail; slatted wood is shown as a few plain bars. Light is soft, even dawn light with no hard cast shadows. Use only this palette: sky from warm cream #FFF0E5 at the top down to pale pink #FBDDE3 at the horizon; sun #F9CE7D; far hills pale pink #F1CDD7; middle hills rose pink #E1A3B6; darkest foreground deep claret #5C213C; road and pale paper cream #FDE8CF; wood warm brown #9B6149; lantern and window light #F6C46B; foliage sage green #A8B994 with small touches of rose #E1A3B6. No other colours, no pure black, no bright white. There are no people, no animals and no figures of any kind. There is no text, no lettering, no numbers, no logo and no religious symbols anywhere in the image. The mood is calm, warm, hopeful and quiet. Composition: landscape, 4:3. Soft rolling hills in three layers, palest furthest away. The subject stands on the crest of the middle hill, right of centre, with its base about two thirds of the way down the picture. The upper left third is calm, empty sky with no objects, because a title will be placed there. A low soft sun sits behind the subject. The lowest quarter of the picture is one plain, empty hill in rose pink #E1A3B6 running the full width, with nothing on it. There is no road or path anywhere in the picture, because the app draws its own road over it. Fill the whole frame edge to edge with no border, no frame and no rounded corners. High resolution, 2K.
```

### 3. Engaged: the hill

- **Slot:** Top of the Path for the Engaged stage, and that stage's step arrival header.
- **Composition:** landscape scene, subject right of centre on the middle hill, empty sky upper left for the title, a plain empty hill across the bottom quarter. **No road in the picture:** the app draws the road and the steps over it.
- **Aspect ratio:** 4:3.
- **Export:** 1200 x 900 and 600 x 450, as `stage-engaged-hill`. **Background:** Solid. **Variant:** light only.
- **Attach:** the Welcome gate reference first and your chosen In a relationship hill second, so it is the same hill.

**A. The house frame**

```text
A wide illustration of the same quiet hilltop at dawn. Beside the tree the bare timber frame of a small house is going up: upright posts, a cross beam and a pitched roof outline with no walls yet. A ladder leans against the frame and two paint tins sit on the ground. Two reference images are attached. Match the first for style: shape language, paper-cut layering, soft layer shadows, paper grain, level of detail and colour. The second shows the same hill at an earlier time: keep the same hill shapes, the same horizon and the same tree position, with the tree now a little taller and fuller. Style: flat paper-cut illustration. Every form is a clean, solid, flat shape with crisp edges and rounded corners, like layers of matte cut paper stacked on top of each other. There are no outlines and no gradients inside shapes. Each layer casts a very faint, soft shadow on the layer behind it, and the paper has a barely visible fine grain. The only glow is a soft round halo around the sun and around lit lanterns and windows. Shapes are simple, rounded and generous, with very little detail; slatted wood is shown as a few plain bars. Light is soft, even dawn light with no hard cast shadows. Use only this palette: sky from warm cream #FFF0E5 at the top down to pale pink #FBDDE3 at the horizon; sun #F9CE7D; far hills pale pink #F1CDD7; middle hills rose pink #E1A3B6; darkest foreground deep claret #5C213C; road and pale paper cream #FDE8CF; wood warm brown #9B6149; lantern and window light #F6C46B; foliage sage green #A8B994 with small touches of rose #E1A3B6. No other colours, no pure black, no bright white. There are no people, no animals and no figures of any kind. There is no text, no lettering, no numbers, no logo and no religious symbols anywhere in the image. The mood is calm, warm, hopeful and quiet. Composition: landscape, 4:3. Soft rolling hills in three layers, palest furthest away. The subject stands on the crest of the middle hill, right of centre, with its base about two thirds of the way down the picture. The upper left third is calm, empty sky with no objects, because a title will be placed there. A low soft sun sits behind the subject. The lowest quarter of the picture is one plain, empty hill in rose pink #E1A3B6 running the full width, with nothing on it. There is no road or path anywhere in the picture, because the app draws its own road over it. Fill the whole frame edge to edge with no border, no frame and no rounded corners. High resolution, 2K.
```

**B. The first doorway**

```text
A wide illustration of the same quiet hilltop at dawn. Beside the tree a low wall marks out the outline of a small house, and a single timber door frame stands finished with its door ajar. A wheelbarrow and a neat stack of planks wait next to it. Two reference images are attached. Match the first for style: shape language, paper-cut layering, soft layer shadows, paper grain, level of detail and colour. The second shows the same hill at an earlier time: keep the same hill shapes, the same horizon and the same tree position, with the tree now a little taller and fuller. Style: flat paper-cut illustration. Every form is a clean, solid, flat shape with crisp edges and rounded corners, like layers of matte cut paper stacked on top of each other. There are no outlines and no gradients inside shapes. Each layer casts a very faint, soft shadow on the layer behind it, and the paper has a barely visible fine grain. The only glow is a soft round halo around the sun and around lit lanterns and windows. Shapes are simple, rounded and generous, with very little detail; slatted wood is shown as a few plain bars. Light is soft, even dawn light with no hard cast shadows. Use only this palette: sky from warm cream #FFF0E5 at the top down to pale pink #FBDDE3 at the horizon; sun #F9CE7D; far hills pale pink #F1CDD7; middle hills rose pink #E1A3B6; darkest foreground deep claret #5C213C; road and pale paper cream #FDE8CF; wood warm brown #9B6149; lantern and window light #F6C46B; foliage sage green #A8B994 with small touches of rose #E1A3B6. No other colours, no pure black, no bright white. There are no people, no animals and no figures of any kind. There is no text, no lettering, no numbers, no logo and no religious symbols anywhere in the image. The mood is calm, warm, hopeful and quiet. Composition: landscape, 4:3. Soft rolling hills in three layers, palest furthest away. The subject stands on the crest of the middle hill, right of centre, with its base about two thirds of the way down the picture. The upper left third is calm, empty sky with no objects, because a title will be placed there. A low soft sun sits behind the subject. The lowest quarter of the picture is one plain, empty hill in rose pink #E1A3B6 running the full width, with nothing on it. There is no road or path anywhere in the picture, because the app draws its own road over it. Fill the whole frame edge to edge with no border, no frame and no rounded corners. High resolution, 2K.
```

### 4. Married: the hill

- **Slot:** Top of the Path for the Married stage, and that stage's step arrival header.
- **Composition:** landscape scene, subject right of centre on the middle hill, empty sky upper left for the title, a plain empty hill across the bottom quarter. **No road in the picture:** the app draws the road and the steps over it.
- **Aspect ratio:** 4:3.
- **Export:** 1200 x 900 and 600 x 450, as `stage-married-hill`. **Background:** Solid. **Variant:** light only.
- **Attach:** the Welcome gate reference first and your chosen Engaged hill second.

**A. Home at dusk**

```text
A wide illustration of the same quiet hilltop at dusk. The small house is finished, with a pitched claret roof, and its two windows and open door glow with warm light. Two chairs sit on the porch. The sun has just set behind the house. Two reference images are attached. Match the first for style: shape language, paper-cut layering, soft layer shadows, paper grain, level of detail, but use the dusk palette given below, not the reference's dawn colours. The second shows the same hill at an earlier time: keep the same hill shapes, the same horizon and the same tree position, with the tree now fully grown with a broad round crown. Style: flat paper-cut illustration. Every form is a clean, solid, flat shape with crisp edges and rounded corners, like layers of matte cut paper stacked on top of each other. There are no outlines and no gradients inside shapes. Each layer casts a very faint, soft shadow on the layer behind it, and the paper has a barely visible fine grain. The only glow is a soft round halo around the sun and around lit lanterns and windows. Shapes are simple, rounded and generous, with very little detail; slatted wood is shown as a few plain bars. Light is soft, even dusk light with no hard cast shadows. Use only this palette: dusk sky from deep plum #5C2E45 at the top down to warm peach #F4CCA6 at the horizon; far hills dusty mauve #B98DA3; middle hills deeper mauve #8E6A7D; darkest foreground deep claret #5C213C; pale paper cream #FDE8CF; wood warm brown #9B6149; lantern and window light #F6C46B; foliage muted sage #8FA780. No other colours, no pure black, no bright white. There are no people, no animals and no figures of any kind. There is no text, no lettering, no numbers, no logo and no religious symbols anywhere in the image. The mood is calm, warm, hopeful and quiet. Composition: landscape, 4:3. Soft rolling hills in three layers, palest furthest away. The subject stands on the crest of the middle hill, right of centre, with its base about two thirds of the way down the picture. The upper left third is calm, empty sky with no objects, because a title will be placed there. A low soft sun sits behind the subject. The lowest quarter of the picture is one plain, empty hill in rose pink #E1A3B6 running the full width, with nothing on it. There is no road or path anywhere in the picture, because the app draws its own road over it. Fill the whole frame edge to edge with no border, no frame and no rounded corners. High resolution, 2K.
```

This is the only dusk picture in the set, so it is darker than the rest. Choose B if you want all three hills in the same light.

**B. Home in the morning**

```text
A wide illustration of the same quiet hilltop on a bright early morning. The small house is finished, with a pitched claret roof, its door standing open and two cups on the doorstep. A small garden bed grows beside it and a washing line with plain cloths runs from the house to the tree. Two reference images are attached. Match the first for style: shape language, paper-cut layering, soft layer shadows, paper grain, level of detail and colour. The second shows the same hill at an earlier time: keep the same hill shapes, the same horizon and the same tree position, with the tree now fully grown with a broad round crown. Style: flat paper-cut illustration. Every form is a clean, solid, flat shape with crisp edges and rounded corners, like layers of matte cut paper stacked on top of each other. There are no outlines and no gradients inside shapes. Each layer casts a very faint, soft shadow on the layer behind it, and the paper has a barely visible fine grain. The only glow is a soft round halo around the sun and around lit lanterns and windows. Shapes are simple, rounded and generous, with very little detail; slatted wood is shown as a few plain bars. Light is soft, even dawn light with no hard cast shadows. Use only this palette: sky from warm cream #FFF0E5 at the top down to pale pink #FBDDE3 at the horizon; sun #F9CE7D; far hills pale pink #F1CDD7; middle hills rose pink #E1A3B6; darkest foreground deep claret #5C213C; road and pale paper cream #FDE8CF; wood warm brown #9B6149; lantern and window light #F6C46B; foliage sage green #A8B994 with small touches of rose #E1A3B6. No other colours, no pure black, no bright white. There are no people, no animals and no figures of any kind. There is no text, no lettering, no numbers, no logo and no religious symbols anywhere in the image. The mood is calm, warm, hopeful and quiet. Composition: landscape, 4:3. Soft rolling hills in three layers, palest furthest away. The subject stands on the crest of the middle hill, right of centre, with its base about two thirds of the way down the picture. The upper left third is calm, empty sky with no objects, because a title will be placed there. A low soft sun sits behind the subject. The lowest quarter of the picture is one plain, empty hill in rose pink #E1A3B6 running the full width, with nothing on it. There is no road or path anywhere in the picture, because the app draws its own road over it. Fill the whole frame edge to edge with no border, no frame and no rounded corners. High resolution, 2K.
```

### 5. Friends: the object

- **Slot:** Friends card in the stage picker; later the Know home for friends. Shown at 110 to 150 px wide inside a white card, on a soft blush disc that the app draws.
- **Composition:** one small group of objects, centred, nothing around it.
- **Aspect ratio:** 1:1, no crop.
- **Export:** 480 x 480 and 240 x 240, as `stage-friends-object`. **Background:** transparent. **Variant:** light only.
- **Attach:** the Welcome gate reference.

**A. Two bicycles**

```text
A small illustration of two simple bicycles leaning against each other. Match the attached reference image exactly for shape language, paper-cut layering, soft layer shadows, paper grain, level of detail and colour. It must look like another page from the same picture book by the same hand. Style: flat paper-cut illustration. Every form is a clean, solid, flat shape with crisp edges and rounded corners, like layers of matte cut paper stacked on top of each other. There are no outlines and no gradients inside shapes. Each layer casts a very faint, soft shadow on the layer behind it, and the paper has a barely visible fine grain. The only glow is a soft round halo around the sun and around lit lanterns and windows. Shapes are simple, rounded and generous, with very little detail; slatted wood is shown as a few plain bars. Light is soft, even dawn light with no hard cast shadows. Use only this palette: sky from warm cream #FFF0E5 at the top down to pale pink #FBDDE3 at the horizon; sun #F9CE7D; far hills pale pink #F1CDD7; middle hills rose pink #E1A3B6; darkest foreground deep claret #5C213C; road and pale paper cream #FDE8CF; wood warm brown #9B6149; lantern and window light #F6C46B; foliage sage green #A8B994 with small touches of rose #E1A3B6. No other colours, no pure black, no bright white. There are no people, no animals and no figures of any kind. There is no text, no lettering, no numbers, no logo and no religious symbols anywhere in the image. The mood is calm, warm, hopeful and quiet. Composition: square, 1:1. One small group of objects, centred, filling about two thirds of the frame, seen straight on at eye level, resting on a small flat oval of rose pink #E1A3B6 ground. Nothing else in the picture: no sky, no hills, no scenery. Transparent background. High resolution, 2K.
```

**B. Bench, two cups, a rucksack**

```text
A small illustration of a plain wooden bench with two takeaway cups and a small rucksack sitting on it. Match the attached reference image exactly for shape language, paper-cut layering, soft layer shadows, paper grain, level of detail and colour. It must look like another page from the same picture book by the same hand. Style: flat paper-cut illustration. Every form is a clean, solid, flat shape with crisp edges and rounded corners, like layers of matte cut paper stacked on top of each other. There are no outlines and no gradients inside shapes. Each layer casts a very faint, soft shadow on the layer behind it, and the paper has a barely visible fine grain. The only glow is a soft round halo around the sun and around lit lanterns and windows. Shapes are simple, rounded and generous, with very little detail; slatted wood is shown as a few plain bars. Light is soft, even dawn light with no hard cast shadows. Use only this palette: sky from warm cream #FFF0E5 at the top down to pale pink #FBDDE3 at the horizon; sun #F9CE7D; far hills pale pink #F1CDD7; middle hills rose pink #E1A3B6; darkest foreground deep claret #5C213C; road and pale paper cream #FDE8CF; wood warm brown #9B6149; lantern and window light #F6C46B; foliage sage green #A8B994 with small touches of rose #E1A3B6. No other colours, no pure black, no bright white. There are no people, no animals and no figures of any kind. There is no text, no lettering, no numbers, no logo and no religious symbols anywhere in the image. The mood is calm, warm, hopeful and quiet. Composition: square, 1:1. One small group of objects, centred, filling about two thirds of the frame, seen straight on at eye level, resting on a small flat oval of rose pink #E1A3B6 ground. Nothing else in the picture: no sky, no hills, no scenery. Transparent background. High resolution, 2K.
```

### 6. In a relationship: the object

- **Slot:** In a relationship card in the stage picker. Shown at 110 to 150 px wide inside a white card, on a soft blush disc that the app draws.
- **Composition:** one small group of objects, centred, nothing around it.
- **Aspect ratio:** 1:1, no crop.
- **Export:** 480 x 480 and 240 x 240, as `stage-dating-object`. **Background:** transparent. **Variant:** light only.
- **Attach:** the Welcome gate reference.

**A. Rug and two cups** (Pairs with hill option A)

```text
A small illustration of a small picnic rug with two cups on it, next to a young, slender tree. Match the attached reference image exactly for shape language, paper-cut layering, soft layer shadows, paper grain, level of detail and colour. It must look like another page from the same picture book by the same hand. Style: flat paper-cut illustration. Every form is a clean, solid, flat shape with crisp edges and rounded corners, like layers of matte cut paper stacked on top of each other. There are no outlines and no gradients inside shapes. Each layer casts a very faint, soft shadow on the layer behind it, and the paper has a barely visible fine grain. The only glow is a soft round halo around the sun and around lit lanterns and windows. Shapes are simple, rounded and generous, with very little detail; slatted wood is shown as a few plain bars. Light is soft, even dawn light with no hard cast shadows. Use only this palette: sky from warm cream #FFF0E5 at the top down to pale pink #FBDDE3 at the horizon; sun #F9CE7D; far hills pale pink #F1CDD7; middle hills rose pink #E1A3B6; darkest foreground deep claret #5C213C; road and pale paper cream #FDE8CF; wood warm brown #9B6149; lantern and window light #F6C46B; foliage sage green #A8B994 with small touches of rose #E1A3B6. No other colours, no pure black, no bright white. There are no people, no animals and no figures of any kind. There is no text, no lettering, no numbers, no logo and no religious symbols anywhere in the image. The mood is calm, warm, hopeful and quiet. Composition: square, 1:1. One small group of objects, centred, filling about two thirds of the frame, seen straight on at eye level, resting on a small flat oval of rose pink #E1A3B6 ground. Nothing else in the picture: no sky, no hills, no scenery. Transparent background. High resolution, 2K.
```

**B. Two chairs** (Pairs with hill option B)

```text
A small illustration of two simple folding chairs side by side with a flask on the ground between them, next to a young, slender tree. Match the attached reference image exactly for shape language, paper-cut layering, soft layer shadows, paper grain, level of detail and colour. It must look like another page from the same picture book by the same hand. Style: flat paper-cut illustration. Every form is a clean, solid, flat shape with crisp edges and rounded corners, like layers of matte cut paper stacked on top of each other. There are no outlines and no gradients inside shapes. Each layer casts a very faint, soft shadow on the layer behind it, and the paper has a barely visible fine grain. The only glow is a soft round halo around the sun and around lit lanterns and windows. Shapes are simple, rounded and generous, with very little detail; slatted wood is shown as a few plain bars. Light is soft, even dawn light with no hard cast shadows. Use only this palette: sky from warm cream #FFF0E5 at the top down to pale pink #FBDDE3 at the horizon; sun #F9CE7D; far hills pale pink #F1CDD7; middle hills rose pink #E1A3B6; darkest foreground deep claret #5C213C; road and pale paper cream #FDE8CF; wood warm brown #9B6149; lantern and window light #F6C46B; foliage sage green #A8B994 with small touches of rose #E1A3B6. No other colours, no pure black, no bright white. There are no people, no animals and no figures of any kind. There is no text, no lettering, no numbers, no logo and no religious symbols anywhere in the image. The mood is calm, warm, hopeful and quiet. Composition: square, 1:1. One small group of objects, centred, filling about two thirds of the frame, seen straight on at eye level, resting on a small flat oval of rose pink #E1A3B6 ground. Nothing else in the picture: no sky, no hills, no scenery. Transparent background. High resolution, 2K.
```

### 7. Engaged: the object

- **Slot:** Engaged card in the stage picker. Shown at 110 to 150 px wide inside a white card, on a soft blush disc that the app draws.
- **Composition:** one small group of objects, centred, nothing around it.
- **Aspect ratio:** 1:1, no crop.
- **Export:** 480 x 480 and 240 x 240, as `stage-engaged-object`. **Background:** transparent. **Variant:** light only.
- **Attach:** the Welcome gate reference.

**A. House frame** (Pairs with hill option A)

```text
A small illustration of the bare timber frame of a small house, with upright posts, a cross beam and a pitched roof outline, and a ladder leaning against it. Match the attached reference image exactly for shape language, paper-cut layering, soft layer shadows, paper grain, level of detail and colour. It must look like another page from the same picture book by the same hand. Style: flat paper-cut illustration. Every form is a clean, solid, flat shape with crisp edges and rounded corners, like layers of matte cut paper stacked on top of each other. There are no outlines and no gradients inside shapes. Each layer casts a very faint, soft shadow on the layer behind it, and the paper has a barely visible fine grain. The only glow is a soft round halo around the sun and around lit lanterns and windows. Shapes are simple, rounded and generous, with very little detail; slatted wood is shown as a few plain bars. Light is soft, even dawn light with no hard cast shadows. Use only this palette: sky from warm cream #FFF0E5 at the top down to pale pink #FBDDE3 at the horizon; sun #F9CE7D; far hills pale pink #F1CDD7; middle hills rose pink #E1A3B6; darkest foreground deep claret #5C213C; road and pale paper cream #FDE8CF; wood warm brown #9B6149; lantern and window light #F6C46B; foliage sage green #A8B994 with small touches of rose #E1A3B6. No other colours, no pure black, no bright white. There are no people, no animals and no figures of any kind. There is no text, no lettering, no numbers, no logo and no religious symbols anywhere in the image. The mood is calm, warm, hopeful and quiet. Composition: square, 1:1. One small group of objects, centred, filling about two thirds of the frame, seen straight on at eye level, resting on a small flat oval of rose pink #E1A3B6 ground. Nothing else in the picture: no sky, no hills, no scenery. Transparent background. High resolution, 2K.
```

**B. Doorway** (Pairs with hill option B)

```text
A small illustration of a single finished timber door frame with its door ajar, and two paint tins on the ground beside it. Match the attached reference image exactly for shape language, paper-cut layering, soft layer shadows, paper grain, level of detail and colour. It must look like another page from the same picture book by the same hand. Style: flat paper-cut illustration. Every form is a clean, solid, flat shape with crisp edges and rounded corners, like layers of matte cut paper stacked on top of each other. There are no outlines and no gradients inside shapes. Each layer casts a very faint, soft shadow on the layer behind it, and the paper has a barely visible fine grain. The only glow is a soft round halo around the sun and around lit lanterns and windows. Shapes are simple, rounded and generous, with very little detail; slatted wood is shown as a few plain bars. Light is soft, even dawn light with no hard cast shadows. Use only this palette: sky from warm cream #FFF0E5 at the top down to pale pink #FBDDE3 at the horizon; sun #F9CE7D; far hills pale pink #F1CDD7; middle hills rose pink #E1A3B6; darkest foreground deep claret #5C213C; road and pale paper cream #FDE8CF; wood warm brown #9B6149; lantern and window light #F6C46B; foliage sage green #A8B994 with small touches of rose #E1A3B6. No other colours, no pure black, no bright white. There are no people, no animals and no figures of any kind. There is no text, no lettering, no numbers, no logo and no religious symbols anywhere in the image. The mood is calm, warm, hopeful and quiet. Composition: square, 1:1. One small group of objects, centred, filling about two thirds of the frame, seen straight on at eye level, resting on a small flat oval of rose pink #E1A3B6 ground. Nothing else in the picture: no sky, no hills, no scenery. Transparent background. High resolution, 2K.
```

### 8. Married: the object

- **Slot:** Married card in the stage picker. Shown at 110 to 150 px wide inside a white card, on a soft blush disc that the app draws.
- **Composition:** one small group of objects, centred, nothing around it.
- **Aspect ratio:** 1:1, no crop.
- **Export:** 480 x 480 and 240 x 240, as `stage-married-object`. **Background:** transparent. **Variant:** light only.
- **Attach:** the Welcome gate reference.

**A. The lit home**

```text
A small illustration of a small finished house with a pitched claret roof, two warmly lit windows and a lit doorway, with a round full-grown tree beside it. Match the attached reference image exactly for shape language, paper-cut layering, soft layer shadows, paper grain, level of detail and colour. It must look like another page from the same picture book by the same hand. Style: flat paper-cut illustration. Every form is a clean, solid, flat shape with crisp edges and rounded corners, like layers of matte cut paper stacked on top of each other. There are no outlines and no gradients inside shapes. Each layer casts a very faint, soft shadow on the layer behind it, and the paper has a barely visible fine grain. The only glow is a soft round halo around the sun and around lit lanterns and windows. Shapes are simple, rounded and generous, with very little detail; slatted wood is shown as a few plain bars. Light is soft, even dawn light with no hard cast shadows. Use only this palette: sky from warm cream #FFF0E5 at the top down to pale pink #FBDDE3 at the horizon; sun #F9CE7D; far hills pale pink #F1CDD7; middle hills rose pink #E1A3B6; darkest foreground deep claret #5C213C; road and pale paper cream #FDE8CF; wood warm brown #9B6149; lantern and window light #F6C46B; foliage sage green #A8B994 with small touches of rose #E1A3B6. No other colours, no pure black, no bright white. There are no people, no animals and no figures of any kind. There is no text, no lettering, no numbers, no logo and no religious symbols anywhere in the image. The mood is calm, warm, hopeful and quiet. Composition: square, 1:1. One small group of objects, centred, filling about two thirds of the frame, seen straight on at eye level, resting on a small flat oval of rose pink #E1A3B6 ground. Nothing else in the picture: no sky, no hills, no scenery. Transparent background. High resolution, 2K.
```

**B. The doorstep**

```text
A small illustration of the front door of a house standing open with warm light inside, a lit lantern beside it and two pairs of boots on the doormat. Match the attached reference image exactly for shape language, paper-cut layering, soft layer shadows, paper grain, level of detail and colour. It must look like another page from the same picture book by the same hand. Style: flat paper-cut illustration. Every form is a clean, solid, flat shape with crisp edges and rounded corners, like layers of matte cut paper stacked on top of each other. There are no outlines and no gradients inside shapes. Each layer casts a very faint, soft shadow on the layer behind it, and the paper has a barely visible fine grain. The only glow is a soft round halo around the sun and around lit lanterns and windows. Shapes are simple, rounded and generous, with very little detail; slatted wood is shown as a few plain bars. Light is soft, even dawn light with no hard cast shadows. Use only this palette: sky from warm cream #FFF0E5 at the top down to pale pink #FBDDE3 at the horizon; sun #F9CE7D; far hills pale pink #F1CDD7; middle hills rose pink #E1A3B6; darkest foreground deep claret #5C213C; road and pale paper cream #FDE8CF; wood warm brown #9B6149; lantern and window light #F6C46B; foliage sage green #A8B994 with small touches of rose #E1A3B6. No other colours, no pure black, no bright white. There are no people, no animals and no figures of any kind. There is no text, no lettering, no numbers, no logo and no religious symbols anywhere in the image. The mood is calm, warm, hopeful and quiet. Composition: square, 1:1. One small group of objects, centred, filling about two thirds of the frame, seen straight on at eye level, resting on a small flat oval of rose pink #E1A3B6 ground. Nothing else in the picture: no sky, no hills, no scenery. Transparent background. High resolution, 2K.
```

### 9. Two lamps

- **Slot:** Home, the Invite your partner card, in its empty top half. Shown at 110 to 150 px wide inside a white card, on a soft blush disc that the app draws.
- **Composition:** one small group of objects, centred, nothing around it.
- **Aspect ratio:** 1:1, no crop.
- **Export:** 480 x 480 and 240 x 240, as `home-invite-lamps`. **Background:** transparent. **Variant:** light only.
- **Attach:** the Welcome gate reference.

**A. Two hanging lanterns**

```text
A small illustration of two matching lanterns hanging side by side from a short wooden beam. The left lantern is lit and glowing warmly. The right lantern is unlit, plain and pale, waiting. Match the attached reference image exactly for shape language, paper-cut layering, soft layer shadows, paper grain, level of detail and colour. It must look like another page from the same picture book by the same hand. Style: flat paper-cut illustration. Every form is a clean, solid, flat shape with crisp edges and rounded corners, like layers of matte cut paper stacked on top of each other. There are no outlines and no gradients inside shapes. Each layer casts a very faint, soft shadow on the layer behind it, and the paper has a barely visible fine grain. The only glow is a soft round halo around the sun and around lit lanterns and windows. Shapes are simple, rounded and generous, with very little detail; slatted wood is shown as a few plain bars. Light is soft, even dawn light with no hard cast shadows. Use only this palette: sky from warm cream #FFF0E5 at the top down to pale pink #FBDDE3 at the horizon; sun #F9CE7D; far hills pale pink #F1CDD7; middle hills rose pink #E1A3B6; darkest foreground deep claret #5C213C; road and pale paper cream #FDE8CF; wood warm brown #9B6149; lantern and window light #F6C46B; foliage sage green #A8B994 with small touches of rose #E1A3B6. No other colours, no pure black, no bright white. There are no people, no animals and no figures of any kind. There is no text, no lettering, no numbers, no logo and no religious symbols anywhere in the image. The mood is calm, warm, hopeful and quiet. Composition: square, 1:1. One small group of objects, centred, filling about two thirds of the frame, seen straight on at eye level, resting on a small flat oval of rose pink #E1A3B6 ground. Nothing else in the picture: no sky, no hills, no scenery. Transparent background. High resolution, 2K.
```

**B. The small gate**

```text
A small illustration of a small open wooden gate with two posts and a curved arch, like the one in the reference. The lantern on the left post is lit and glowing; the lantern on the right post is unlit, plain and pale, waiting. Match the attached reference image exactly for shape language, paper-cut layering, soft layer shadows, paper grain, level of detail and colour. It must look like another page from the same picture book by the same hand. Style: flat paper-cut illustration. Every form is a clean, solid, flat shape with crisp edges and rounded corners, like layers of matte cut paper stacked on top of each other. There are no outlines and no gradients inside shapes. Each layer casts a very faint, soft shadow on the layer behind it, and the paper has a barely visible fine grain. The only glow is a soft round halo around the sun and around lit lanterns and windows. Shapes are simple, rounded and generous, with very little detail; slatted wood is shown as a few plain bars. Light is soft, even dawn light with no hard cast shadows. Use only this palette: sky from warm cream #FFF0E5 at the top down to pale pink #FBDDE3 at the horizon; sun #F9CE7D; far hills pale pink #F1CDD7; middle hills rose pink #E1A3B6; darkest foreground deep claret #5C213C; road and pale paper cream #FDE8CF; wood warm brown #9B6149; lantern and window light #F6C46B; foliage sage green #A8B994 with small touches of rose #E1A3B6. No other colours, no pure black, no bright white. There are no people, no animals and no figures of any kind. There is no text, no lettering, no numbers, no logo and no religious symbols anywhere in the image. The mood is calm, warm, hopeful and quiet. Composition: square, 1:1. One small group of objects, centred, filling about two thirds of the frame, seen straight on at eye level, resting on a small flat oval of rose pink #E1A3B6 ground. Nothing else in the picture: no sky, no hills, no scenery. Transparent background. High resolution, 2K.
```

If a transparent result comes back with a white or checked background, regenerate asking for the same picture on a flat solid white `#FFFFFF` background. The cards are white, so that also works, and the background can be removed afterwards.

## Asset spec

**Where files live**

| What | Where |
|---|---|
| Style reference and brief images | `docs/illustration/` |
| Originals from Higgsfield (2K PNG, untouched) | `docs/illustration/source/` |
| Shipped files | `src/assets/illustrations/` (bundled and hashed by Vite, so self-hosted) |

Do not put anything in the root `assets/` folder: the iOS icon generator reads it.

**Naming:** `{name}-{width}.webp`, lower case, hyphens. For example `welcome-gate-1080.webp`, `stage-dating-hill-1200.webp`, `stage-friends-object-480.webp`, `home-invite-lamps-240.webp`.

**Format and sizes:** WebP for everything (every supported browser and the iOS web view read it; no PNG fallback). Two widths per picture, chosen by `srcset` with `sizes`.

| Picture | Shown at (CSS px) | Files | Weight budget |
|---|---|---|---|
| Welcome gate | up to 440 x 956 | 1080 x 1920, 540 x 960 | 120 KB, 45 KB |
| Stage hills (3) | up to 440 x 330 | 1200 x 900, 600 x 450 | 90 KB, 35 KB |
| Objects (5) | 110 to 150 square | 480 x 480, 240 x 240, with alpha | 30 KB, 12 KB |

Flat paper-cut art compresses well; start at WebP quality 82 and raise it only if the grain bands. The whole set should come in under 600 KB.

**Alt text:** all nine are decorative. Use `alt=""` and `aria-hidden="true"`. Every one sits beside words that already say what it means (the verse, the stage's name, "Invite your partner"), and the Path's steps are real buttons with their own names.

## Integration notes

Picture 9 (Home lanterns) is wired in: `src/brand/illustrations.ts`, `src/components/Illustration.tsx`. Picture 1 (Welcome gate) went live on 3 Dec 2026 and was taken off on 13 Dec: Dave did not like it as the whole screen. Its original stays in `docs/illustration/source/`. The rest wait for their screens.

- **Follow the existing registry pattern.** Icons and scenes are wired as: a string key, one file that maps key to asset, one component (`DECK_GLYPHS` and `DeckIcon` in `src/components/icons.tsx`, `LANDMARKS` and `PathScene` in `src/components/PathScene.tsx`). Add `src/brand/illustrations.ts` mapping each name to its two files, intrinsic width and height, and an `<Illustration name>` component. Swapping a picture is then a one-line change.
- **Self-hosted only.** Import the files from `src/assets/illustrations/`. Never link to Higgsfield or any other host.
- **No layout shift.** Every `<img>` carries explicit `width` and `height` (or a CSS `aspect-ratio`) so the space is reserved before the file loads.
- **Loading.** Welcome is the first thing anyone sees: load it eagerly with `fetchpriority="high"`. Everything else gets `decoding="async"`, and `loading="lazy"` wherever it can start below the fold.
- **Welcome.** Hide `<Flux>` on this screen. Set the page ground under the picture to the picture's own bottom colour (sampled `#5C213C`) so a tall phone shows no seam. The verse sits in the sky in claret (passes contrast on `#FFF0E5`); Start is a white pill on the claret hill; the sign-in link uses light type on claret. Any new hex goes in `src/brand/tokens.css` and nowhere else.
- **The Path.** The stage hill is a full-bleed header with no radius. Below it the app keeps drawing its own hills and road in flat colour, starting from the picture's bottom band colour so the join is invisible, and ends the road at the subject's base. Update the `--scene-*` tokens to the sampled values so the code-drawn hills match the art.
- **Objects.** The blush disc behind each object is CSS, not part of the file, so the selected state can change it.
- **Checks.** Run `npm run build:gallery` and `npm run audit:gallery` after wiring; text placed over a picture must still pass 4.5:1.
