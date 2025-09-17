import { NextRequest, NextResponse } from "next/server";
import { taphoammoMockStore } from "@/src/mocks/taphoammoStore";

const VALID_KIOSK = "HXIQL5HMUN55ZFQJQMX4";
const VALID_USER = "5IW7SDUBIE00LNXVX9MMSE5W4ZZRRE4S5SX6";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const kioskToken = searchParams.get("kioskToken");
  const userToken = searchParams.get("userToken");
  const quantityStr = searchParams.get("quantity");
  const promotion = searchParams.get("promotion");

  if (kioskToken !== VALID_KIOSK || userToken !== VALID_USER) {
    return NextResponse.json(
      { success: "false", description: "Invalid kioskToken or userToken" },
      { status: 401 }
    );
  }

  const quantity = Number(quantityStr);
  if (!Number.isInteger(quantity) || quantity <= 0) {
    return NextResponse.json(
      { success: "false", description: "Invalid quantity" },
      { status: 400 }
    );
  }

  if (promotion && !/^[A-Z0-9_-]{3,20}$/i.test(promotion)) {
    return NextResponse.json(
      { success: "false", description: "Invalid promotion code" },
      { status: 400 }
    );
  }

  const order = taphoammoMockStore.createOrder(quantity);
  return NextResponse.json({ success: "true", order_id: order.orderId });
}

