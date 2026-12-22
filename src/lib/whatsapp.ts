import type { CartItem, Order, StoreSettings } from '../types';
import { formatCurrency } from './format';

function cleanPhone(phone: string): string {
  return phone.replace(/[^\d]/g, '');
}

export function buildGeneralWhatsAppUrl(settings: StoreSettings, message?: string): string {
  const num = cleanPhone(settings.whatsappNumber) || '13105550194';
  const text =
    message ||
    `Hello ${settings.brandName}! I would like to place an order or ask about today's handcrafted flavors.`;
  return `https://wa.me/${num}?text=${encodeURIComponent(text)}`;
}

export function buildCartWhatsAppUrl(
  settings: StoreSettings,
  items: CartItem[],
  subtotal: number,
  deliveryFee: number,
  discountAmount: number,
  discountCode?: string,
): string {
  const num = cleanPhone(settings.whatsappNumber) || '13105550194';
  const total = Math.max(0, subtotal - discountAmount + deliveryFee);
  const lines = [
    `*New Order Inquiry — ${settings.brandName}*`,
    '',
    ...items.map((item, idx) => {
      const extras = item.toppings.length ? ` | Toppings: ${item.toppings.join(', ')}` : '';
      return `${idx + 1}. ${item.name} (${item.size}, ${item.flavor}${extras}) × ${item.quantity} — ${formatCurrency(item.unitPrice * item.quantity)}`;
    }),
    '',
    `Subtotal: ${formatCurrency(subtotal)}`,
    ...(discountAmount > 0 ? [`Discount${discountCode ? ` (${discountCode})` : ''}: -${formatCurrency(discountAmount)}`] : []),
    `Estimated Delivery: ${deliveryFee === 0 ? 'Complimentary' : formatCurrency(deliveryFee)}`,
    `*Estimated Total: ${formatCurrency(total)}*`,
    '',
    'Please confirm availability and delivery time!',
  ];
  return `https://wa.me/${num}?text=${encodeURIComponent(lines.join('\n'))}`;
}

export function buildOrderWhatsAppUrl(settings: StoreSettings, order: Order): string {
  const num = cleanPhone(settings.whatsappNumber) || '13105550194';
  const lines = [
    `*Order ${order.orderNumber} — ${settings.brandName}*`,
    '',
    ...order.items.map((item, idx) => {
      const extras = item.toppings.length ? ` | Toppings: ${item.toppings.join(', ')}` : '';
      return `${idx + 1}. ${item.name} (${item.size}, ${item.flavor}${extras}) × ${item.quantity} — ${formatCurrency(item.lineTotal)}`;
    }),
    '',
    `Subtotal: ${formatCurrency(order.subtotal)}`,
    ...(order.discountAmount > 0
      ? [`Discount${order.discountCode ? ` (${order.discountCode})` : ''}: -${formatCurrency(order.discountAmount)}`]
      : []),
    `Delivery: ${order.deliveryFee === 0 ? 'Complimentary' : formatCurrency(order.deliveryFee)}`,
    `*Total: ${formatCurrency(order.total)}*`,
    '',
    `Fulfillment: ${order.fulfillment === 'delivery' ? 'Chilled Delivery' : 'Boutique Pickup'}`,
    `Payment: ${order.paymentMethod}`,
    `Name: ${order.customerName}`,
    `Phone: ${order.customerPhone}`,
    ...(order.fulfillment === 'delivery' && order.customerAddress ? [`Address: ${order.customerAddress}`] : []),
    ...(order.notes ? [`Notes: ${order.notes}`] : []),
  ];
  return `https://wa.me/${num}?text=${encodeURIComponent(lines.join('\n'))}`;
}
