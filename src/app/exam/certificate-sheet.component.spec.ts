import { ComponentFixture, TestBed } from '@angular/core/testing';

import { resetLanguage, useArabic } from '../testing/arabic';
import { CertificateSheetComponent } from './certificate-sheet.component';
import type { CertificateView } from './exam.models';

const CERT: CertificateView = {
  id: 'AL-7K2M-9QXD',
  holderName: 'Sara Ali',
  percent: 92,
  distinction: true,
  issuedAt: '2026-12-05T10:00:00Z',
};

describe('CertificateSheetComponent', () => {
  afterEach(resetLanguage);

  let fixture: ComponentFixture<CertificateSheetComponent>;
  let el: HTMLElement;

  function create(certificate: CertificateView = CERT) {
    fixture = TestBed.createComponent(CertificateSheetComponent);
    fixture.componentRef.setInput('certificate', certificate);
    el = fixture.nativeElement;
    fixture.detectChanges();
  }

  const text = () => el.textContent!.replace(/\s+/g, ' ').trim();
  const q = (testId: string) => el.querySelector<HTMLElement>(`[data-testid="${testId}"]`);

  it('shows the holder, the score, the date, the id and where to verify it', () => {
    create();
    expect(q('cert-name')!.textContent!.trim()).toBe('Sara Ali');
    expect(text()).toContain('Certificate');
    expect(text()).toContain('of Completion');
    expect(text()).toContain('Angular Lab Final Exam');
    expect(q('cert-score')!.textContent).toContain('92%');
    expect(q('cert-date')!.textContent!.trim()).toBe('5 December 2026');
    expect(q('cert-id')!.textContent).toContain('AL-7K2M-9QXD');
    expect(q('cert-verify')!.textContent).toContain('angular-lab-omega.vercel.app/certificate/AL-7K2M-9QXD');
  });

  it('names the founder who signs it', () => {
    create();
    expect(q('cert-signature')!.textContent).toContain('Youssef Ezzat');
    expect(text()).toContain('Founder, Angular Lab');
  });

  it('a distinction gets the gold seal, a plain pass a quieter one', () => {
    create();
    expect(q('cert-seal')!.textContent).toMatch(/with distinction/i);
    expect(q('cert-seal')!.dataset['kind']).toBe('distinction');
    create({ ...CERT, percent: 75, distinction: false });
    expect(q('cert-seal')!.textContent).toMatch(/passed/i);
    expect(q('cert-seal')!.textContent).not.toMatch(/distinction/i);
    expect(q('cert-seal')!.dataset['kind']).toBe('passed');
  });

  it('gives the date by the same clock as the PDF (UTC), so a late-evening issue shows the same day everywhere', () => {
    create({ ...CERT, issuedAt: '2026-12-05T23:30:00Z' });
    expect(q('cert-date')!.textContent!.trim()).toBe('5 December 2026');
  });

  it('shrinks the name step by step so the longest name still fits on one sheet', () => {
    create({ ...CERT, holderName: 'Sara Ali' });
    expect(q('cert-name')!.dataset['size']).toBe('large');
    create({ ...CERT, holderName: 'Muhammad Abdelrahman Al-Hashimi Ibn Khaled' });
    expect(q('cert-name')!.dataset['size']).toBe('medium');
    create({ ...CERT, holderName: 'Abdelrahman Muhammad Mahmoud Ibrahim Al-Hashimi Ibn Khalid Al-S' });
    expect(q('cert-name')!.dataset['size']).toBe('small');
  });

  it('has the proportions of an A4 landscape page, like the PDF', () => {
    create();
    const sheet = q('cert-sheet')!;
    const { width, height } = sheet.getBoundingClientRect();
    expect(width).toBeGreaterThan(0);
    expect(width / height).toBeCloseTo(842 / 595, 1);
  });

  it('is English and left to right whatever the site language is, as the PDF is', async () => {
    create();
    await useArabic();
    fixture.detectChanges();
    const sheet = q('cert-sheet')!;
    expect(sheet.getAttribute('dir')).toBe('ltr');
    expect(sheet.getAttribute('lang')).toBe('en');
    expect(text()).toContain('This is to certify that');
  });

  it('uses the printed typefaces: Playfair Display for the name, Cormorant for the headings, a handwriting font for the signature', () => {
    create();
    expect(getComputedStyle(q('cert-name')!).fontFamily).toContain('Playfair Display');
    expect(getComputedStyle(q('cert-title')!).fontFamily).toContain('Cormorant Garamond');
    expect(getComputedStyle(q('cert-signature')!).fontFamily).toContain('Mrs Saint Delafield');
  });
});
