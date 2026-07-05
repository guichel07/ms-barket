// @vitest-environment jsdom
import { describe, test, expect, beforeEach, vi } from 'vitest';
import { Basket } from './index'; // À ajuster selon ton fichier
import type { CartItem, RenderInterfaceBasket } from './index';

// Mock de la fonction de formatage passée à l'affichage
vi.mock('../constants', () => ({
  fmt: (value: number) => `${value} F`,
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
      quantity: 1,
      color: '#ff0000',
      icon: '👕',
    };
    const item2: CartItem = {
      id: '4',
      name: 'Bazin',
      price: 6000,
      quantity: 2,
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
      quantity: 2,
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

  // // TEST 4 : Interception de la validation de vente
  // test('Should trigger openRecap when clicking the validation button', () => {
  //   basket.render(mockMeta);

  //   // eslint-disable-next-line @typescript-eslint/no-explicit-any
  //   const openRecapSpy = vi.spyOn(basket as any, 'openRecap');

  //   const validateBtn = container.querySelector(
  //     '.btn-validate'
  //   ) as HTMLButtonElement;
  //   expect(validateBtn).not.toBeNull();

  //   validateBtn.click();

  //   expect(openRecapSpy).toHaveBeenCalledTimes(1);
  // });
});
