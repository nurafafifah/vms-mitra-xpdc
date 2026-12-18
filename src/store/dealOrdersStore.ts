export type DealOrderCategory = 'First Mile' | 'Mid Mile' | 'Last Mile';

export interface DealOrderItem {
  id: string;
  code: string;
  category: DealOrderCategory;
  route: string;
  origin: string;
  destination: string;
  pickupPoint: string;
  dropoffPoint: string;
  cargo: string;
  truck: string;
  bidPrice: number;
  driverName: string;
  driverNopol: string;
  driverPhone: string;
  note?: string;
  createdAt: string;
}

type Listener = () => void;

let dealOrders: DealOrderItem[] = [];
const listeners = new Set<Listener>();

function emitChange() {
  listeners.forEach((listener) => listener());
}

export function addDealOrder(order: Omit<DealOrderItem, 'id' | 'createdAt'>): DealOrderItem {
  const newOrder: DealOrderItem = {
    ...order,
    id: `deal-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    createdAt: new Date().toLocaleTimeString('id-ID', {
      hour: '2-digit',
      minute: '2-digit',
    }),
  };
  dealOrders = [newOrder, ...dealOrders];
  emitChange();
  return newOrder;
}

export function getDealOrdersByCategory(category: DealOrderCategory): DealOrderItem[] {
  return dealOrders.filter((item) => item.category === category);
}

export function subscribeDealOrders(listener: Listener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}