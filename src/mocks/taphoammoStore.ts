// Shared in-memory mock store for TapHoaMMO mock API
// This module is imported by Next.js route handlers under /api/mock/taphoammo
// In dev, module state persists across requests (until server restart)

export type MockOrder = {
  orderId: string;
  createdAt: number;
  processingMs: number;
  quantity: number;
};

class TapHoaMMOMockStore {
  private orders = new Map<string, MockOrder>();

  createOrder(quantity: number): MockOrder {
    const orderId = `MOCK-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    const processingMs = 1500 + Math.floor(Math.random() * 3000); // 1.5s - 4.5s
    const order: MockOrder = {
      orderId,
      createdAt: Date.now(),
      processingMs,
      quantity,
    };
    this.orders.set(orderId, order);
    return order;
  }

  getOrder(orderId: string): MockOrder | undefined {
    return this.orders.get(orderId);
  }

  isReady(orderId: string): boolean {
    const o = this.orders.get(orderId);
    if (!o) return false;
    return Date.now() - o.createdAt >= o.processingMs;
  }

  reset() {
    this.orders.clear();
  }

  // For tests/diagnostics
  stats() {
    return {
      count: this.orders.size,
      ids: Array.from(this.orders.keys()),
    };
  }
}

export const taphoammoMockStore = new TapHoaMMOMockStore();

