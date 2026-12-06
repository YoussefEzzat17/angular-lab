import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Meta } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';

import { AnalyticsService } from '../core/analytics/analytics.service';
import { LanguageService } from '../core/i18n/language.service';
import { SITE_URL } from '../core/services/page-seo';
import { RAW_KEY, physicalClasses, resetLanguage, useArabic, visibleText } from '../testing/arabic';
import { auditArabicScreen } from '../testing/arabic-audit';
import { CertificatePageComponent } from './certificate-page.component';
import { ExamApiError, ExamApiService } from './exam-api.service';
import type { CertificateView } from './exam.models';

const CERT: CertificateView = {
  id: 'AL-7K2M-9QXD',
  holderName: 'Sara Ali',
  percent: 92,
  distinction: true,
  issuedAt: '2026-12-05T10:00:00Z',
};

describe('CertificatePageComponent', () => {
  afterEach(() => {
    resetLanguage();
    Object.defineProperty(navigator, 'clipboard', { value: realClipboard, configurable: true });
  });
  const realClipboard = navigator.clipboard;

  let fixture: ComponentFixture<CertificatePageComponent>;
  let el: HTMLElement;
  let api: { certificate: jasmine.Spy; pdfUrl: jasmine.Spy };
  let analytics: { track: jasmine.Spy };
  let writeText: jasmine.Spy;

  const text = () => el.textContent!.replace(/[\u2066-\u2069]/g, '').replace(/\s+/g, ' ').trim();
  const q = <T extends HTMLElement>(testId: string) => el.querySelector<T>(`[data-testid="${testId}"]`);
  const settle = async () => {
    fixture.detectChanges();
    for (let i = 0; i < 12; i++) await Promise.resolve();
    fixture.detectChanges();
  };

  async function create(result: CertificateView | ExamApiError = CERT, id = CERT.id) {
    api = {
      certificate: jasmine.createSpy('certificate'),
      pdfUrl: jasmine.createSpy('pdfUrl').and.callFake((value: string) => `/api/certificates/${value}/pdf`),
    };
    if (result instanceof ExamApiError) api.certificate.and.rejectWith(result);
    else api.certificate.and.resolveTo(result);
    analytics = { track: jasmine.createSpy('track') };
    writeText = jasmine.createSpy('writeText').and.resolveTo(undefined);
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
    TestBed.configureTestingModule({
      providers: [provideRouter([]), { provide: ExamApiService, useValue: api }, { provide: AnalyticsService, useValue: analytics }],
    });
    fixture = TestBed.createComponent(CertificatePageComponent);
    fixture.componentRef.setInput('id', id);
    el = fixture.nativeElement;
    await settle();
  }

  it('needs no sign in: it asks the public endpoint for the id in the address', async () => {
    await create();
    expect(api.certificate).toHaveBeenCalledOnceWith('AL-7K2M-9QXD');
  });

  it('shows the certificate with its name, score, date and id, and says it is verified', async () => {
    await create();
    expect(q('cert-name')!.textContent).toContain('Sara Ali');
    expect(q('cert-score')!.textContent).toContain('92%');
    expect(q('cert-date')!.textContent).toContain('5 December 2026');
    expect(q('cert-id')!.textContent).toContain('AL-7K2M-9QXD');
    expect(q('cert-verified')!.textContent).toContain('Verified certificate');
    expect(q('cert-verified')!.textContent).toContain('5 December 2026');
  });

  it('offers the PDF as a download', async () => {
    await create();
    const link = q<HTMLAnchorElement>('cert-download')!;
    expect(link.getAttribute('href')).toBe('/api/certificates/AL-7K2M-9QXD/pdf');
    expect(link.hasAttribute('download')).toBeTrue();
  });

  it('links to LinkedIn\'s add-to-profile page with the certificate filled in', async () => {
    await create();
    const link = q<HTMLAnchorElement>('cert-linkedin')!;
    const expected =
      'https://www.linkedin.com/profile/add?startTask=CERTIFICATION_NAME' +
      '&name=Angular%20Lab%20Certificate&organizationName=Angular%20Lab&issueYear=2026&issueMonth=12' +
      `&certUrl=${encodeURIComponent(SITE_URL + '/certificate/AL-7K2M-9QXD')}&certId=AL-7K2M-9QXD`;
    expect(link.getAttribute('href')).toBe(expected);
    expect(link.getAttribute('target')).toBe('_blank');
    expect(link.getAttribute('rel')).toContain('noopener');
  });

  it('copies the address of this certificate and says so', async () => {
    await create();
    q<HTMLButtonElement>('cert-copy')!.click();
    await settle();
    expect(writeText).toHaveBeenCalledOnceWith(`${SITE_URL}/certificate/AL-7K2M-9QXD`);
    expect(q('cert-copy-status')!.textContent).toContain('Link copied');
    expect(q('cert-copy-status')!.getAttribute('aria-live')).toBe('polite');
  });

  it('when copying is blocked it shows the address to copy by hand', async () => {
    await create();
    writeText.and.rejectWith(new Error('denied'));
    q<HTMLButtonElement>('cert-copy')!.click();
    await settle();
    expect(q('cert-copy-status')!.textContent).toContain('could not copy');
    expect(q<HTMLInputElement>('cert-link')!.value).toBe(`${SITE_URL}/certificate/AL-7K2M-9QXD`);
  });

  it('is kept out of search results', async () => {
    await create();
    const robots = TestBed.inject(Meta).getTag('name="robots"');
    expect(robots?.content).toContain('noindex');
  });

  it('records one view, and not again when the page redraws', async () => {
    await create();
    expect(analytics.track).toHaveBeenCalledOnceWith('certificate_viewed', 'final-exam');
    await useArabic();
    TestBed.inject(LanguageService);
    await settle();
    expect(analytics.track).toHaveBeenCalledTimes(1);
  });

  it('an id nobody holds says it could not find the certificate', async () => {
    await create(new ExamApiError(404, 'not_found'), 'AL-0000-0000');
    expect(q('cert-not-found')!.textContent).toContain("We couldn't find this certificate");
    expect(q('cert-name')).toBeNull();
    expect(q('cert-download')).toBeNull();
    expect(analytics.track).not.toHaveBeenCalled();
  });

  it('a lost connection is not "not found": it says so and can be tried again', async () => {
    await create(new ExamApiError(0, 'unreachable'));
    expect(q('cert-not-found')).toBeNull();
    expect(q('cert-error')!.textContent).toContain('could not reach the server');
    api.certificate.and.resolveTo(CERT);
    q<HTMLButtonElement>('cert-retry')!.click();
    await settle();
    expect(q('cert-name')).not.toBeNull();
    expect(q('cert-error')).toBeNull();
  });

  it('keeps the certificate in English and the page around it in Arabic', async () => {
    await create();
    await useArabic();
    TestBed.inject(LanguageService);
    await settle();
    expect(q('cert-verified')!.textContent).toContain('شهادة موثّقة');
    expect(q('cert-download')!.textContent).toContain('PDF');
    expect(text()).toContain('This is to certify that');
    const shown = visibleText(el);
    expect(RAW_KEY.test(shown)).withContext(shown).toBeFalse();
    expect(physicalClasses(el)).toEqual([]);
    const audit = auditArabicScreen(el);
    expect(audit.englishRuns).withContext(audit.englishRuns.join(' | ')).toEqual([]);
    expect(audit.directionMix).withContext(audit.directionMix.join(' | ')).toEqual([]);
  });
});
