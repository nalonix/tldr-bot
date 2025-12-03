import { NextResponse } from "next/server"
import { getBot } from "@/lib/telegram/bot"
import { commandList } from "@/lib/telegram/commands"

export const dynamic = "force-dynamic"

/**
 * GET handler to set up the webhook
 * Call this endpoint once after deployment to register the webhook URL
 *
 * Example: GET /api/webhook/setup?url=https://your-domain.com/api/webhook
 */
export async function GET(request: Request): Promise<NextResponse> {
  try {
    const { searchParams } = new URL(request.url)
    const webhookUrl = searchParams.get("url")

    if (!webhookUrl) {
      return NextResponse.json(
        {
          error: "Missing 'url' query parameter",
          example: "/api/webhook/setup?url=https://your-domain.com/api/webhook",
        },
        { status: 400 },
      )
    }

    const bot = getBot()

    // Set the webhook URL
    await bot.api.setWebhook(webhookUrl, {
      drop_pending_updates: true,
    })

    // Set bot commands menu
    await bot.api.setMyCommands(commandList)

    const webhookInfo = await bot.api.getWebhookInfo()

    return NextResponse.json({
      success: true,
      message: "Webhook configured successfully",
      webhook: {
        url: webhookInfo.url,
        pending_update_count: webhookInfo.pending_update_count,
        has_custom_certificate: webhookInfo.has_custom_certificate,
      },
    })
  } catch (error) {
    console.error("[Setup Error]", error)

    return NextResponse.json(
      {
        error: "Failed to set up webhook",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    )
  }
}
