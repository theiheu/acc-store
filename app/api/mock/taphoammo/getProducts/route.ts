import { NextRequest, NextResponse } from "next/server";
import { taphoammoMockStore } from "@/src/mocks/taphoammoStore";

const VALID_USER = "5IW7SDUBIE00LNXVX9MMSE5W4ZZRRE4S5SX6";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const orderId = searchParams.get("orderId");
  const userToken = searchParams.get("userToken");

  if (userToken !== VALID_USER) {
    return NextResponse.json(
      { success: "false", description: "Invalid userToken" },
      { status: 401 }
    );
  }

  if (!orderId) {
    return NextResponse.json(
      { success: "false", description: "Missing orderId" },
      { status: 400 }
    );
  }

  const order = taphoammoMockStore.getOrder(orderId);
  if (!order) {
    return NextResponse.json(
      { success: "false", description: "Order not found" },
      { status: 404 }
    );
  }

  if (!taphoammoMockStore.isReady(orderId)) {
    return NextResponse.json({ success: "false", description: "Order in processing!" });
  }

  // When ready, return simplistic credentials resembling a real response
  const data = [
    { product: `Tài khoản: user_${orderId.slice(-6)}|pass_${order.quantity}_XYZ` },
  ];
  return NextResponse.json({ success: "true", data });
}

