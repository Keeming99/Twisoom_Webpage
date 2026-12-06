import { getOrders } from '@/lib/data';
import OrdersBoard from '@/components/admin/OrdersBoard';

export default async function AdminOrders() {
  const orders = await getOrders();
  return (
    <div>
      <h1 className="mb-2 text-4xl">Orders</h1>
      <p className="mb-6 text-muted">Sorted by the date the customer needs the flowers. Change the status as you work on each order.</p>
      <OrdersBoard orders={orders} />
    </div>
  );
}
