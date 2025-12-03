import type { Bot } from "grammy"
import type { BotContext } from "../bot"
import { trackMessage } from "../commands/tldr"

export function registerMessageHandlers(bot: Bot<BotContext>): void {
  // Track all text messages in groups for TLDR summarization
  bot.on("message:text", async (ctx, next) => {
    const chatId = ctx.chat?.id
    const username = ctx.from?.username || ctx.from?.first_name || "Unknown"
    const text = ctx.message?.text

    // Only track group messages (not commands)
    if (chatId && text && !text.startsWith("/") && ctx.chat?.type !== "private") {
      await trackMessage(chatId, username, text)
    }

    await next()
  })
}
