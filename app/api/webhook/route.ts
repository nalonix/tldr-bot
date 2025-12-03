import { type NextRequest, NextResponse } from "next/server"
import { webhookCallback } from "grammy"
import { getBot } from "@/lib/telegram/bot"
import { initDb } from "@/lib/db"

// Serverless optimization flags
export const dynamic = "force-dynamic"
export const fetchCache = "force-no-store"

// Disable body parsing - grammy handles it
export const runtime = "nodejs"

/**
 * POST handler for Telegram webhook
 */
export async function POST(request: NextRequest): Promise<Response> {
  try {
    console.log("[v0] Webhook POST received")
    
    // Ensure DB is initialized (tables exist)
    await initDb()

    const body = await request.clone().json()
    console.log("[v0] Webhook body:", JSON.stringify(body, null, 2))

    const bot = getBot()
    console.log("[v0] Bot instance obtained")

    // Create webhook handler with Web framework adapter
    const handler = webhookCallback(bot, "std/http")

    // Process the webhook
    const response = await handler(request)
    console.log("[v0] Webhook handler completed")

    return response
  } catch (error) {
    console.error("[v0] Webhook Error:", error)

    return NextResponse.json({ error: "Webhook processing failed" }, { status: 500 })
  }
}

/**
 * GET handler for health checks
 */
export async function GET(): Promise<NextResponse> {
  return NextResponse.json({
    status: "ok",
    message: "Telegram webhook endpoint is running",
    timestamp: new Date().toISOString(),
  })
}
