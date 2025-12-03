import type { Bot } from "grammy"
import type { BotContext } from "../bot"

export function startCommand(bot: Bot<BotContext>): void {
  bot.command("start", async (ctx) => {
    ctx.session.userId = ctx.from?.id ?? 0
    ctx.session.lastActivity = Date.now()

    const userName = ctx.from?.first_name ?? "there"
    const isGroup = ctx.chat?.type !== "private"

    const welcomeMessage = isGroup
      ? `*TLDR Bot is ready!*

Use /tldr [number] to summarize the last messages.
Example: \`/tldr 50\` - summarizes last 50 messages

Use /groupid to get this group's ID for setup.`
      : `*Welcome, ${userName}!*

I help summarize group chat conversations using AI.

*Commands:*
/setapikey GROUP_ID KEY - Set Gemini API key for a group
/removeapikey GROUP_ID - Remove API key
/stats GROUP_ID - View usage statistics
/help - Show all commands

*Setup:*
1. Add me to your group
2. Get the Group ID using /groupid in the group
3. Send me: /setapikey GROUP_ID YOUR_GEMINI_KEY
4. Use /tldr in the group!

Get a Gemini API key: https://makersuite.google.com/app/apikey`

    await ctx.reply(welcomeMessage, { parse_mode: "Markdown" })
  })
}
