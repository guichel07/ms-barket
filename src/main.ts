import 'tek-ms-ds/dist/style.css';
import { Basket, type CartItem, type RenderInterfaceBasket } from './barket';

const app = document.querySelector<HTMLDivElement>('#app')!;

const basket = new Basket(app);

basket.render({
  receiptNumber: '00482',
  receiptDate: '22/06/2026',
  onClickValidation: () => console.log('Validation de vente'),
  onClickRemoveCard: (cart: CartItem) => {
    console.log(cart);
  },
} as RenderInterfaceBasket);

basket.addToCart({
  id: '1',
  name: 'Robe fleurie',
  price: 5000,
  quantity: 1,
  atomicUnit: 'pièce',
  category: "santé",
  color: '#f472b6',
  icon: '👗',
});
basket.addToCart({
  id: '2',
  name: 'Sac en cuir',
  price: 12000,
  category: "santé",
  quantity: 1,
  atomicUnit: 'pièce',
  color: '#a78bfa',
  icon: '👜',
});
basket.addToCart({
  id: '3',
  name: 'Robe fleurie',
  price: 5000,
  category: "santé",
  quantity: 1,
  atomicUnit: 'pièce',
  color: '#f472b6',
  icon: '👗',
});
