import { ChangeDetectionStrategy, Component, computed, effect, inject, untracked } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TOPICS } from '../../core/data/topics';
import { LearningFacade } from '../../core/services/learning.facade';
import { ProgressService } from '../../core/services/progress.service';
import { SidebarStateService } from '../../core/services/sidebar-state.service';
import { BuildProgressService } from '../../workspace/build-progress.service';
import { hasTask } from '../../workspace/task-topics';
import { IconComponent } from '../../shared/icon.component';
import { GROUP_ICONS } from '../../shared/learning-icons';
import { TOPIC_STATUS_LABELS, TopicStatusIconComponent } from './topic-status-icon.component';
import { DataTextPipe } from '../../core/i18n/data-text.pipe';
import { LanguageService } from '../../core/i18n/language.service';
import { TranslatePipe } from '../../core/i18n/translate.pipe';
import type { TopicId } from '../../core/models/learning.models';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-curriculum-tree',
  standalone: true,
  imports: [RouterLink, IconComponent, TopicStatusIconComponent, TranslatePipe, DataTextPipe],
  template: `
    <!-- relative: keeps the absolutely positioned sr-only labels inside the scrolling list. -->
    <nav [attr.aria-label]="'sidebar.curriculum' | t" class="relative flex-1 overflow-y-auto px-2 py-3">
      <ul class="space-y-1">
        @for (group of facade.groups(); track group.id) {
          <li>
            <button
              type="button"
              [attr.aria-expanded]="isExpanded(group.id)"
              [attr.aria-controls]="'curriculum-group-' + group.id"
              (click)="sidebarState.toggleGroup(group.id)"
              class="flex min-h-11 w-full items-center gap-2.5 rounded-xl px-2.5 text-start transition hover:bg-stone-800"
            >
              <app-icon [name]="groupIcons[group.id]" class="h-[18px] w-[18px] shrink-0 text-gold-400" />
              <span class="flex-1 truncate text-[13px] font-semibold text-stone-200">{{ group.title | data: 'groups' : group.id }}</span>
              <span class="text-xs tabular-nums text-stone-500">
                <bdi dir="ltr"> {{ group.completedCount }}/{{ group.topics.length }} </bdi>
                <span class="sr-only">{{ 'sidebar.topicsCompleted' | t }}</span>
              </span>
              <app-icon name="chevron-down" class="h-4 w-4 shrink-0 text-stone-500 transition" [class.rotate-180]="isExpanded(group.id)" />
            </button>

            @if (isExpanded(group.id)) {
              <!-- A line runs down from the group's icon (the icon's centre is 19px in), and each topic hangs off it on a short branch. -->
              <ul [id]="'curriculum-group-' + group.id" class="ms-[1.1875rem] mt-0.5 space-y-0.5 border-s border-stone-800 pb-1" data-testid="curriculum-branch">
                @for (topic of group.topics; track topic.id) {
                  <li class="relative ps-3.5">
                    <span aria-hidden="true" class="absolute start-0 top-[22px] w-3 border-t border-stone-800"></span>
                    <a
                      [routerLink]="['/learn', topic.id]"
                      [attr.aria-current]="isCurrentTopic(topic.id) ? (isTopicOverview(topic.id) ? 'page' : 'true') : null"
                      [attr.title]="topic.title"
                      class="flex min-h-11 items-center gap-2.5 rounded-xl pe-2.5 ps-2 text-sm transition"
                      [class]="isCurrentTopic(topic.id) ? 'bg-gold-500/10 text-gold-300' : 'text-stone-300 hover:bg-stone-800 hover:text-stone-100'"
                    >
                      <app-topic-status-icon [status]="topic.status" [fraction]="sectionFraction(topic.id)" />
                      <span class="min-w-0 flex-1 truncate font-medium"><bdi [attr.lang]="englishOnly()">{{ topic.title }}</bdi></span>
                      <span class="sr-only">, {{ statusLabels[topic.status] | data: 'status' : topic.status }}</span>
                    </a>

                    <!-- The current topic opens onto its sections -->
                    @if (isCurrentTopic(topic.id)) {
                      <!-- The open lesson's steps sit in a tinted well with a gold edge, so they read as one block under their topic. -->
                      <ul class="mb-1 ms-3 mt-0.5 space-y-0.5 rounded-none border-s-2 border-gold-400 bg-gold-500/[0.06] py-1 pe-1 ps-2" data-testid="curriculum-sections">
                        @for (sec of topic.sections; track sec.id) {
                          <li>
                            <a
                              [routerLink]="['/learn', topic.id, sec.id]"
                              [attr.aria-current]="isCurrentSection(topic.id, sec.id) ? 'page' : null"
                              [attr.title]="sec.title"
                              class="flex min-h-10 items-center gap-2 rounded-lg px-2 text-[13px] transition"
                              [class]="isCurrentSection(topic.id, sec.id) ? 'bg-gold-500/15 font-semibold text-gold-300' : 'text-stone-300 hover:bg-stone-800 hover:text-stone-100'"
                            >
                              @if (progress.isSectionDone(topic.id, sec.id)) {
                                <app-icon name="check" class="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                              } @else {
                                <span aria-hidden="true" class="grid h-3.5 w-3.5 shrink-0 place-items-center">
                                  <span class="h-1.5 w-1.5 rounded-full" [class]="isCurrentSection(topic.id, sec.id) ? 'bg-gold-400' : 'bg-stone-600'"></span>
                                </span>
                              }
                              <span class="min-w-0 flex-1 truncate"><bdi [attr.lang]="englishOnly()">{{ sec.title }}</bdi></span>
                              @if (progress.isSectionDone(topic.id, sec.id)) {
                                <span class="sr-only">{{ 'common.doneSuffix' | t }}</span>
                              }
                            </a>
                          </li>
                        }

                        <!-- The steps after the sections: an optional build task, then the quiz. -->
                        @if (hasTask(topic.id)) {
                          <li>
                            <a
                              [routerLink]="['/learn', topic.id, 'build']"
                              [attr.aria-current]="isCurrentSection(topic.id, 'build') ? 'page' : null"
                              [attr.title]="'sidebar.buildItTitle' | t"
                              data-testid="sidebar-build"
                              class="flex min-h-10 items-center gap-2 rounded-lg px-2 text-[13px] transition"
                              [class]="isCurrentSection(topic.id, 'build') ? 'bg-gold-500/15 font-semibold text-gold-300' : build.isBuilt(topic.id) ? 'text-stone-300 hover:bg-stone-800 hover:text-stone-100' : 'text-gold-300 hover:bg-gold-500/10'"
                            >
                              @if (build.isBuilt(topic.id)) {
                                <app-icon name="check" class="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                              } @else {
                                <app-icon name="code" class="h-3.5 w-3.5 shrink-0" />
                              }
                              <span class="min-w-0 flex-1 truncate">{{ 'sidebar.buildIt' | t }}</span>
                              @if (build.isBuilt(topic.id)) {
                                <span class="sr-only">{{ 'common.doneSuffix' | t }}</span>
                              } @else if (build.isNew(topic.id)) {
                                <span class="shrink-0 rounded-full bg-gold-500/15 px-1.5 text-[10px] font-semibold text-gold-300" data-testid="sidebar-build-new">{{ 'sidebar.new' | t }}</span>
                              } @else {
                                <span class="shrink-0 text-[10px] text-stone-500">{{ 'sidebar.optional' | t }}</span>
                              }
                            </a>
                          </li>
                        }
                        <li>
                          @if (progress.allSectionsDone(topic.id)) {
                            <a
                              [routerLink]="['/learn', topic.id, 'quiz']"
                              [attr.aria-current]="isCurrentSection(topic.id, 'quiz') ? 'page' : null"
                              data-testid="sidebar-quiz"
                              class="flex min-h-10 items-center gap-2 rounded-lg px-2 text-[13px] transition"
                              [class]="isCurrentSection(topic.id, 'quiz') ? 'bg-gold-500/15 font-semibold text-gold-300' : 'text-stone-400 hover:bg-stone-800 hover:text-stone-100'"
                            >
                              <app-icon name="help" class="h-3.5 w-3.5 shrink-0" />
                              <span class="min-w-0 flex-1 truncate">{{ 'sidebar.quiz' | t }}</span>
                            </a>
                          } @else {
                            <span aria-disabled="true" data-testid="sidebar-quiz-locked" [attr.title]="'sidebar.quizLockedTitle' | t" class="flex min-h-10 cursor-not-allowed items-center gap-2 rounded-lg px-2 text-[13px] text-stone-500">
                              <app-icon name="lock" class="h-3.5 w-3.5 shrink-0" />
                              <span class="min-w-0 flex-1 truncate">{{ 'sidebar.quiz' | t }}</span>
                              <span class="sr-only">{{ 'sidebar.quizLockedSr' | t }}</span>
                            </span>
                          }
                        </li>
                      </ul>
                    }
                  </li>
                }
              </ul>
            }
          </li>
        }
      </ul>
    </nav>
  `,
})
export class CurriculumTreeComponent {
  readonly facade = inject(LearningFacade);
  readonly progress = inject(ProgressService);
  protected readonly build = inject(BuildProgressService);
  protected readonly sidebarState = inject(SidebarStateService);

  protected readonly groupIcons = GROUP_ICONS;
  protected readonly statusLabels = TOPIC_STATUS_LABELS;
  private readonly language = inject(LanguageService);
  protected readonly englishOnly = computed(() => (this.language.lang() === 'ar' ? 'en' : null));

  constructor() {
    // Open the group of the topic being studied whenever the learner arrives in it (other groups keep their state).
    // With no topic in view and nothing open yet, start with the first group.
    effect(() => {
      const topic = TOPICS.find((t) => this.isCurrentTopic(t.id as TopicId));
      untracked(() => {
        const expanded = this.sidebarState.expandedGroups();
        const group = topic?.group ?? (expanded.size === 0 ? 'fundamentals' : null);
        if (group && !expanded.has(group)) this.sidebarState.toggleGroup(group);
      });
    });
  }

  protected hasTask(topicId: TopicId): boolean {
    return hasTask(topicId);
  }

  isExpanded(groupId: string): boolean {
    return this.sidebarState.expandedGroups().has(groupId);
  }

  sectionFraction(topicId: TopicId): number {
    const topic = TOPICS.find((t) => t.id === topicId);
    if (!topic?.sections.length) return 0;
    return topic.sections.filter((s) => this.progress.isSectionDone(topicId, s.id)).length / topic.sections.length;
  }

  // Reads facade.currentUrl (a signal), so these checks re-run on every navigation.
  private path(): string {
    return this.facade.currentUrl().split('?')[0].split('#')[0];
  }

  isCurrentTopic(topicId: TopicId): boolean {
    const base = `/learn/${topicId}`;
    const path = this.path();
    return path === base || path.startsWith(`${base}/`);
  }

  isTopicOverview(topicId: TopicId): boolean {
    return this.path() === `/learn/${topicId}`;
  }

  isCurrentSection(topicId: TopicId, sectionId: string): boolean {
    return this.path() === `/learn/${topicId}/${sectionId}`;
  }
}
