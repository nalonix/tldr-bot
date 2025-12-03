import type { Bot } from "grammy"
import type { BotContext } from "../bot"
import { setGroupApiKey, deleteGroupApiKey } from "@/lib/db"

export function registerSetApiKeyCommand(bot: Bot<BotContext>): void {
  bot.command("setapikey", async (ctx) => {
    // Only works in private chat
    if (ctx.chat?.type !== "private") {
      await ctx.reply(
        "For security, please send this command in a private message to me.\n" +
          "Format: /setapikey GROUP_ID YOUR_API_KEY",
      )
      return
    }

    const args = ctx.message?.text?.split(" ")
    if (!args || args.length < 3) {
      await ctx.reply(
        "Usage: /setapikey GROUP_ID YOUR_GEMINI_API_KEY\n\n" +
          "To find your Group ID, use /groupid in the group.\n" +
          "Get a Gemini API key from: https://makersuite.google.com/app/apikey",
      )
      return
    }

    const chatId = Number.parseInt(args[1], 10)
    const apiKey = args[2]

    if (isNaN(chatId)) {
      await ctx.reply("Invalid Group ID. It should be a number (usually negative for groups).")
      return
    }

    // Verify user is admin of the group
    try {
      const member = await ctx.api.getChatMember(chatId, ctx.from!.id)
      if (!["creator", "administrator"].includes(member.status)) {
        await ctx.reply("You must be an admin of the group to set the API key.")
        return
      }
    } catch {
      await ctx.reply(
        "Could not verify your admin status. Make sure:\n" +
          "1. The Group ID is correct\n" +
          "2. I'm a member of that group\n" +
          "3. You're an admin of that group",
      )
      return
    }

    // Validate API key format (basic check)
    if (apiKey.length < 20) {
      await ctx.reply("Invalid API key format. Gemini API keys are longer.")
      return
    }

    await setGroupApiKey(chatId, apiKey)

    await ctx.reply(
      "✅ API key saved successfully!\n\n" +
        "The group can now use /tldr to summarize messages.\n" +
        "Your API key is stored securely and only used for this group.",
    )
  })

  bot.command("removeapikey", async (ctx) => {
    if (ctx.chat?.type !== "private") {
      await ctx.reply("Please send this command in a private message.")
      return
    }

    const args = ctx.message?.text?.split(" ")
    if (!args || args.length < 2) {
      await ctx.reply("Usage: /removeapikey GROUP_ID")
      return
    }

    const chatId = Number.parseInt(args[1], 10)
    if (isNaN(chatId)) {
      await ctx.reply("Invalid Group ID.")
      return
    }

    try {
      const member = await ctx.api.getChatMember(chatId, ctx.from!.id)
      if (!["creator", "administrator"].includes(member.status)) {
        await ctx.reply("You must be an admin of the group to remove the API key.")
        return
      }
    } catch {
      await ctx.reply("Could not verify your admin status.")
      return
    }

    await deleteGroupApiKey(chatId)
    await ctx.reply("✅ API key removed. The group will no longer be able to use /tldr.")
  })

  bot.command("groupid", async (ctx) => {
    if (ctx.chat?.type === "private") {
      await ctx.reply("Use this command in a group to get its ID.")
      return
    }

    await ctx.reply(`Group ID: \`${ctx.chat.id}\``, { parse_mode: "Markdown" })
  })
}
