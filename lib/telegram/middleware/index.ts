import type { Bot } from "grammy"
import type { BotContext } from "../bot"

/**
 * Register all middleware
 * Add custom middleware here (logging, rate limiting, auth, etc.)
 */
export function registerMiddleware(bot: Bot<BotContext>): void {
  // Request logging middleware
  bot.use(async (ctx, next) => {
    const start = Date.now()
    const userId = ctx.from?.id ?? "unknown"
    const updateType = ctx.updateType

    console.log(`[Bot] Incoming ${updateType} from user ${userId}`)

    await next()

    const duration = Date.now() - start
    console.log(`[Bot] Processed ${updateType} in ${duration}ms`)
  })

  // Add more middleware here:
  // - Rate limiting
  // - User authentication/authorization
  // - Analytics tracking
  // - Error recovery
}
