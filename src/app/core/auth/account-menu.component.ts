import { ChangeDetectionStrategy, Component, ElementRef, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

import { IconComponent } from '../../shared/icon.component';
import { TranslatePipe } from '../i18n/translate.pipe';
import { LearningFacade } from '../services/learning.facade';
import { translator } from '../i18n/translator';
import { ToastService } from '../services/toast.service';
import { accountEn } from '../../account/account.en';
import { AccountService } from './account.service';
import { WorkspaceSyncService } from '../../workspace/workspace-sync.service';
import { ProgressSyncService } from './progress-sync.service';

/** The navbar's account corner: "Sign in" for a guest, an avatar with a small menu for someone signed in. */
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-account-menu',
  imports: [RouterLink, IconComponent, TranslatePipe],
  host: {
    class: 'relative flex min-w-[3.75rem] shrink-0 justify-end',
    '(document:click)': 'onDocumentClick($event)',
    '(document:keydown.escape)': 'open.set(false)',
  },
  template: `
    <!-- Hold the corner empty for a moment so a signed-in visitor does not see "Sign in" flash. If the server is slow
         to wake up, offer "Sign in" anyway rather than leave a guest without it for a minute. -->
    @if (!account.ready() && !account.waking()) {
      <span class="block h-8 w-8" aria-hidden="true"></span>
    } @else if (!account.signedIn()) {
      <a
        routerLink="/login" [queryParams]="returnTo()" data-testid="nav-sign-in"
        class="inline-flex min-h-10 items-center whitespace-nowrap rounded-lg px-2.5 text-xs font-semibold text-gold-300 transition hover:bg-gold-500/10"
      >{{ 'account.signIn' | t }}</a>
    } @else {
      <button
        type="button" (click)="open.set(!open())" [attr.aria-expanded]="open()" aria-haspopup="menu" [attr.aria-label]="'account.menu' | t"
        data-testid="nav-account"
        class="flex h-8 w-8 items-center justify-center rounded-full bg-gold-500/20 text-sm font-bold text-gold-300 transition hover:bg-gold-500/30"
      >{{ initials() }}</button>

      @if (open()) {
        <div role="menu" class="motion-pop-in absolute end-0 top-11 z-40 w-64 origin-top-right rtl:origin-top-left rounded-2xl border border-stone-800 bg-stone-900 p-2 shadow-float">
          <div class="px-3 py-2">
            <p dir="auto" class="truncate text-sm font-semibold text-stone-100">{{ account.name() }}</p>
            <p dir="ltr" class="truncate text-xs text-stone-400 rtl:text-end">{{ account.user()?.email }}</p>
          </div>
          <button
            type="button" role="menuitem" (click)="signOut()" data-testid="nav-sign-out"
            class="flex min-h-11 w-full items-center gap-2 rounded-xl px-3 text-sm font-semibold text-stone-300 transition hover:bg-stone-800 hover:text-stone-100"
          >
            <app-icon name="log-out" class="h-4 w-4 rtl:-scale-x-100" />
            {{ 'account.signOut' | t }}
          </button>
        </div>
      }
    }
  `,
})
export class AccountMenuComponent {
  protected readonly account = inject(AccountService);
  private readonly sync = inject(ProgressSyncService);
  private readonly workspaceSync = inject(WorkspaceSyncService);
  private readonly toast = inject(ToastService);
  private readonly accountTr = translator('account', accountEn);
  private readonly facade = inject(LearningFacade);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  protected readonly open = signal(false);

  protected readonly initials = computed(() => {
    const parts = this.account.name().trim().split(/\s+/).filter(Boolean);
    return parts.map((w) => w[0].toUpperCase()).slice(0, 2).join('') || '?';
  });

  /** Sign in sends the visitor back to the page they were on. */
  protected readonly returnTo = computed(() => {
    const url = this.facade.currentUrl();
    return url && url !== '/' ? { returnUrl: url } : {};
  });

  protected onDocumentClick(event: Event): void {
    if (this.open() && !this.host.nativeElement.contains(event.target as Node)) this.open.set(false);
  }

  protected async signOut(): Promise<void> {
    this.open.set(false);
    // The code project goes first: signing out clears this browser's copy once the account holds everything.
    await this.workspaceSync.flush().catch(() => undefined);
    await this.sync.signOut();
    this.toast.info(this.accountTr('signedOutTitle'), this.accountTr('signedOutBody'));
  }
}
