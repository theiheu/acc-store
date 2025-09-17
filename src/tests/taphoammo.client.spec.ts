import { describe, it, expect } from 'vitest';

import { TapHoaMMOClient, parseCredential } from '@/src/services/taphoammo';

describe('TapHoaMMOClient - MOCK mode', () => {
  it('buyProducts should return success with order_id', async () => {
    process.env.MOCK_TAPHOAMMO = 'true';
    const client = new TapHoaMMOClient();
    const resp = await client.buyProducts(1);
    expect(resp.success).toBe('true');
    expect(resp.order_id).toBeDefined();
  });

  it('getProducts should return credentials', async () => {
    process.env.MOCK_TAPHOAMMO = 'true';
    const client = new TapHoaMMOClient();
    const resp = await client.getProducts('any-order-id');
    expect(resp.success).toBe('true');
    expect(Array.isArray(resp.data)).toBe(true);
  });

  it('getStock should return mock stock object', async () => {
    process.env.MOCK_TAPHOAMMO = 'true';
    const client = new TapHoaMMOClient();
    const stock = await client.getStock();
    expect(stock && (stock as any).success).toBe('true');
  });
});

describe('TapHoaMMOClient - constructor validation (PROD mode)', () => {
  it('throws when tokens missing', async () => {
    process.env.MOCK_TAPHOAMMO = 'false';
    delete process.env.TAPHOAMMO_USER_TOKEN;
    delete process.env.TAPHOAMMO_KIOSK_TOKEN;
    expect(() => new TapHoaMMOClient()).toThrowError();
  });
});

describe('parseCredential utility', () => {
  it('parses username/password from raw string', () => {
    const raw = 'Tài khoản: user123 | Mật khẩu: pass456';
    const cred = parseCredential(raw);
    expect(cred.username).toBeDefined();
    expect(cred.password).toBeDefined();
    expect(cred.raw).toBe(raw);
  });
});

