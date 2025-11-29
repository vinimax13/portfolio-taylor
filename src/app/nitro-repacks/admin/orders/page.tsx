import OrdersView from "./view";
import { getOrders } from "../actions";

export const dynamic = "force-dynamic";

export default async function OrdersPage() {
  const orders = await getOrders();
  return <OrdersView initialOrders={orders} />;
}
