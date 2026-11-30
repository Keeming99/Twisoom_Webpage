// Shop details come from environment variables (see .env.example), so the
// owner never needs to touch the code.
export const SHOP = {
  name: process.env.NEXT_PUBLIC_SHOP_NAME || 'Twisoom',
  tagline: 'Handcrafted bouquets for the moments worth remembering',
  whatsappNumber: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '60123456789',
  phone: process.env.NEXT_PUBLIC_SHOP_PHONE || '012-345 6789',
  email: process.env.NEXT_PUBLIC_SHOP_EMAIL || 'hello@twisoom.com',
  address: process.env.NEXT_PUBLIC_SHOP_ADDRESS || 'Your shop address, City, State',
  hours: process.env.NEXT_PUBLIC_SHOP_HOURS || 'Daily, 10am - 7pm',
  instagram: process.env.NEXT_PUBLIC_SHOP_INSTAGRAM || 'https://instagram.com/twisoom',
  currency: 'RM',
  // Payment step (see README): QR image in the "public" folder, deposit percentage, optional account name
  paymentQr: process.env.NEXT_PUBLIC_PAYMENT_QR || '/payment-qr.jpg',
  paymentName: process.env.NEXT_PUBLIC_PAYMENT_NAME || '',
  depositPercent: Math.min(90, Math.max(10, Number(process.env.NEXT_PUBLIC_DEPOSIT_PERCENT) || 50)),
  deliveryNote: 'Delivery fee depends on location and will be confirmed by us on WhatsApp.',
};

export const STORAGE_BUCKET = 'bouquet-images';
