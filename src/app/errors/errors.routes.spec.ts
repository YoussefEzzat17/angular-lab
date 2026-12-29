import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';

import { NotFoundComponent } from '../pages/not-found/not-found.component';
import { arabicGuard } from '../core/i18n/arabic-routes';
import { LanguageService } from '../core/i18n/language.service';
import { ErrorPageComponent } from './error-page.component';
import { ErrorsIndexComponent } from './errors-index.component';
import { ERRORS_ROUTES } from './errors.routes';
import { ERROR_INDEX } from './error-index';
import { errorBySlug } from './errors-data';

describe('ERRORS_ROUTES', () => {
  async function open(url: string) {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([
          { path: 'errors', loadChildren: () => ERRORS_ROUTES },
          { path: 'ar', canActivate: [arabicGuard], children: [{ path: 'errors', loadChildren: () => ERRORS_ROUTES }] },
          { path: '**', component: NotFoundComponent },
        ]),
      ],
    });
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl(url);
    harness.detectChanges();
    await harness.fixture.whenStable();
    harness.detectChanges();
    return harness;
  }

  it('has the index and one literal route per error', () => {
    expect(ERRORS_ROUTES.length).toBe(ERROR_INDEX.length + 1);
    expect(ERRORS_ROUTES[0].path).toBe('');
    expect(ERRORS_ROUTES.slice(1).map((r) => r.path)).toEqual(ERROR_INDEX.map((e) => e.slug));
  });

  it('shows the index at /errors', async () => {
    const harness = await open('/errors');
    expect(harness.routeNativeElement?.querySelector('h1')?.textContent).toContain('Angular errors explained');
    expect(harness.routeDebugElement?.componentInstance).toBeInstanceOf(ErrorsIndexComponent);
  });

  it('shows one error at /errors/ng0201', async () => {
    const harness = await open('/errors/ng0201');
    expect(harness.routeDebugElement?.componentInstance).toBeInstanceOf(ErrorPageComponent);
    expect(harness.routeNativeElement?.querySelector('h1')?.textContent).toContain('NG0201');
  });

  it('shows the site 404 for an error that has no page (Review Focus 1)', async () => {
    const harness = await open('/errors/ng9999');
    expect(harness.routeDebugElement?.componentInstance).toBeInstanceOf(NotFoundComponent);
    expect(harness.routeNativeElement?.querySelector('h1')?.textContent).not.toContain('ng9999');
    expect(TestBed.inject(Router).url).toBe('/errors/ng9999');
  });

  it('writes the Arabic heading at /ar/errors/ng0201 (Review Focus 2)', async () => {
    const harness = await open('/ar/errors/ng0201');
    expect(TestBed.inject(LanguageService).lang()).toBe('ar');
    expect(harness.routeNativeElement?.querySelector('h1')?.textContent?.trim()).toBe(errorBySlug('ng0201')!.ar.heading);
    expect(document.documentElement.lang).toBe('ar');
    expect(document.documentElement.dir).toBe('rtl');
  });
});
