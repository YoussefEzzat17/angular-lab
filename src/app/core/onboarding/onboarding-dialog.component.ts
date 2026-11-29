import { ChangeDetectionStrategy, Component, inject, output, signal } from '@angular/core';
import { A11yModule } from '@angular/cdk/a11y';
import { translator } from '../i18n/translator';
import { ProfileService } from '../services/profile.service';
import { onboardingEn } from './onboarding.en';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-onboarding-dialog',
  standalone: true,
  imports: [A11yModule],
  template: `
    <!-- Backdrop -->
    <div class="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/80 backdrop-blur-sm p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="onboarding-title"
        cdkTrapFocus
        [cdkTrapFocusAutoCapture]="true"
        class="w-full max-w-md rounded-3xl border border-stone-800 bg-stone-900 p-8 shadow-float"
      >
        <p class="text-4xl text-center">👋</p>
        <h2 id="onboarding-title" class="mt-4 text-2xl font-bold text-center text-stone-100">
          {{ tr('welcomeTitle') }}
        </h2>
        <p class="mt-2 text-center text-stone-400">
          {{ tr('welcomeBody') }}
        </p>

        <div class="mt-7">
          <label for="onboarding-name" class="block text-sm font-semibold text-stone-300 mb-2">
            {{ tr('nameLabel') }} <span class="font-normal text-stone-500">{{ tr('optional') }}</span>
          </label>
          <input
            id="onboarding-name"
            type="text"
            [value]="name()"
            (input)="onNameInput($event)"
            (keydown.enter)="done()"
            [placeholder]="tr('namePlaceholder')"
            maxlength="40"
            class="w-full rounded-xl border border-stone-700 bg-stone-800 px-4 py-3 text-stone-100 placeholder:text-stone-500 focus:border-gold-500 focus:outline-none"
          />
        </div>

        <div class="mt-6 flex flex-col gap-3">
          <button
            type="button"
            (click)="done()"
            class="w-full rounded-xl bg-gold-solid py-3 font-semibold text-white transition hover:bg-gold-solid-hover"
          >
            {{ tr('start') }}
          </button>
          <button
            type="button"
            (click)="skip()"
            class="w-full rounded-xl py-2 text-sm text-stone-500 transition hover:text-stone-300"
          >
            {{ tr('skip') }}
          </button>
        </div>
      </div>
    </div>
  `,
})
export class OnboardingDialogComponent {
  private readonly profile = inject(ProfileService);
  protected readonly tr = translator('onboarding', onboardingEn);
  readonly closed = output<void>();

  readonly name = signal('');

  onNameInput(event: Event): void {
    this.name.set((event.target as HTMLInputElement).value);
  }

  done(): void {
    const name = this.name();
    if (name.trim()) { this.profile.setName(name); }
    this.profile.finishOnboarding();
    this.closed.emit();
  }

  skip(): void {
    this.profile.finishOnboarding();
    this.closed.emit();
  }
}
