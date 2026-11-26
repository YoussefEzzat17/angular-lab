import { ChangeDetectionStrategy, Component, inject } from '@angular/core'; import { CurrencyPipe, DatePipe, UpperCasePipe } from '@angular/common'; import { ActivatedRoute, Router } from '@angular/router'; import { ProductService } from '../../core/services/product.service'; import { CartService } from '../../core/services/cart.service'; import { ToastService } from '../../core/services/toast.service'; import { StockStatusPipe } from '../../pipes/stock-status.pipe';
import { DemoNoteComponent } from '../../shared/demo-note.component';
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-product-details',
  standalone: true,
  imports: [DemoNoteComponent, CurrencyPipe, DatePipe, UpperCasePipe, StockStatusPipe],
  template: `
    <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
      <app-demo-note class="mb-8" />
      @if (product) {
        <button type="button" (click)="backToProducts()" class="mb-5 inline-flex min-h-11 items-center font-semibold text-gold-400 hover:underline">← Back to titles</button>
        <div class="grid gap-10 rounded-3xl bg-stone-900 p-6 shadow-card ring-1 ring-stone-800 md:grid-cols-2 md:p-10">
          <img [src]="product.imageUrl" [alt]="product.name" class="h-80 w-full rounded-2xl object-cover" />
          <div>
            <p class="text-sm font-bold text-gold-400">{{ product.category | uppercase }} · Title #{{ product.id }}</p>
            <h1 class="mt-2 text-3xl font-bold sm:text-4xl">{{ product.name }}</h1>
            <p class="mt-5 text-lg text-stone-400">{{ product.description }}</p>
            <p class="mt-5 text-3xl font-bold">{{ product.price | currency }}</p>
            <p class="mt-4">Status: <strong>{{ product.stock | stockStatus }}</strong> · {{ product.stock }} available</p>
            <p class="mt-2 text-sm text-stone-500">Added on {{ product.addedOn | date:'fullDate' }}</p>
            <button type="button" (click)="addToCart()" [disabled]="product.stock === 0" class="mt-6 min-h-11 rounded-xl bg-gold-solid px-5 py-3 font-semibold text-white transition hover:bg-gold-solid-hover disabled:cursor-not-allowed disabled:bg-stone-700">{{ cart.has(product.id) ? 'In watchlist ✓ · Remove' : 'Add to watchlist' }}</button>
          </div>
        </div>
      } @else {
        <div class="rounded-2xl bg-stone-900 p-10 text-center ring-1 ring-stone-800">
          <h1 class="text-2xl font-bold">Title not found</h1>
          <button type="button" (click)="backToProducts()" class="mt-4 min-h-11 font-semibold text-gold-400 hover:underline">Back to titles</button>
        </div>
      }
    </section>
  `,
})
export class ProductDetailsComponent { private route = inject(ActivatedRoute); private products = inject(ProductService); private router = inject(Router); readonly cart = inject(CartService); private toast = inject(ToastService); readonly product = this.products.getById(Number(this.route.snapshot.paramMap.get('id'))); addToCart(): void { if (this.product) { if (this.cart.has(this.product.id)) { this.cart.remove(this.product.id); this.toast.info(`${this.product.name} removed from your watchlist`); } else if (this.cart.add(this.product) === 'added') this.toast.show(`${this.product.name} added to your watchlist`); } } backToProducts(): void { this.router.navigate(['/products']); } }
