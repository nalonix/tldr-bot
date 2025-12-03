import type { Bot } from "grammy"
import type { BotContext } from "../bot"
import { commandList } from "./index"

export function helpCommand(bot: Bot<BotContext>): void {
  bot.command("help", async (ctx) => {
    const isGroup = ctx.chat?.type !== "private"

    const commandsText = commandList
      .filter((cmd) => (isGroup ? cmd.group : cmd.private))
      .map((cmd) => `/${cmd.command} - ${cmd.description}`)
      .join("\n")

    const helpMessage = `
*TLDR Bot - AI Chat Summarizer*

${commandsText}

${isGroup ? "_Send /groupid to get this group's ID for setup._" : "_Add me to a group to start summarizing chats!_"}
    `.trim()

    await ctx.reply(helpMessage, { parse_mode: "Markdown" })
  })
}
