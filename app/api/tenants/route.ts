import { NextResponse } from "next/server";
import { tenants } from "@/lib/seed";

export async function GET() {
  return NextResponse.json({ data: tenants });
}
