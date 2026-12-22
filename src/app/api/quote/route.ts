import { NextResponse } from "next/server";
import { getRandomQuote } from "@/lib/animechan";

export async function GET() {
  const quote = await getRandomQuote();
  if (!quote) {
    return NextResponse.json({ quote: null }, { status: 503 });
  }
  return NextResponse.json({ quote }, { headers: { "Cache-Control": "no-store" } });
}
