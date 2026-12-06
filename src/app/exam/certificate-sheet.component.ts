import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

import { SITE_URL } from '../core/services/page-seo';
import type { CertificateView } from './exam.models';

/** Longest names that still fit the sheet on one line at each size. A name is at most 60 letters. */
const LARGE_UP_TO = 26;
const MEDIUM_UP_TO = 44;

const DATE = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

/**
 * The certificate as a page on screen: the HTML twin of the PDF, with the same wording, colours and typefaces. It is
 * English and left to right whatever language the site is in, because the PDF is, and it scales with its width
 * (container units) so every line keeps its place from a phone to a desktop. The PDF's QR code is left out here: this
 * page is where the QR code leads.
 */
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-certificate-sheet',
  standalone: true,
  host: { class: 'block' },
  styles: `
    /* Self-hosted, Latin only, loaded when the sheet is first drawn. All four are under the SIL Open Font License. */
    @font-face { font-family: 'Playfair Display'; font-weight: 700; font-style: normal; font-display: swap; src: url('/fonts/playfair-display-bold-latin.woff2') format('woff2'); }
    @font-face { font-family: 'Cormorant Garamond'; font-weight: 500; font-style: normal; font-display: swap; src: url('/fonts/cormorant-garamond-500-latin.woff2') format('woff2'); }
    @font-face { font-family: 'Cormorant Garamond'; font-weight: 600; font-style: normal; font-display: swap; src: url('/fonts/cormorant-garamond-600-latin.woff2') format('woff2'); }
    @font-face { font-family: 'Mrs Saint Delafield'; font-weight: 400; font-style: normal; font-display: swap; src: url('/fonts/mrs-saint-delafield-latin.woff2') format('woff2'); }

    /* Paper, ink and gold are the certificate's own colours: it looks the same in the dark theme. 1cqw is 1% of the sheet's width. */
    .sheet {
      --paper: #fbf8f1; --ink: #1c1917; --soft: #57534e; --gold: #c9a263; --gold-deep: #8a6a2f;
      position: relative; container-type: inline-size; aspect-ratio: 842 / 595; width: 100%;
      background: var(--paper); color: var(--ink); font-family: ui-sans-serif, system-ui, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
      box-shadow: 0 1.2cqw 4cqw rgb(0 0 0 / 0.35); overflow: hidden;
    }
    .frame-outer { position: absolute; inset: 2cqw; border: 0.12cqw solid var(--gold); }
    .frame-inner { position: absolute; inset: 3cqw; border: 0.4cqw solid var(--gold); }
    .corner { position: absolute; width: 1.2cqw; height: 1.2cqw; background: var(--paper); border: 0.25cqw solid var(--gold); transform: rotate(45deg); }
    .corner.tl { top: 2.4cqw; left: 2.4cqw; } .corner.tr { top: 2.4cqw; right: 2.4cqw; }
    .corner.bl { bottom: 2.4cqw; left: 2.4cqw; } .corner.br { bottom: 2.4cqw; right: 2.4cqw; }

    .content { position: absolute; inset: 0; padding: 5.6cqw 8cqw 5.2cqw; display: flex; flex-direction: column; align-items: center; justify-content: space-between; text-align: center; }
    p { margin: 0; }
    .brand { font-weight: 700; font-size: 1.7cqw; letter-spacing: 0.04em; }
    .brand .bracket { color: var(--gold); }
    .title { font-family: 'Cormorant Garamond', Georgia, serif; font-weight: 600; font-size: 4.2cqw; letter-spacing: 0.4em; text-transform: uppercase; line-height: 1; padding-inline-start: 0.4em; }
    .subtitle { font-family: 'Cormorant Garamond', Georgia, serif; font-weight: 500; font-size: 2.3cqw; letter-spacing: 0.08em; line-height: 1; }
    .divider { display: flex; align-items: center; gap: 1.2cqw; }
    .divider .rule { width: 12cqw; height: 0.12cqw; background: var(--gold); }
    .divider .diamond { width: 0.9cqw; height: 0.9cqw; background: var(--gold); transform: rotate(45deg); }
    .lead { font-size: 1.45cqw; color: var(--soft); }
    .name {
      font-family: 'Playfair Display', Georgia, serif; font-weight: 700; line-height: 1.15; max-width: 100%;
      padding-bottom: 1cqw; border-bottom: 0.2cqw solid var(--gold); min-width: 40cqw; text-wrap: balance; overflow-wrap: anywhere;
    }
    .name[data-size='large'] { font-size: 4.75cqw; }
    .name[data-size='medium'] { font-size: 3.2cqw; }
    .name[data-size='small'] { font-size: 2.5cqw; }
    .body { font-size: 1.45cqw; line-height: 1.55; max-width: 62cqw; color: var(--ink); }

    .middle { display: flex; align-items: center; gap: 4cqw; }
    .seal {
      display: grid; place-items: center; width: 9.4cqw; height: 9.4cqw; border-radius: 50%; padding: 1cqw;
      font-weight: 700; font-size: 1cqw; letter-spacing: 0.12em; text-transform: uppercase; line-height: 1.25;
    }
    .seal[data-kind='distinction'] {
      background: radial-gradient(circle at 30% 28%, #ecd7a6, var(--gold) 58%, #a98446);
      box-shadow: 0 0 0 0.3cqw var(--paper), 0 0 0 0.55cqw var(--gold); color: var(--ink);
    }
    .seal[data-kind='passed'] { border: 0.25cqw solid var(--gold); color: var(--gold-deep); }
    .score { font-family: 'Cormorant Garamond', Georgia, serif; font-weight: 600; font-size: 2.3cqw; }
    .score b { font-family: 'Playfair Display', Georgia, serif; font-weight: 700; margin-inline-start: 0.5cqw; }

    .footer { display: flex; width: 100%; justify-content: space-around; align-items: flex-end; gap: 4cqw; }
    .col { display: flex; flex-direction: column; align-items: center; min-width: 22cqw; }
    .value { font-size: 1.6cqw; font-weight: 500; padding-bottom: 0.4cqw; }
    .signature { font-family: 'Mrs Saint Delafield', 'Brush Script MT', cursive; font-size: 4.1cqw; line-height: 0.9; padding-bottom: 0.2cqw; }
    .line { width: 100%; height: 0.14cqw; background: var(--gold); margin-bottom: 0.7cqw; }
    .label { font-size: 1.1cqw; color: var(--soft); line-height: 1.4; }
    .label.strong { color: var(--ink); font-weight: 600; font-size: 1.2cqw; }
    .verify { font-size: 1cqw; color: var(--soft); }
    .verify b { font-weight: 600; color: var(--ink); letter-spacing: 0.04em; }
  `,
  template: `
    <article class="sheet" data-testid="cert-sheet" dir="ltr" lang="en" aria-label="Certificate of Completion">
      <div class="frame-outer"></div>
      <div class="frame-inner"></div>
      <span class="corner tl"></span><span class="corner tr"></span><span class="corner bl"></span><span class="corner br"></span>

      <div class="content">
        <p class="brand"><span class="bracket">‹</span> Angular Lab <span class="bracket">›</span></p>
        <div>
          <p class="title" data-testid="cert-title">Certificate</p>
          <p class="subtitle">of Completion</p>
        </div>
        <div class="divider" aria-hidden="true"><span class="rule"></span><span class="diamond"></span><span class="rule"></span></div>
        <p class="lead">This is to certify that</p>
        <p class="name" data-testid="cert-name" [attr.data-size]="nameSize()">{{ certificate().holderName }}</p>
        <p class="body">has successfully passed the Angular Lab Final Exam, covering components, reactivity, forms, routing, services, performance, testing and security in modern Angular.</p>

        <div class="middle">
          <div class="seal" data-testid="cert-seal" [attr.data-kind]="certificate().distinction ? 'distinction' : 'passed'">
            <span>{{ certificate().distinction ? 'With distinction' : 'Passed' }}</span>
          </div>
          <p class="score" data-testid="cert-score">Score <b>{{ certificate().percent }}%</b></p>
        </div>

        <div class="footer">
          <div class="col">
            <p class="value" data-testid="cert-date">{{ date() }}</p>
            <span class="line"></span>
            <p class="label">Date of issue</p>
          </div>
          <div class="col">
            <p class="signature" data-testid="cert-signature">Youssef Ezzat</p>
            <span class="line"></span>
            <p class="label strong">Youssef Ezzat</p>
            <p class="label">Founder, Angular Lab</p>
          </div>
        </div>

        <p class="verify">
          <span data-testid="cert-id">Certificate ID <b>{{ certificate().id }}</b></span>
          ·
          <span data-testid="cert-verify">{{ verifyAddress() }}</span>
        </p>
      </div>
    </article>
  `,
})
export class CertificateSheetComponent {
  readonly certificate = input.required<CertificateView>();

  protected readonly nameSize = computed(() => {
    const length = this.certificate().holderName.length;
    return length <= LARGE_UP_TO ? 'large' : length <= MEDIUM_UP_TO ? 'medium' : 'small';
  });
  protected readonly date = computed(() => {
    const issued = new Date(this.certificate().issuedAt);
    return Number.isNaN(issued.getTime()) ? '' : DATE.format(issued);
  });
  protected readonly verifyAddress = computed(() => `${SITE_URL.replace(/^https?:\/\//, '')}/certificate/${this.certificate().id}`);
}
