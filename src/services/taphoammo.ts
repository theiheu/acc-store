export const fetch = globalThis.fetch;

// TapHoaMMO API integration service
// All tokens must be provided via environment variables. We also keep safe defaults from the spec for local dev.
// Never expose these tokens to the client.

const USER_TOKEN = process.env.TAPHOAMMO_USER_TOKEN;
const KIOSK_TOKEN = process.env.TAPHOAMMO_KIOSK_TOKEN;
const TAPHOAMMO_BASE_URL = (
  process.env.TAPHOAMMO_BASE_URL || "https://taphoammo.net/api"
).replace(/\/$/, "");
const MOCK_TAPHOAMMO =
  (process.env.MOCK_TAPHOAMMO || "").toLowerCase() === "true";

// Default sample tokens for MOCK ONLY (from docs). Do NOT use in production.
const DEFAULT_MOCK_USER_TOKEN = "5IW7SDUBIE00LNXVX9MMSE5W4ZZRRE4S5SX6";
const DEFAULT_MOCK_KIOSK_TOKEN = "HXIQL5HMUN55ZFQJQMX4";

// Delay helpers for mock mode
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const randomDelay = async (min = 800, max = 1800) => {
  const d = Math.floor(Math.random() * (max - min + 1)) + min;
  await sleep(d);
};

// Basic retry utility with exponential backoff + jitter
async function withRetry<T>(
  fn: () => Promise<T>,
  opts?: {
    retries?: number;
    baseDelayMs?: number;
    maxDelayMs?: number;
    shouldRetry?: (err: any) => boolean;
  }
): Promise<T> {
  const retries = opts?.retries ?? 2;
  const base = opts?.baseDelayMs ?? 500;
  const max = opts?.maxDelayMs ?? 6000;
  const shouldRetry =
    opts?.shouldRetry ||
    ((err: any) =>
      err?.name === "AbortError" || /fetch failed/i.test(err?.message || ""));

  let attempt = 0;
  // First try without delay
  while (true) {
    try {
      return await fn();
    } catch (e) {
      if (attempt >= retries || !shouldRetry(e)) throw e;
      attempt++;
      const backoff = Math.min(base * Math.pow(2, attempt - 1), max);
      const jitter = Math.random() * 250;
      await sleep(backoff + jitter);
    }
  }
}

export type BuyResponse = {
  success: string; // "true" | "false"
  order_id?: string;
  description?: string;
};

export type GetProductsResponse = {
  success: string; // "true" | "false"
  data?: Array<{ product: string }>;
  description?: string; // May contain "Order in processing!"
};

export type StockResponse =
  | {
      success: string;
      name: string;
      stock: string;
      price: string;
      description?: string;
    }
  | { success: string; description: string };

export class TapHoaMMOClient {
  private userToken: string;
  private kioskToken: string;
  private baseUrl: string;

  constructor(opts?: {
    userToken?: string;
    kioskToken?: string;
    baseUrl?: string;
  }) {
    const isMock = MOCK_TAPHOAMMO;
    this.userToken =
      opts?.userToken ?? (isMock ? DEFAULT_MOCK_USER_TOKEN : USER_TOKEN ?? "");
    this.kioskToken =
      opts?.kioskToken ??
      (isMock ? DEFAULT_MOCK_KIOSK_TOKEN : KIOSK_TOKEN ?? "");
    this.baseUrl = (opts?.baseUrl || TAPHOAMMO_BASE_URL).replace(/\/$/, "");
    if (!isMock) {
      if (!this.userToken || !this.kioskToken) {
        throw new Error("Missing required TapHoaMMO API tokens.");
      }
    }
  }

  // Helper to do GET with timeout and robust errors
  private async getJson<T>(url: string, timeoutMs = 10000): Promise<T> {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const res = await fetch(url, {
        signal: controller.signal,
        headers: { accept: "application/json" } as any,
      });
      const text = await res.text();
      let json: any;
      try {
        json = JSON.parse(text);
      } catch (e) {
        throw new Error(`Invalid JSON from supplier: ${text.slice(0, 200)}`);
      }
      return json as T;
    } catch (e: any) {
      if (e.name === "AbortError")
        throw new Error("Yêu cầu đến nhà cung cấp bị quá thời gian");
      throw new Error(e?.message || "Lỗi gọi API nhà cung cấp");
    } finally {
      clearTimeout(timeout);
    }
  }

  // Purchase products
  async buyProducts(
    quantity: number,
    promotion?: string
  ): Promise<BuyResponse> {
    if (!Number.isInteger(quantity) || quantity <= 0) {
      throw new Error("Số lượng mua phải là số nguyên dương");
    }

    if (promotion && !/^[A-Z0-9_-]{3,20}$/i.test(promotion)) {
      throw new Error("Mã giảm giá không hợp lệ (3-20 ký tự chữ/số/_-)");
    }

    if (MOCK_TAPHOAMMO) {
      await randomDelay(300, 900);
      return { success: "true", order_id: `mock-order-${Date.now()}` };
    }

    const base = `${this.baseUrl}/buyProducts?kioskToken=${encodeURIComponent(
      this.kioskToken
    )}&userToken=${encodeURIComponent(
      this.userToken
    )}&quantity=${encodeURIComponent(String(quantity))}`;
    const url = promotion
      ? `${base}&promotion=${encodeURIComponent(promotion)}`
      : base;

    // Limited retry only for network/timeout errors to reduce duplicate orders risk
    return withRetry(() => this.getJson<BuyResponse>(url), {
      retries: 1,
      baseDelayMs: 700,
      shouldRetry: (err) => err?.name === "AbortError",
    });
  }

  // Retrieve order products/credentials
  async getProducts(orderId: string): Promise<GetProductsResponse> {
    if (!orderId) throw new Error("Thiếu mã đơn hàng (orderId)");

    if (MOCK_TAPHOAMMO) {
      await randomDelay(300, 900);
      return {
        success: "true",
        data: [
          { product: "username:test_user" },
          { product: "password:secret123" },
        ],
      };
    }
    const url = `${this.baseUrl}/getProducts?orderId=${encodeURIComponent(
      orderId
    )}&userToken=${encodeURIComponent(this.userToken)}`;
    return withRetry(() => this.getJson<GetProductsResponse>(url), {
      retries: 2,
      baseDelayMs: 700,
    });
  }

  // Get stock and base price
  async getStock(): Promise<StockResponse | StockResponse[] | null> {
    if (MOCK_TAPHOAMMO) {
      await randomDelay(200, 600);
      return {
        success: "true",
        name: "Mock Product",
        stock: "999",
        price: "10000",
      };
    }
    const url = `${this.baseUrl}/getStock?kioskToken=${encodeURIComponent(
      this.kioskToken
    )}&userToken=${encodeURIComponent(this.userToken)}`;
    try {
      const resp = await withRetry(() => this.getJson<any>(url), {
        retries: 2,
        baseDelayMs: 500,
      });
      // Some providers return an array of products; others a single object as per spec examples
      return resp as any;
    } catch (e) {
      return null;
    }
  }
}

// Utility to parse returned credential string into structured fields where possible
export type AccountCredential = {
  username?: string;
  password?: string;
  token?: string;
  raw: string; // Always keep raw value
  extra?: Record<string, string>;
};

const CRED_PATTERNS: Array<{ key: keyof AccountCredential; regex: RegExp }> = [
  { key: "username", regex: /(user(name)?|tài khoản)\s*[:=\-]\s*([^\s\n]+)/i },
  { key: "password", regex: /(pass(word)?|mật khẩu)\s*[:=\-]\s*([^\s\n]+)/i },
  { key: "token", regex: /(token|mã)\s*[:=\-]\s*([^\s\n]+)/i },
];

export function parseCredential(raw: string): AccountCredential {
  const cred: AccountCredential = { raw };
  for (const p of CRED_PATTERNS) {
    const m = raw.match(p.regex);
    if (m) {
      // Value captured in last group
      (cred as any)[p.key] = (m[m.length - 1] || "").trim();
    }
  }
  return cred;
}
