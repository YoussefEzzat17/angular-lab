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
  template: `<span class="text-xs text-stone-400" aria-live="polite" data-testid="save-state">{{ text() }}</span>`,
})
export class SaveStatusComponent {
  private readonly workspace = inject(WorkspaceService);
  private readonly account = inject(AccountService);
  private readonly sync = inject(WorkspaceSyncService);
  private readonly tr = translator('workspace', workspaceEn);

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
