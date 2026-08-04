import { fmt, fmtQty } from '../constants';

export interface CartItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  atomicUnit: string;
  /** Libellé du palier de vente choisi (ex: "Carton de 12") — absent = vente à l'unité atomique. */
  soldAsLabel?: string;
  category: string;
  color: string;
  icon: string;
}

export interface RenderInterfaceBasket {
  receiptNumber: string;
  receiptDate: string;
  onClickValidation?: () => void;
  onClickRemoveCard?: (cartItem: CartItem) => void;
}

export class Basket {
  private el: HTMLElement;
  private carts: CartItem[];
  private onClickRemoveCard?: (cartItem: CartItem) => void;

  constructor(mountPoint: HTMLElement) {
    this.el = mountPoint;
    this.carts = [];
  }

  getItems() {
    return this.carts;
  }
  setItems(_items : CartItem[]) {
    this.carts = _items;
    this.renderCart();
  }

  resetItems() {
    this.setItems([]);
  }

  addToCart(item: CartItem): void {
    // Fusion par (name, soldAsLabel) : un même article vendu dans deux modes
    // différents (ex: "3 pièces" puis "1 Carton de 12") ne doit jamais être
    // confondu en une seule ligne — chaque mode a son propre prix et ratio.
    const existing = this.carts.find(
      (i) => i.name === item.name && i.soldAsLabel === item.soldAsLabel
    );
    if (existing) {
      existing.quantity += item.quantity;
    } else {
      this.carts.push(item);
    }
    this.renderCart();
  }

  removeFromCart(idx: number): void {
    this.carts.splice(idx, 1);
    this.renderCart();
  }

  toggleVisibilityOfTheCartPanel() {
    this.el.querySelector<HTMLElement>("#panel-cart")?.classList.toggle("visible")
  }

  render(renderInterfaceBasket: RenderInterfaceBasket): void {
    this.onClickRemoveCard = renderInterfaceBasket.onClickRemoveCard;

    this.el.innerHTML = `
      <aside class="tab-panel cart-panel" id="panel-cart">
        <div class="cart-header">
          <h3 id="cart-count-label">0 ARTICLES</h3>
          <div class="ticket-meta" id="ticket-meta">Reçu n° ${renderInterfaceBasket.receiptNumber} · ${renderInterfaceBasket.receiptDate}</div>
        </div>
        <div class="receipt">
          <div class="cart-list" id="cart-list"></div>
        </div>
        <div class="receipt-tear"></div>
        <div class="bottom-summary">
          <div class="sum-row"><span>Sous-total</span><span id="sum-subtotal">0 F</span></div>
          <div class="sum-row total"><span>Total</span><span class="amt" id="sum-total">0 F</span></div>
          <button class="btn-validate" id="btn-validate">Valider la vente →</button>
        </div>
      </aside>
    `;

    this.el.querySelector('.btn-validate')?.addEventListener('click', () => {
      renderInterfaceBasket.onClickValidation?.();
      this.renderCart();
    });

    this.renderCart();
  }

  private renderCart(): void {
    const count = this.carts.reduce((s, i) => s + i.quantity, 0);
    const total = this.carts.reduce((s, i) => s + i.quantity * i.price, 0);

    const countLabel = this.el.querySelector('#cart-count-label');
    const subtotal = this.el.querySelector('#sum-subtotal');
    const sumTotal = this.el.querySelector('#sum-total');
    const cartList = this.el.querySelector('#cart-list');

    if (!countLabel || !subtotal || !sumTotal || !cartList) return;

    countLabel.textContent = `${count} ${count === 1 ? 'ARTICLE' : 'ARTICLES'}`;
    subtotal.textContent = fmt(total);
    sumTotal.textContent = fmt(total);

    if (this.carts.length === 0) {
      cartList.innerHTML = `<div class="empty-state"><span class="mark">Panier vide</span>Allez dans « Produits » pour ajouter un article</div>`;
      return;
    }

    cartList.innerHTML = this.carts
      .map(
        (item, idx) => `
      <div class="cart-card">
        <div class="ic" style="background:${item.color};">${item.icon}</div>
        <div class="info">
          <div class="pname">${item.name}</div>
          <div class="pprice">${fmt(item.price)}</div>
          <div class="meta">Qté : ${item.soldAsLabel ? `${Math.round(item.quantity * 100) / 100} × ${item.soldAsLabel}` : fmtQty(item.quantity, item.atomicUnit)}</div>
        </div>
        <button class="del" data-idx="${idx}">✕</button>
      </div>`
      )
      .join('');

    this.el.querySelectorAll('.del').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = parseInt((btn as HTMLElement).dataset.idx ?? '0');
        this.onClickRemoveCard?.(this.carts[idx]);
        this.removeFromCart(idx);
      });
    });
  }
}
