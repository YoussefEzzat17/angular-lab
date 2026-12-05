import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';

import { AccountService } from '../core/auth/account.service';
import { translator } from '../core/i18n/translator';
import { WorkspaceService } from './workspace.service';
import { WorkspaceSyncService } from './workspace-sync.service';
import { workspaceEn } from './workspace.en';

/** Where the learner's code is safe right now: this browser only, or this browser and their account. */
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-save-status',
  template: `
    <!-- A pill with no hover or pointer: it reports, it is not a button. Below xl the header has no room for the
         sentence, so only the light shows; the words stay for screen readers and in the tooltip. -->
    <span class="flex min-w-0 items-center gap-1.5 text-xs text-stone-400 xl:rounded-full xl:border xl:border-stone-800 xl:bg-stone-950/40 xl:px-2.5 xl:py-1"
          aria-live="polite" data-testid="save-state" [attr.title]="text()">
      <span class="h-2 w-2 shrink-0 rounded-full xl:h-1.5 xl:w-1.5" [class]="settled() ? 'bg-emerald-400' : 'bg-gold-400'" aria-hidden="true"></span>
      <span class="sr-only xl:not-sr-only xl:truncate">{{ text() }}</span>
    </span>
  `,
})
export class SaveStatusComponent {
  private readonly workspace = inject(WorkspaceService);
  private readonly account = inject(AccountService);
  private readonly sync = inject(WorkspaceSyncService);
  private readonly tr = translator('workspace', workspaceEn);

  /** Saved for good: in this browser for a guest, in the account once synced. */
  protected readonly settled = computed(() => {
    if (this.workspace.saveState() === 'saving') return false;
    if (!this.account.signedIn()) return true;
    return this.sync.status() !== 'error' && this.sync.status() !== 'syncing' && !this.sync.dirty();
  });

  protected readonly text = computed(() => {
    if (this.workspace.saveState() === 'saving') return this.tr('saving');
    if (!this.account.signedIn()) return this.tr('savedBrowser');
    switch (this.sync.status()) {
      case 'error':
        // The code is safe here, so say so briefly. The reason (offline, server asleep) does not change what the learner can do.
        return this.tr('savedRetrying');
      case 'syncing':
        return this.tr('savingAccount');
      default:
        return this.sync.dirty() ? this.tr('savingAccount') : this.tr('savedAccount');
    }
  });
}
