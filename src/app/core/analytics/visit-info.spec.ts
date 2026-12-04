import { campaignSource, deviceClass, referrerSite } from './visit-info';

describe('visit info', () => {
  it('keeps only the name of the site that sent the visitor', () => {
    expect(referrerSite('https://www.linkedin.com/feed/update/secret-123?x=1', 'angular-lab-omega.vercel.app')).toBe('linkedin.com');
    expect(referrerSite('https://www.google.com/search?q=angular+signals', 'angular-lab-omega.vercel.app')).toBe('google.com');
  });

  it('treats a visit from this site, an empty referrer and nonsense as direct', () => {
    expect(referrerSite('https://angular-lab-omega.vercel.app/learn/signals', 'angular-lab-omega.vercel.app')).toBeUndefined();
    expect(referrerSite('', 'angular-lab-omega.vercel.app')).toBeUndefined();
    expect(referrerSite('not a url', 'angular-lab-omega.vercel.app')).toBeUndefined();
  });

  it('reads the source from a link we posted ourselves, and keeps it safe', () => {
    expect(campaignSource('?utm_source=LinkedIn')).toBe('linkedin');
    expect(campaignSource('?ref=x.com')).toBe('x.com');
    expect(campaignSource('?ref=<script>')).toBe('script');
    expect(campaignSource('?other=1')).toBeUndefined();
    expect(campaignSource('')).toBeUndefined();
  });

  it('sorts screens into mobile, tablet and desktop', () => {
    expect([375, 767, 768, 1023, 1024, 1920].map(deviceClass)).toEqual(['mobile', 'mobile', 'tablet', 'tablet', 'desktop', 'desktop']);
  });
});
