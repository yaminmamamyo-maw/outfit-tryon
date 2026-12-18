import { NextResponse, connection } from "next/server";

/** Which optional services are configured (booleans only, never the keys). */
export async function GET() {
  await connection();
  return NextResponse.json({
    tryOn: Boolean(process.env.FASHN_API_KEY),
    stylist: Boolean(process.env.ANTHROPIC_API_KEY),
    accounts: Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY),
  });
}
