import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { map } from 'rxjs';

import { translator } from '../core/i18n/translator';
import { workspaceEn } from '../workspace/workspace.en';
import { CURRENT_DRILL, DrillWorkspaceComponent } from './drill-workspace.component';
import { drillById } from './drills-data';

/** The drill in the address, kept up to date when the address changes without the page being rebuilt. */
function drillOfRoute() {
  const route = inject(ActivatedRoute);
  const find = (id: string | null) => drillById(id ?? '');
  return toSignal(route.paramMap.pipe(map((params) => find(params.get('id')))), { initialValue: find(route.snapshot.paramMap.get('id')) });
}

/**
 * /drills/:id. Finds the drill and shows it, or says it does not exist. The workspace under it is built again for each
 * drill (`track d.id`), so each drill gets its own project.
 */
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-drill-page',
  imports: [RouterLink, DrillWorkspaceComponent],
  providers: [{ provide: CURRENT_DRILL, useFactory: drillOfRoute }],
  template: `
    @for (d of current(); track d.id) {
      <app-drill-workspace [drill]="d" />
    } @empty {
      <div class="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">
        <p class="text-stone-300" data-testid="drill-not-found">{{ tr('drills.notFound') }}</p>
        <a routerLink="/drills" class="mt-3 inline-flex min-h-11 items-center font-semibold text-gold-300 hover:underline">{{ tr('drills.allDrills') }}</a>
      </div>
    }
  `,
})
export class DrillPageComponent {
  protected readonly tr = translator('workspace', workspaceEn);
  private readonly drill = inject(CURRENT_DRILL);
  /** Zero or one drill, so the @for builds the workspace again for each drill. */
  protected readonly current = computed(() => {
    const drill = this.drill();
    return drill ? [drill] : [];
  });
}
