import { ChangeDetectionStrategy, Component, inject, OnDestroy, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

import { TOPICS } from '../../core/data/topics';
import { TopicTextPipe } from '../../core/i18n/topic-text.pipe';
import { translator } from '../../core/i18n/translator';
import { FeedbackService } from '../../core/services/feedback.service';
import { ToastService } from '../../core/services/toast.service';
import { IconComponent } from '../../shared/icon.component';
import { PageHeaderComponent } from '../../shared/page-header.component';
import { feedbackEn } from './feedback.en';

const COOLDOWN_SECONDS = 10;

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
  imports: [IconComponent, PageHeaderComponent, ReactiveFormsModule, TopicTextPipe],
  styles: `
    .field {
      width: 100%;
      border-radius: 0.75rem;
      border: 1px solid rgb(var(--card-ring-strong));
      background: rgb(var(--card-surface));
      padding: 0.875rem 1rem;
      color: rgb(var(--stone-100));
      outline: none;
    }
    .field::placeholder {
      color: rgb(var(--stone-500));
    }
    select.field {
      appearance: none;
      padding-inline-end: 2.75rem;
    }
    .field.invalid {
      border-color: rgb(var(--status-rose-strong));
    }
    .error {
      display: block;
      margin-top: 0.5rem;
      font-size: 0.875rem;
      color: rgb(var(--status-rose-strong));
    }
  `,
  template: `
    <section class="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-12">
      <app-page-header [eyebrow]="tr('eyebrow')" [title]="tr('title')">
        {{ tr('intro') }}
      </app-page-header>

      <form
        [formGroup]="feedbackForm"
        (ngSubmit)="submit()"
        class="mt-8 rounded-3xl border border-stone-800 bg-stone-900 p-6 shadow-card sm:p-8"
      >
        <div class="grid gap-6 sm:grid-cols-2">
          <div>
            <label for="name" class="mb-2 block text-sm font-medium text-stone-200">{{ tr('name') }}</label>
            <input id="name" formControlName="name" [placeholder]="tr('namePlaceholder')" class="field" />
          </div>
          <div>
            <label for="email" class="mb-2 block text-sm font-medium text-stone-200">{{ tr('email') }}</label>
            <input
              id="email"
              type="email"
              formControlName="email"
              [placeholder]="tr('emailPlaceholder')"
              class="field"
              dir="ltr"
              [class.invalid]="isFieldInvalid('email')"
            />
            @if (isFieldInvalid('email')) {
              <small class="error">{{ tr('emailInvalid') }}</small>
            }
          </div>
        </div>

        <div class="mt-6 grid gap-6 sm:grid-cols-2">
          <div>
            <label for="topic" class="mb-2 block text-sm font-medium text-stone-200">{{ tr('topic') }}</label>
            <div class="relative">
              <select id="topic" formControlName="topic" class="field">
                <option value="General">{{ tr('topicGeneral') }}</option>
                @for (topic of topics; track topic.path) {
                  <option [value]="topic.title">{{ topic.title | topicText: topic.id }}</option>
                }
              </select>
              <app-icon name="chevron-down" class="pointer-events-none absolute end-4 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
            </div>
          </div>
          <div>
            <label for="type" class="mb-2 block text-sm font-medium text-stone-200">{{ tr('type') }}</label>
            <div class="relative">
              <select id="type" formControlName="feedbackType" class="field">
                <option value="Suggestion">{{ tr('typeSuggestion') }}</option>
                <option value="Bug or missing content">{{ tr('typeBug') }}</option>
                <option value="General comment">{{ tr('typeComment') }}</option>
              </select>
              <app-icon name="chevron-down" class="pointer-events-none absolute end-4 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
            </div>
          </div>
        </div>

        <div class="mt-6">
          <label for="message" class="mb-2 block text-sm font-medium text-stone-200">{{ tr('message') }}</label>
          <textarea
            id="message"
            rows="5"
            formControlName="message"
            [placeholder]="tr('messagePlaceholder')"
            class="field"
            [class.invalid]="isFieldInvalid('message')"
          ></textarea>
          @if (isFieldInvalid('message')) {
            <small class="error">
              @if (feedbackForm.get('message')?.errors?.['required']) {
                {{ tr('messageRequired') }}
              }
              @if (feedbackForm.get('message')?.errors?.['minlength']) {
                {{ tr('messageMin') }}
              }
            </small>
          }
        </div>

        <button
          type="submit"
          [disabled]="isSubmitting() || feedbackForm.invalid || isCooldown()"
          class="mt-8 w-full rounded-xl bg-gold-solid px-4 py-3.5 font-semibold text-white transition hover:bg-gold-solid-hover disabled:cursor-not-allowed disabled:opacity-50"
        >
          @if (isSubmitting()) {
            {{ tr('sending') }}
          } @else if (isCooldown()) {
            {{ tr('wait', { count: cooldownRemaining() }) }}
          } @else {
            {{ tr('send') }}
          }
        </button>
      </form>

      <p class="mt-6 text-center text-sm text-stone-500">
        {{ tr('footerBefore') }}
        <a href="https://youssef-ezzat.vercel.app/" target="_blank" rel="noopener noreferrer" class="font-semibold text-gold-300 underline-offset-4 hover:underline">Youssef</a>{{ tr('footerAfter') }}
      </p>
    </section>
  `,
})
export class FeedbackComponent implements OnDestroy {
  private readonly fb = inject(FormBuilder);
  private readonly feedback = inject(FeedbackService);
  private readonly toast = inject(ToastService);
  protected readonly tr = translator('feedback', feedbackEn);

  readonly topics = TOPICS;

  readonly feedbackForm = this.fb.group({
    name: [''],
    email: ['', [Validators.email]],
    topic: ['General'],
    feedbackType: ['Suggestion'],
    message: ['', [Validators.required, Validators.minLength(10)]],
  });

  readonly isSubmitting = signal(false);
  readonly isCooldown = signal(false);
  readonly cooldownRemaining = signal(0);

  private cooldownInterval?: ReturnType<typeof setInterval>;

  isFieldInvalid(field: string): boolean {
    const control = this.feedbackForm.get(field);
    return !!(control && control.invalid && (control.dirty || control.touched));
  }

  async submit(): Promise<void> {
    if (this.isCooldown()) return;

    if (this.feedbackForm.invalid) {
      Object.values(this.feedbackForm.controls).forEach((control) => control.markAsTouched());
      return;
    }

    this.isSubmitting.set(true);

    const value = this.feedbackForm.getRawValue();

    try {
      await this.feedback.sendFeedback({
        from_name: value.name?.trim() || this.tr('anonymous'),
        from_email: value.email?.trim() || this.tr('noEmail'),
        topic: value.topic ?? 'General',
        feedback_type: value.feedbackType ?? 'General comment',
        message: value.message ?? '',
      });
      this.toast.success(this.tr('toastOkTitle'), this.tr('toastOkBody'));
      this.feedbackForm.reset({ topic: 'General', feedbackType: 'Suggestion' });
      this.startCooldown();
    } catch {
      this.toast.error(this.tr('toastErrTitle'), this.tr('toastErrBody'));
    } finally {
      this.isSubmitting.set(false);
    }
  }

  private startCooldown(): void {
    this.isCooldown.set(true);
    this.cooldownRemaining.set(COOLDOWN_SECONDS);

    this.cooldownInterval = setInterval(() => {
      this.cooldownRemaining.update((value) => value - 1);
      if (this.cooldownRemaining() <= 0) {
        this.clearCooldown();
      }
    }, 1000);
  }

  private clearCooldown(): void {
    clearInterval(this.cooldownInterval);
    this.isCooldown.set(false);
    this.cooldownRemaining.set(0);
  }

  ngOnDestroy(): void {
    clearInterval(this.cooldownInterval);
  }
}
