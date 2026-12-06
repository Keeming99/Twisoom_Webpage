import { CartProvider } from '@/context/CartContext';
import { getShopSettings } from '@/lib/data';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import CartDrawer from '@/components/CartDrawer';
import CartToast from '@/components/CartToast';
import WhatsAppButton from '@/components/WhatsAppButton';

export const dynamic = 'force-dynamic';

export default async function ShopLayout({ children }: { children: React.ReactNode }) {
  const settings = await getShopSettings();
  return (
    <CartProvider settings={settings}>
      <Header />
      <main>{children}</main>
      <Footer />
      <WhatsAppButton />
      <CartDrawer />
      <CartToast />
    </CartProvider>
  );
}
