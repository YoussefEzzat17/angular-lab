import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { DemoNoteComponent } from '../../shared/demo-note.component';
import { FavoritesService } from '../../core/services/favorites.service';
import { EmptyStateComponent } from '../../shared/empty-state.component';
import { ProductService } from '../../core/services/product.service';
import { StockStatusPipe } from '../../pipes/stock-status.pipe';
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-favorites',
  standalone: true,
  imports: [DemoNoteComponent, RouterLink, CurrencyPipe, DatePipe, StockStatusPipe, EmptyStateComponent],
  template: `
    <section class="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      <app-demo-note class="mb-8" />
      <p class="text-sm font-semibold text-gold-400">YOUR COLLECTION</p>
      <h1 class="mt-1 text-3xl font-bold sm:text-4xl">Favorites</h1>
      @if (favoritesList().length) {
        <div class="mt-8 grid gap-5 md:grid-cols-2">
          @for (product of favoritesList(); track product.id) {
            <article class="rounded-2xl bg-stone-900 p-5 shadow-card ring-1 ring-stone-800">
              <div class="flex gap-4">
                <img [src]="product.imageUrl" [alt]="product.name" class="h-20 w-20 shrink-0 rounded-xl object-cover sm:h-24 sm:w-24" />
                <div class="min-w-0">
                  <h2 class="text-xl font-bold">{{ product.name }}</h2>
                  <p class="mt-1 font-semibold">{{ product.price | currency }}</p>
                  <p class="mt-2 text-sm text-stone-400">{{ product.stock | stockStatus }} · Favorited {{ favorites.addedDates.get(product.id) | date:'mediumDate' }}</p>
                  <a [routerLink]="['/products', product.id]" class="mt-1 inline-flex min-h-11 items-center text-sm font-semibold text-gold-400 hover:underline">View details →</a>
                </div>
              </div>
            </article>
          }
        </div>
      } @else {
        <app-empty-state class="mt-8" icon="bookmark" heading="No favorites yet" message="Tap the heart on any title card to build your collection." ctaLabel="Browse titles" ctaLink="/products" />
      }
    </section>
  `,
})
export class FavoritesComponent { readonly favorites = inject(FavoritesService); private products = inject(ProductService); readonly favoritesList = computed(() => this.products.products.filter((product) => this.favorites.ids().includes(product.id))); }
