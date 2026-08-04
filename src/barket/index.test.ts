// @vitest-environment jsdom
import { describe, test, expect, beforeEach, vi } from 'vitest';
import { Basket } from './index'; // À ajuster selon ton fichier
import type { CartItem, RenderInterfaceBasket } from './index';

// Mock de la fonction de formatage passée à l'affichage
vi.mock('../constants', () => ({
  fmt: (value: number) => `${value} F`,
  fmtQty: (quantity: number, unit: 'piece' | 'kg') => {
    const rounded = Math.round(quantity * 100) / 100;
    return unit === 'kg'
      ? `${rounded} kg`
      : `${rounded} ${rounded === 1 ? 'pièce' : 'pièces'}`;
  },
}));

describe('Basket Component (ms-market)', () => {
  let basket: Basket;
  let container: HTMLElement;
  let mockMeta: RenderInterfaceBasket;

  beforeEach(() => {
    container = document.createElement('div');
    document.body.innerHTML = '';
    document.body.appendChild(container);

    basket = new Basket(container);
    mockMeta = {
      receiptNumber: 'CMD-2026-0001',
      receiptDate: '23/06/2026',
    };
  });

  // TEST 1 : Structure initiale et état vide
  test('Should render initial structure with metadata and empty state', () => {
    basket.render(mockMeta);

    // Vérification des métadonnées du ticket
    const metaElement = container.querySelector('#ticket-meta');
    expect(metaElement?.textContent).toContain(
      'Reçu n° CMD-2026-0001 · 23/06/2026'
    );

    // Vérification de l'état vide par défaut
    const countLabel = container.querySelector('#cart-count-label');
    const emptyState = container.querySelector('.empty-state');
    expect(countLabel?.textContent).toBe('0 ARTICLES');
    expect(emptyState?.textContent).toContain('Panier vide');
    expect(container.querySelector('#sum-total')?.textContent).toBe('0 F');
  });

  // TEST 2 : Ajout d'articles et cumul des quantités
  test('Should add items to cart and increment qty if item already exists', () => {
    basket.render(mockMeta);

    const item1: CartItem = {
      id: '2',
      name: 'Tissu Wax',
      price: 4500,
      category: "santé",
      quantity: 1,
      atomicUnit: 'pièce',
      color: '#ff0000',
      icon: '👕',
    };
    const item2: CartItem = {
      id: '4',
      name: 'Bazin',
      price: 6000,
      category: "santé",
      quantity: 2,
      atomicUnit: 'pièce',
      color: '#0000ff',
      icon: '👗',
    };

    // Ajouter un premier article
    basket.addToCart(item1);
    expect(container.querySelector('#cart-count-label')?.textContent).toBe(
      '1 ARTICLE'
    );
    expect(container.querySelector('#sum-total')?.textContent).toBe('4500 F');

    // Ajouter un deuxième article différent
    basket.addToCart(item2);
    // Total qté: 1 + 2 = 3 articles. Total prix: 4500 + (6000 * 2) = 16500 F
    expect(container.querySelector('#cart-count-label')?.textContent).toBe(
      '3 ARTICLES'
    );
    expect(container.querySelector('#sum-total')?.textContent).toBe('16500 F');

    // Ajouter à nouveau le premier article (cumul de quantité)
    basket.addToCart(item1); // Qté de Tissu Wax passe de 1 à 2. Total qté = 4
    expect(container.querySelector('#cart-count-label')?.textContent).toBe(
      '4 ARTICLES'
    );
    expect(container.querySelector('#sum-total')?.textContent).toBe('21000 F');

    // Vérification qu'il n'y a bien que 2 cartes de produits affichées graphiquement
    expect(container.querySelectorAll('.cart-card').length).toBe(2);
  });

  // TEST 3 : Suppression d'un article
  test('Should remove item from cart when clicking the delete button', () => {
    basket.render(mockMeta);

    const item: CartItem = {
      id: '1',
      name: 'Pagne',
      price: 3000,
      category: "santé",
      quantity: 2,
      atomicUnit: 'pièce',
      color: '#green',
      icon: '🧣',
    };
    basket.addToCart(item);

    expect(container.querySelectorAll('.cart-card').length).toBe(1);

    // Simulation du clic sur le bouton de suppression (✕)
    const deleteBtn = container.querySelector('.del') as HTMLButtonElement;
    expect(deleteBtn).not.toBeNull();
    deleteBtn.click();

    // Le panier doit revenir à son état vide
    expect(container.querySelectorAll('.cart-card').length).toBe(0);
    expect(container.querySelector('#cart-count-label')?.textContent).toBe(
      '0 ARTICLES'
    );
    expect(container.querySelector('#sum-total')?.textContent).toBe('0 F');
  });

  // TEST 4 : Affichage de la quantité pour un article vendu au kg (fractionnaire)
  test('Should render a fractional kg quantity with the unit label and rounded value', () => {
    basket.render(mockMeta);

    const kgItem: CartItem = {
      id: '5',
      name: 'Riz',
      price: 500,
      category: 'alimentaire',
      quantity: 0.5,
      atomicUnit: 'kg',
      color: '#a0a0a0',
      icon: '🌾',
    };
    basket.addToCart(kgItem);

    const meta = container.querySelector('.cart-card .meta');
    expect(meta?.textContent).toBe('Qté : 0.5 kg');
  });

  // TEST 5 : La quantité au kg doit gommer les artefacts de virgule flottante
  test('Should round away floating point artifacts for kg quantities', () => {
    basket.render(mockMeta);

    const kgItem: CartItem = {
      id: '6',
      name: 'Sucre',
      price: 750,
      category: 'alimentaire',
      quantity: 0.1 + 0.2, // 0.30000000000000004 without rounding
      atomicUnit: 'kg',
      color: '#b0b0b0',
      icon: '🍬',
    };
    basket.addToCart(kgItem);

    const meta = container.querySelector('.cart-card .meta');
    expect(meta?.textContent).toBe('Qté : 0.3 kg');
  });

  // TEST 6 : Affichage de la quantité pour un article vendu à la pièce (entier)
  test('Should render an integer piece quantity with the unit label', () => {
    basket.render(mockMeta);

    const pieceItem: CartItem = {
      id: '7',
      name: 'Savon',
      price: 300,
      category: 'hygiène',
      quantity: 3,
      atomicUnit: 'pièce',
      color: '#c0c0c0',
      icon: '🧼',
    };
    basket.addToCart(pieceItem);

    const meta = container.querySelector('.cart-card .meta');
    expect(meta?.textContent).toBe('Qté : 3 pièces');
  });

  // TEST 7 : setItems() doit re-render immédiatement (ex: resynchro depuis le récap)
  test('setItems() re-renders the cart display without needing a separate call', () => {
    basket.render(mockMeta);

    const item: CartItem = {
      id: '8',
      name: 'Huile',
      price: 1500,
      category: 'alimentaire',
      quantity: 2,
      atomicUnit: 'pièce',
      color: '#a0a0a0',
      icon: '🛢️',
    };
    basket.setItems([item]);

    expect(container.querySelector('#cart-count-label')?.textContent).toBe('2 ARTICLES');
    expect(container.querySelector('.cart-card .pname')?.textContent).toBe('Huile');

    basket.setItems([]);

    expect(container.querySelector('#cart-count-label')?.textContent).toBe('0 ARTICLES');
    expect(container.querySelector('.empty-state')).toBeTruthy();
  });

  // TEST 8 : un article vendu via un palier de conditionnement affiche son libellé
  test('Should display the packaging level label instead of a bare unit quantity', () => {
    basket.render(mockMeta);

    const cartonItem: CartItem = {
      id: '9',
      name: 'Lait en poudre',
      price: 11000,
      category: 'alimentaire',
      quantity: 1,
      atomicUnit: 'pièce',
      soldAsLabel: 'Carton de 12',
      color: '#2196f3',
      icon: '🥛',
    };
    basket.addToCart(cartonItem);

    const meta = container.querySelector('.cart-card .meta');
    expect(meta?.textContent).toBe('Qté : 1 × Carton de 12');
  });

  // TEST 9 : même article, deux modes de vente différents = deux lignes distinctes
  test('Should keep two separate cart lines for the same article sold in two different modes', () => {
    basket.render(mockMeta);

    const piece: CartItem = {
      id: '9',
      name: 'Lait en poudre',
      price: 1000,
      category: 'alimentaire',
      quantity: 3,
      atomicUnit: 'pièce',
      color: '#2196f3',
      icon: '🥛',
    };
    const carton: CartItem = {
      id: '9',
      name: 'Lait en poudre',
      price: 11000,
      category: 'alimentaire',
      quantity: 1,
      atomicUnit: 'pièce',
      soldAsLabel: 'Carton de 12',
      color: '#2196f3',
      icon: '🥛',
    };

    basket.addToCart(piece);
    basket.addToCart(carton);

    expect(container.querySelectorAll('.cart-card').length).toBe(2);

    // Rajouter le même mode fusionne bien (pas une 3ème ligne)
    basket.addToCart(carton);
    expect(container.querySelectorAll('.cart-card').length).toBe(2);
    expect(basket.getItems().find((i) => i.soldAsLabel === 'Carton de 12')?.quantity).toBe(2);
  });
});
