import type { Bot } from "grammy"
import type { BotContext } from "../bot"
import { getGroupStats, getGroupApiKey } from "@/lib/db"

export function registerStatsCommand(bot: Bot<BotContext>): void {
  bot.command("stats", async (ctx) => {
    const isGroup = ctx.chat?.type !== "private"

    let chatId: number

    if (isGroup) {
      chatId = ctx.chat.id
    } else {
      const args = ctx.message?.text?.split(" ")
      if (!args || args.length < 2) {
        await ctx.reply("Usage: /stats GROUP_ID")
        return
      }
      chatId = Number.parseInt(args[1], 10)
      if (isNaN(chatId)) {
        await ctx.reply("Invalid Group ID.")
        return
      }
    }

    const hasKey = await getGroupApiKey(chatId)
    if (!hasKey && !isGroup) {
      await ctx.reply("No API key configured for this group.")
      return
    }

    const stats = await getGroupStats(chatId)

    if (stats.totalSummaries === 0) {
      await ctx.reply("No summaries generated yet for this group.")
      return
    }

    let message = `*TLDR Statistics*\n\n`
    message += `Total summaries: ${stats.totalSummaries}\n`
    message += `Messages analyzed: ${stats.totalMessages}\n`
    message += `Tokens used: ${stats.totalTokens.toLocaleString()}\n`

    if (stats.topTopics.length > 0) {
      message += `\n*Top Topics:*\n`
      for (const topic of stats.topTopics) {
        message += `• ${topic.topic} (${topic.count}x)\n`
      }
    }

    await ctx.reply(message, { parse_mode: "Markdown" })
  })
}
