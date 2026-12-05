# Entrance reveal and lesson flash fix: design

Approved by the owner on 5 Dec 2026, after comparing four presets in a live demo.

## Why

Pages should open with a calm, professional entrance that is the same everywhere, without costing performance or SEO. Lesson pages also flash blank while their code loads; the reveal must not make that worse.

## Goals

- One reusable primitive (`appReveal`) used on the Dashboard, the home page, lesson pages and the quiz.
- A page animates once per visit. Coming back to it shows it at once.
- No change to the first download, no layout shift, smooth on phones.
- Lesson pages never go blank: not on a direct link, not on navigation.

## Non-goals

- The other audit items (quiz unlock counter, demo/code mismatch, empty 404 page).
- View Transitions between pages (a later step).
- Animating the header, sidebar, bottom bar, workspace, editor, demos, admin or account pages.

## Anti-goals (a failure even if it works)

- Content hidden when JavaScript or Motion fails.
- A prerendered page that is visible, then hides, then fades back in.
- A heavier first download or a slower LCP.

## Approaches considered

| Approach | Trade-off | Decision |
|---|---|---|
| A. Hide with CSS until hydration, then reveal | Animates the first page too, but a slow phone shows a blank page until the JavaScript runs, and LCP moves later | Rejected |
| B. Reveal on navigation and on client-rendered pages; the first prerendered page of a visit shows at once | The first page of a visit does not animate | **Chosen** |
| C. Let prerendered content show, then hide and fade it after hydration | Visible flash | Rejected |
| Web Animations API directly instead of Motion One | 0 kB, but no real spring or eased stagger | Rejected; Motion One is loaded lazily, so the first download does not change |

## Design

### Lesson flash

Cause: `TopicLessonHostComponent` starts with `lesson = null` and loads the lesson's chunk in an effect. During hydration the empty `@if` removes the prerendered lesson, then draws it again when the chunk arrives. On navigation the area stays empty until the chunk arrives.

Fix: a route resolver on `:section` loads the English lesson component before the route activates. The host starts with it, so hydration keeps the prerendered DOM and navigation keeps the previous page until the next one is ready (no blank state, so no skeleton is needed). Arabic still swaps in after the saved language is restored, but the English body stays on screen until the Arabic one has loaded.

### Reveal primitive

- `src/app/shared/reveal.directive.ts` (`appReveal`) and `src/app/shared/reveal.service.ts`, next to the other shared building blocks.
- Variants (the directive's value):
  - `rise` (default): opacity 0 to 1, translateY 16px to 0.
  - `tilt`: opacity 0 to 1, `perspective(800px) translateY(24px) rotateX(-14deg)` to none. For cards.
  - `line`: translateY(105%) to 0 inside a clipping parent. For page titles.
  - `slide`: opacity 0 to 1, translateX 24px to 0, from the side the learner is moving toward; mirrored in RTL. For lesson sections.
- Optional `revealSheen`: one light sweep across a card after it lands.
- Inputs: `revealDelay` (ms before the element's batch starts) and `revealStagger` (ms between elements that enter the viewport together; default 60, total capped at 400).
- Motion: spring with `bounce: 0`, `visualDuration` 0.5 s (0.25 s for the quiz). Only transform and opacity. Inline styles are cleared when the animation ends, so hover lifts keep working.
- Trigger: one shared IntersectionObserver. Elements that become visible in the same frame are revealed together in document order.

### When it runs

- Browser only; nothing on the server.
- Not when `prefers-reduced-motion: reduce` is set; Motion is then never loaded.
- Not on the first page of a visit when that page was prerendered (detected from `ng-server-context` on `app-root` at start-up).
- Once per page per visit: a page path is remembered in memory once the learner leaves it.
- Fail-open: if Motion has not loaded within 1.5 s, or fails, the element is shown without animation.

### Where it goes

| Page | What |
|---|---|
| Dashboard | Title (`line`), hero card, workspace and journey cards, topic groups (`tilt` with sheen), staggered |
| Home | Hero (`rise`), the three "why" cards and the topic groups (`tilt`), as they scroll into view |
| Lesson | Page title (`line`), the current section (`slide`, by direction) |
| Quiz | Question card (`rise`, 0.25 s), choices with a 40 ms stagger |

## Left to the builder

- Exact delays between the title and the cards on each page.
- Whether the quiz re-keys the question card so each new question reveals.
