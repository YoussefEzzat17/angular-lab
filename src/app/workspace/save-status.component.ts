import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';

import { AccountService } from '../core/auth/account.service';
import { WorkspaceService } from './workspace.service';
import { WorkspaceSyncService } from './workspace-sync.service';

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

  protected readonly text = computed(() => {
    if (this.workspace.saveState() === 'saving') return 'Saving…';
    if (!this.account.signedIn()) return 'Saved in this browser';
    switch (this.sync.status()) {
      case 'error':
        // The code is safe here, so say so briefly. The reason (offline, server asleep) does not change what the learner can do.
        return 'Saved · retrying sync';
      case 'syncing':
        return 'Saving to your account…';
      default:
        return this.sync.dirty() ? 'Saving to your account…' : 'Saved to your account';
    }
  });
}
