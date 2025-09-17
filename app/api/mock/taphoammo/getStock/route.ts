import { NextRequest, NextResponse } from "next/server";

const VALID_KIOSK = "HXIQL5HMUN55ZFQJQMX4";
const VALID_USER = "5IW7SDUBIE00LNXVX9MMSE5W4ZZRRE4S5SX6";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const kioskToken = searchParams.get("kioskToken");
  const userToken = searchParams.get("userToken");

  if (kioskToken !== VALID_KIOSK || userToken !== VALID_USER) {
    return NextResponse.json(
      { success: "false", description: "Invalid kioskToken or userToken" },
      { status: 401 }
    );
  }

  // Simple mock stock object as documented
  return NextResponse.json({
    success: "true",
    name: "Mock Product",
    stock: "123",
    price: "9000",
  });
}

