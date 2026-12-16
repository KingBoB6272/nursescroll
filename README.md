# NurseScroll

A study app for the ATI TEAS 7, the nursing school entrance exam. You scroll it like TikTok: one card per screen, swipe up for the next. It works offline, needs no account, and keeps everything on your phone.

It comes with 558 cards covering reading, math, science, and English and language usage. Every objective in ATI's TEAS 7 outline has at least three. The cards are original. They follow the topics and question formats ATI publishes, but none are copied from a real or official practice test.

| Format | On the TEAS | Here |
| --- | --- | --- |
| Multiple choice | Yes | Yes, with passages, tables and charts |
| Select all that apply | Yes, all or nothing | Same |
| Put in order | Yes | Same |
| Fill in a number | Yes | Same |
| Hot spot (tap a spot on a picture) | Yes | Not included |

On top of those, there are flashcards, quick facts and medical word parts.

The tabs above the cards pick what you study: **All**, **Reading**, **Math**, **Science** or **English**. Your streak, XP and daily goal count cards from any of them. To leave out part of a section, such as chemistry, switch it off in **Topics**.

## Run it on your computer

You need [Node.js](https://nodejs.org). There is nothing to install or build. In this folder, run:

```
node serve.mjs
```

Open <http://localhost:5181>. In Chrome or Edge, press F12 and pick a phone from the device toolbar to see it at phone size. On a keyboard, the up and down arrows move, 1 to 6 pick an answer, and space flips a flashcard.

Opening `index.html` by double-clicking won't work, because browsers block apps like this from loading files that way.

## Put it online for free

This copy is live at <https://kingbob6272.github.io/nursescroll/>. After changing anything, publish it again from this folder (it needs the GitHub CLI, `gh`, signed in):

```
powershell -ExecutionPolicy Bypass -File scripts\deploy-pages.ps1
```

To host your own copy instead, your phone needs an `https://` address to install the app and use it offline. Either of these gives you one.

**Netlify (quickest, no Git needed)**
1. Go to <https://app.netlify.com/drop>.
2. Drag this whole folder onto the page.
3. Sign up when asked, so the site stays online.

**GitHub Pages**
1. Create a new public repository on GitHub, for example `nursescroll`.
2. Choose **uploading an existing file** and drag in everything inside this folder. `index.html` must end up at the top level.
3. Open **Settings → Pages**, choose **Deploy from a branch**, then `main` and `/ (root)`, and save.
4. After a minute or two, it's live at `https://YOUR-NAME.github.io/nursescroll/`.

To update the app later, upload the changed files again. Your phone fetches the new version in the background and shows it the next time you open the app.

## Add it to your home screen

**iPhone or iPad:** open the address in **Safari**, tap **Share** (it may be under the **•••** button), then **Add to Home Screen**.

**Android:** open the address in **Chrome**, tap the **⋮** menu, then **Add to Home screen** or **Install app**.

Open it once while you're online. After that it works with no signal.

On iPhone, install it before you start studying. The home screen app keeps its own data, so a streak you start in Safari doesn't carry over.

## How it works

**Review schedule.** A card you miss comes back within the next 5 to 10 cards. Get it right again and it returns in about 10 minutes, then 1 day, 3 days, 7 days and 21 days. A card you get right the first time starts at 1 day. Miss it at any point and it goes back to the start. If you've run out of new and due cards, the feed keeps going with early repeats, choosing the ones you know best least often.

**Variety.** The same type of card never appears more than twice in a row, unless every topic you have on contains only one type.

**Daily goal.** Answered questions and graded flashcards count. Quick facts and skipped cards don't.

**Streak.** Days follow your phone's own clock and time zone. Every 7 days of streak earns a freeze, and each fully missed day uses one automatically. If you miss more days than you have freezes, the streak ends and you keep the freezes.

**Practice test.** One unlocks every 10 days of streak (10, 20, 30 and so on) and waits until you take it. It asks up to 25 questions you have already answered, spread across your topics, favoring ones you haven't seen for at least a day. Flashcards and quick facts aren't included, because the app can't mark those. Select-all and put-in-order questions are all or nothing, as on the TEAS. You see the answers at the end, and you can leave and pick it up later. Questions count toward your daily goal.

**After the test.** Each question you missed starts coming back the next day, tagged "From your test". Once you get it right on 3 different days, it's locked in. These take up about half of your feed at most, so a rough test never crowds out everything else.

## The game part

| What | How it works |
| --- | --- |
| XP | 10 for a right answer, up to 10 more for a run of right answers, 10 more for beating a card you missed. A miss still earns 2. You never lose XP. |
| Golden cards | About 1 question in 10. Get it right for 2, 3 or 5 times the XP. |
| Lucky drops | Now and then a right answer pays an extra 25 to 50. |
| Chests | One for your daily goal, one for finishing all three quests, one for each new level. |
| MediDex | 30 things to collect from chests. Each one comes with a one-line fact about the body, the lab or nursing. |
| Quests | Three a day, picked from what your topics can offer. |
| Card colors | New sets at levels 3, 5, 8, 12, 16 and 20. |

Sounds can be turned off in Settings. If your phone is set to reduce motion, the confetti and shaking stay off.

### Why it's built this way

- **Uncertain rewards.** Dopamine neurons respond most strongly, over time, when a reward is a coin flip ([Fiorillo, Tobler and Schultz, 2003](https://pubmed.ncbi.nlm.nih.gov/12649484/)), and estimates of that reward response predicted what people remembered from a learning game ([Howard-Jones and colleagues, 2011](https://www.bndu.ox.ac.uk/papers/toward-science-learning-games)). That's why golden cards show up before you answer but hide what they pay.
- **Curiosity.** People remembered more when they were curious about the answer ([Gruber and colleagues, 2014](https://pmc.ncbi.nlm.nih.gov/articles/PMC4252494)). Closed chests and an unfinished collection lean on that.
- **Testing.** A week later, people who had practiced recalling a passage remembered 61% of it, against 40% for people who had only reread it ([Roediger and Karpicke, 2006](https://source.washu.edu/2006/03/repeated-testtaking-better-for-retention-than-repeated-studying-research-shows/)). The practice test is study, not just a score.
- **Visible progress.** People try harder as they get close to a goal ([Kivetz and colleagues, 2006](https://business.columbia.edu/faculty/research/goal-gradient-hypothesis-resurrected-purchase-acceleration-illusionary-goal)), so there's always a bar that is nearly full.
- **No punishment.** Pointing at a broken streak makes people quit ([Silverman and Barasch, 2023](https://udspace.udel.edu/items/42ce576b-8e1f-429a-8541-e29e48dbcfbb)). A lost streak gets one friendly message, and your level and collection stay.

Games help learning by a modest amount on average ([Sailer and Homner, 2020](https://link.springer.com/article/10.1007/s10648-019-09498-w)). The quizzing and the spacing do most of the work. The rest is there so you come back tomorrow.

## Add your own cards

**In the app:** go to **Topics → Add your own cards** and paste in one of these. Imported cards get their own on/off switch.

Two columns, which become flashcards. You can copy these straight from a spreadsheet:

```
What does the spleen do?,Filters old red blood cells out of the blood
What is a tendon?,Tissue that connects muscle to bone
```

CSV with a header row. Separate the answers with `|`:

```
topic,type,question,answers,correct,explanation
Bones,mcq,Which bone is in the thigh?,Femur|Tibia|Ulna|Radius,Femur,It's the longest bone in the body.
Bones,flashcard,Where is the ulna?,,In the forearm on the little finger side,
```

JSON:

```json
[
  {
    "topic": "Bones",
    "type": "mcq",
    "question": "Which bone is in the thigh?",
    "answers": ["Femur", "Tibia", "Ulna", "Radius"],
    "correct": "Femur",
    "explanation": "It's the longest bone in the body."
  }
]
```

The types are `mcq`, `flashcard`, `fact`, `passage` (put the text in a `passage` column), `multi` (separate the correct answers with `|`), `order` (list the answers in the right order), `number` and `word`. Pasting the same question again updates the card and keeps its history.

**In the built-in bank:** add a line to `data/cards.json`, giving it an `id` no other card uses. Keep an `id` the same once you've studied the card, because your progress is stored under it. A word part card can also have `"accept": ["another correct meaning"]` for typed answers. Any card can have a `passage`, a `table` (rows of cells, headings first) or `bars` (a small bar chart). Then check your work:

```
node --test
```

This checks the cards for mistakes, such as a duplicate id or a correct answer that isn't in the list, and tests the scheduler, streak, game and practice test rules.

## Files

| Path | What it is |
| --- | --- |
| `data/cards.json` | Topics and cards |
| `js/feed.js`, `js/question.js` | The swipe feed and card types |
| `js/scheduler.js` | Spaced repetition and card mixing |
| `js/streak.js` | Streak, freeze and date rules |
| `js/game.js`, `js/pals.js` | XP, levels, chests, quests and the collection |
| `js/exam.js` | Builds and marks the practice test |
| `js/celebrate.js`, `js/sound.js`, `js/chest.js` | Confetti, sounds and chests |
| `js/import.js` | Reads pasted JSON and CSV |
| `js/views/` | Rewards, Practice test, Topics, Stats and Settings screens |
| `js/store.js` | Saves to localStorage |
| `sw.js`, `manifest.json` | Offline use and installing |
| `tests/` | Automated checks |
| `scripts/deploy-pages.ps1` | Publishes to GitHub Pages |

If you add a new `.js` or `.css` file, list it in `sw.js` too, or it won't be available offline. The tests check this. Raise the version number at the top of `sw.js` each time you publish.

NurseScroll is an independent study aid. ATI and TEAS are trademarks of Assessment Technologies Institute, which isn't affiliated with this app and doesn't endorse it.
