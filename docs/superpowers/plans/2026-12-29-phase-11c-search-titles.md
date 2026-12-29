# Phase 11C: Arabic search titles Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans. Steps use checkbox (`- [ ]`) syntax.

**Goal:** The Arabic lesson and section pages get `<title>` and description text in search phrasing ("شرح Signals في Angular بالعربي").

**Architecture:** One `searchTerm(topicId, englishTitle)` helper and an override table next to `arabicSeo` in `src/app/core/services/page-seo.ts`; `arabicSeo` builds the lesson and section titles and descriptions from it.

**Tech Stack:** Angular 22, Karma/Jasmine; the build's postbuild SEO check.

**Spec:** `docs/superpowers/specs/2026-12-29-phase-11c-search-titles-design.md` (approved 29 Dec 2026). Its tables are the exact values.

## Global Constraints

- **Git:**
  - Branch `feat/phase-11c-search-titles`.
  - Never merge or push.
  - Commit trailer: `Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>`.
  - Never `pkill -f "ng.js"`.
- **Pages that change:** only the Arabic lesson and section pages.
- **Unchanged:** `h1`s, English pages, the home page, `/errors` pages and the structured data `name`.
- **Commands:**
  - Unit: `npm test -- --watch=false --browsers=ChromeHeadlessNoSandbox`
  - Build: `npm run build -- --configuration production`

## Review Focus

1. **`getting-started` and `migration`** use their special titles (not `شرح Getting Started في Angular`). Test in Task 1.
2. **Section titles stay unique** across a lesson's sections. The build's `check-seo` proves it.
3. **Direction isolates** (U+2066–U+2069) from the Arabic data never appear in titles or descriptions. Test in Task 1.

### Task 1: Search phrasing in `arabicSeo`

**Files:** Modify `src/app/core/services/page-seo.ts`; Test: its spec (`page-seo.spec.ts`, or wherever `seoForUrl` Arabic cases are tested today).

**Interfaces (Produces):**
```ts
export const ARABIC_SEARCH_TERMS: Partial<Record<TopicId, string>>;  // the spec's override table (getting-started and migration are handled as phrases, see below)
export function arabicSearchPhrase(topicId: TopicId, englishTitle: string): string;
// 'شرح Signals في Angular بالعربي'; getting-started → 'شرح Angular للمبتدئين بالعربي'; migration → 'شرح الترحيل إلى Angular الحديث بالعربي'
```

**Titles and descriptions:**
- **Lesson title:** `${phrase}: درس تفاعلي مجاني | Angular Lab`.
- **Section title:** `${sectionTitle}: ${phrase} | Angular Lab`.
- **Lesson description:** `${phrase}. ` followed by today's description.
- **Section description:** `${sectionTitle}، جزء من ${phrase}. ${topicDescription}`.

- [ ] **Step 1: Write failing tests.**
  - `seoForUrl('/ar/learn/signals', …)`:
    - the title is `شرح Signals في Angular بالعربي: درس تفاعلي مجاني | Angular Lab`;
    - the description starts with `شرح Signals في Angular بالعربي.`.
  - `/ar/learn/signals/basics`:
    - the title ends with `: شرح Signals في Angular بالعربي | Angular Lab`.
  - Special phrases:
    - `/ar/learn/getting-started` → `شرح Angular للمبتدئين بالعربي: درس تفاعلي مجاني | Angular Lab`;
    - `/ar/learn/migration` → `شرح الترحيل إلى Angular الحديث بالعربي: درس تفاعلي مجاني | Angular Lab`;
    - `/ar/learn/http` contains `HttpClient`.
  - Data checks:
    - every key of `ARABIC_SEARCH_TERMS` is a lesson in `TOPICS`;
    - no title or description of any Arabic lesson or section contains U+2066–U+2069.
  - Unchanged pages:
    - the English `/learn/signals` title is unchanged;
    - the structured data `name` is unchanged.
- [ ] **Step 2: Run** the unit command. **Expected:** FAIL.
- [ ] **Step 3: Implement.**
- [ ] **Step 4: Run** the unit command and the build. **Expected:** PASS, with `check-seo` passing on every page (duplicates would fail it).
- [ ] **Step 5: Add a `docs/PLAN.md` bullet** after 11B: "**Phase 11C, Arabic search titles (29 Dec, on branch `feat/phase-11c-search-titles`, not merged yet):**", then one or two sentences.
- [ ] **Step 6: Commit.** `git commit -m "feat(seo): Arabic lesson titles in search phrasing"`
