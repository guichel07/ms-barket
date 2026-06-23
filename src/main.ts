import 'tek-ms-ds/dist/style.css';
import { Basket } from './barket';

const app = document.querySelector<HTMLDivElement>('#app')!;

const basket = new Basket(app);

basket.render({ receiptNumber: '00482', receiptDate: '22/06/2026' });

basket.addToCart({
  name: 'Robe fleurie',
  price: 5000,
  qty: 1,
  color: '#f472b6',
  icon: '👗',
});
basket.addToCart({
  name: 'Sac en cuir',
  price: 12000,
  qty: 1,
  color: '#a78bfa',
  icon: '👜',
});
basket.addToCart({
  name: 'Robe fleurie',
  price: 5000,
  qty: 1,
  color: '#f472b6',
  icon: '👗',
});
