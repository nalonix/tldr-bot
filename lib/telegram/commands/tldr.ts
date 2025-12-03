import type { Bot } from "grammy"
import type { BotContext } from "../bot"
import { getGroupApiKey, logTldrUsage, logSummaryTopics } from "@/lib/db"
import { summarizeMessages, formatSummaryForTelegram, type ChatMessage } from "../services/summarizer"

export function registerTldrCommand(bot: Bot<BotContext>): void {
  bot.command("tldr", async (ctx) => {
    // Only works in groups
    if (ctx.chat?.type === "private") {
      await ctx.reply("This command only works in groups.")
      return
    }

    const chatId = ctx.chat.id
    const userId = ctx.from?.id

    if (!userId) {
      await ctx.reply("Could not identify user.")
      return
    }

    // Parse number of messages
    const args = ctx.message?.text?.split(" ")
    const count = args?.[1] ? Number.parseInt(args[1], 10) : 50

    if (isNaN(count) || count < 5 || count > 500) {
      await ctx.reply("Please specify a number between 5 and 500.\nUsage: /tldr 50")
      return
    }

    // Check for API key
    const apiKey = await getGroupApiKey(chatId)
    if (!apiKey) {
      await ctx.reply(
        "No API key configured for this group.\n\n" +
          "A group admin needs to set up a Gemini API key first.\n" +
          "Send me a private message with:\n" +
          `/setapikey ${chatId} YOUR_GEMINI_API_KEY`,
      )
      return
    }

    // Send processing message
    const statusMsg = await ctx.reply(`⏳ Analyzing last ${count} messages...`)
    console.log(statusMsg)
    try {
      // Fetch recent messages using getChatHistory (requires bot to be admin)
      // Note: Telegram Bot API doesn't have a direct "get messages" endpoint
      // We need to use a workaround or store messages ourselves
      // For now, we'll explain this limitation

      // In production, you'd store messages as they come in
      // For demo, we'll show how it would work with sample data
      const messages = await fetchRecentMessages(ctx, count)
      console.log(messages)

      if (messages.length === 0) {
        await ctx.api.editMessageText(
          chatId,
          statusMsg.message_id,
          "No messages found to summarize. Note: I can only summarize messages sent after I joined the group and started tracking.",
        )
        return
      }

      await ctx.api.editMessageText(
        chatId,
        statusMsg.message_id,
        `⏳ Summarizing ${messages.length} messages with AI...`,
      )

      const { summary, tokensUsed } = await summarizeMessages(messages, apiKey)

      // Log analytics
      const usageId = await logTldrUsage(chatId, userId, messages.length, tokensUsed)
      await logSummaryTopics(
        usageId,
        summary.topics.map((t) => ({
          topic: t.title,
          participantCount: t.participants.length,
          messageCount: t.messageCount,
        })),
      )

      const formattedSummary = formatSummaryForTelegram(summary)

      await ctx.api.editMessageText(chatId, statusMsg.message_id, formattedSummary, {
        parse_mode: "Markdown",
      })
    } catch (error) {
      console.error("TLDR Error:", error)
      await ctx.api.editMessageText(
        chatId,
        statusMsg.message_id,
        "❌ Failed to generate summary. Please check the API key is valid and try again.",
      )
    }
  })
}

// Message storage for tracking (in-memory for demo, use DB in production)
const messageStore = new Map<number, ChatMessage[]>()

export function trackMessage(chatId: number, username: string, text: string): void {
  if (!messageStore.has(chatId)) {
    messageStore.set(chatId, [])
  }

  const messages = messageStore.get(chatId)!
  messages.push({
    username,
    text,
    timestamp: new Date(),
  })

  // Keep only last 1000 messages per group
  if (messages.length > 1000) {
    messages.shift()
  }
}

async function fetchRecentMessages(ctx: BotContext, count: number): Promise<ChatMessage[]> {
  const chatId = ctx.chat?.id
  if (!chatId) return []

  const messages = messageStore.get(chatId) ?? []
  return messages.slice(-count)
}
