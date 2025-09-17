import { describe, it, expect } from 'vitest';

import * as buy from '@/app/api/mock/taphoammo/buyProducts/route';
import * as getProducts from '@/app/api/mock/taphoammo/getProducts/route';
import * as getStock from '@/app/api/mock/taphoammo/getStock/route';

const KIOSK = 'HXIQL5HMUN55ZFQJQMX4';
const USER = '5IW7SDUBIE00LNXVX9MMSE5W4ZZRRE4S5SX6';

function buildReq(url: string): any {
  return { url } as any; // minimal shape for NextRequest: only .url used
}

describe('Mock routes: buyProducts', () => {
  it('should validate tokens', async () => {
    const res = await buy.GET(buildReq(`http://test?kioskToken=WRONG&userToken=${USER}&quantity=1`));
    const body = await res.json();
    expect(body.success).toBe('false');
  });

  it('should validate quantity', async () => {
    const res = await buy.GET(buildReq(`http://test?kioskToken=${KIOSK}&userToken=${USER}&quantity=0`));
    const body = await res.json();
    expect(body.success).toBe('false');
  });

  it('should create order and return order_id', async () => {
    const res = await buy.GET(buildReq(`http://test?kioskToken=${KIOSK}&userToken=${USER}&quantity=2`));
    const body = await res.json();
    expect(body.success).toBe('true');
    expect(body.order_id).toMatch(/^MOCK-/);
  });
});

describe('Mock routes: getProducts', () => {
  it('should report processing then success', async () => {
    // First create an order
    const buyRes = await buy.GET(buildReq(`http://test?kioskToken=${KIOSK}&userToken=${USER}&quantity=1`));
    const buyBody = await buyRes.json();
    const orderId = buyBody.order_id as string;

    // Immediately query products -> likely processing
    const p1 = await getProducts.GET(buildReq(`http://test?orderId=${orderId}&userToken=${USER}`));
    const b1 = await p1.json();
    expect(b1.success === 'true' || b1.description === 'Order in processing!').toBe(true);

    // Wait a bit then try again
    await new Promise((r) => setTimeout(r, 1800));
    const p2 = await getProducts.GET(buildReq(`http://test?orderId=${orderId}&userToken=${USER}`));
    const b2 = await p2.json();
    if (b2.success === 'false') {
      // If still processing, one more wait
      await new Promise((r) => setTimeout(r, 2000));
      const p3 = await getProducts.GET(buildReq(`http://test?orderId=${orderId}&userToken=${USER}`));
      const b3 = await p3.json();
      expect(b3.success).toBe('true');
      expect(Array.isArray(b3.data)).toBe(true);
    } else {
      expect(b2.success).toBe('true');
      expect(Array.isArray(b2.data)).toBe(true);
    }
  });
});

describe('Mock routes: getStock', () => {
  it('should return stock info', async () => {
    const res = await getStock.GET(buildReq(`http://test?kioskToken=${KIOSK}&userToken=${USER}`));
    const body = await res.json();
    expect(body.success).toBe('true');
    expect(body.price).toBeDefined();
  });
});

