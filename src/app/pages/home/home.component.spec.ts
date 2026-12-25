import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { TOPIC_GROUPS, TOPICS, topicMinutes } from '../../core/data/topics';
import { ProgressService } from '../../core/services/progress.service';
import { RAW_KEY, physicalClasses, resetLanguage, useArabic, visibleText } from '../../testing/arabic';
import { auditArabicScreen } from '../../testing/arabic-audit';
import { HomeComponent } from './home.component';

describe('HomeComponent', () => {
  function setup(seed?: (progress: ProgressService) => void) {
    localStorage.clear();
    TestBed.configureTestingModule({ providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()] });
    seed?.(TestBed.inject(ProgressService));
    const fixture = TestBed.createComponent(HomeComponent);
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  afterEach(() => {
    localStorage.clear();
    resetLanguage();
  });

  it('shows the level and time on every topic card', () => {
    const root = setup();

    expect(root.textContent).toContain(`Beginner · ${topicMinutes(TOPICS[0])} min`);
  });

  it('shows one card per group, with every topic as a link, so all 34 stay in the page', () => {
    const root = setup();
    const groups = root.querySelectorAll('article[aria-labelledby^="group-"]');
    const links = [...root.querySelectorAll('article a[href^="/learn/"]')].map((a) => a.getAttribute('href'));

    expect(groups.length).toBe(TOPIC_GROUPS.length);
    expect(links).toEqual(TOPICS.map((t) => t.path));
  });

  it('no longer shows a Start here card', () => {
    const root = setup();

    expect(root.querySelector('[data-testid="start-here"]')).toBeNull();
  });

  it('makes the two hero buttons full width on a phone', () => {
    const root = setup();

    const buttons = [root.querySelector('[data-testid="hero-primary"]')!, root.querySelector('[data-testid="hero-secondary"]')!];

    for (const button of buttons) {
      expect(button.className).toContain('w-full');
      expect(button.className).toContain('sm:w-auto');
    }
  });

  it('asks a newcomer what they know first, and lets them start from lesson 1 instead', () => {
    const root = setup();
    const primary = root.querySelector('[data-testid="hero-primary"]')!;
    const secondary = root.querySelector('[data-testid="hero-secondary"]')!;

    expect(primary.getAttribute('href')).toBe('/placement');
    expect(primary.textContent).toContain('Find where to start');
    expect(secondary.getAttribute('href')).toBe(`${TOPICS[0].path}/${TOPICS[0].sections[0].id}`);
  });

  it('sends a returning learner straight to where they stopped', () => {
    const root = setup((progress) => progress.completeSection(TOPICS[0].id, TOPICS[0].sections[0].id));
    const primary = root.querySelector('[data-testid="hero-primary"]')!;

    expect(primary.getAttribute('href')).toBe(TOPICS[0].path);
    expect(root.querySelector('[data-testid="hero-secondary"]')!.getAttribute('href')).toBe('/dashboard');
  });

  describe('the final exam section', () => {
    const exam = (root: HTMLElement) => root.querySelector<HTMLElement>('section[data-testid="home-exam"]');

    it('comes after the curriculum, as the last section of the page', () => {
      const root = setup();
      const sections = Array.from(root.querySelectorAll(':scope > section'));
      const curriculum = sections.find((s) => s.querySelector('article[aria-labelledby^="group-"]'))!;

      expect(exam(root)).not.toBeNull();
      expect(sections.indexOf(exam(root)!)).toBe(sections.indexOf(curriculum) + 1);
    });

    it('says what the exam gives: the heading, three facts and a way in', () => {
      const root = setup();
      const section = exam(root)!;

      expect(section.querySelector('h2')!.textContent).toContain('Finish with a certificate you can share');
      const facts = section.querySelector('[data-testid="home-exam-facts"]')!.textContent!;
      expect(facts).toContain('50 questions');
      expect(facts).toContain('75 min');
      expect(facts).toMatch(/shareable.*certificate|certificate.*shareable/i);
      const link = section.querySelector<HTMLAnchorElement>('a[href="/exam"]')!;
      expect(link.textContent).toContain('See the exam');
      expect(link.className).toContain('btn-primary');
    });

    it('shows a small certificate with a sample name, and the preview is not read out', () => {
      const section = exam(setup())!;
      const preview = section.querySelector('[data-testid="home-exam-preview"]')!;

      expect(preview.textContent).toContain('Your Name');
      expect(preview.getAttribute('aria-hidden')).toBe('true');
      expect(preview.getAttribute('dir')).toBe('ltr');
    });

    it('is static: the home page asks the server for nothing', () => {
      setup();

      const http = TestBed.inject(HttpTestingController);
      http.expectNone(() => true);
      expect(() => http.verify()).not.toThrow();
    });

    it('is written in Arabic when the interface is Arabic, with the certificate sample left in English', async () => {
      TestBed.configureTestingModule({ providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()] });
      await useArabic();
      const fixture = TestBed.createComponent(HomeComponent);
      fixture.detectChanges();
      const root = fixture.nativeElement as HTMLElement;
      const section = exam(root)!;

      expect(section.querySelector('h2')!.textContent).toContain('اختم الكورس بشهادة يمكنك مشاركتها');
      expect(section.querySelector('a[href="/exam"]')!.textContent).toContain('اطّلع على الامتحان');
      const shown = visibleText(root);
      expect(RAW_KEY.test(shown)).withContext(shown).toBeFalse();
      expect(physicalClasses(root)).toEqual([]);
      const audit = auditArabicScreen(section);
      expect(audit.englishRuns).withContext(audit.englishRuns.join(' | ')).toEqual([]);
      expect(audit.directionMix).toEqual([]);
    });
  });
});
