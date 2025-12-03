import type { Bot } from "grammy"
import type { BotContext } from "../bot"
import { startCommand } from "./start"
import { helpCommand } from "./help"
import { registerTldrCommand } from "./tldr"
import { registerSetApiKeyCommand } from "./setapikey"
import { registerStatsCommand } from "./stats"

export function registerCommands(bot: Bot<BotContext>): void {
  startCommand(bot)
  helpCommand(bot)
  registerTldrCommand(bot)
  registerSetApiKeyCommand(bot)
  registerStatsCommand(bot)
}

export const commandList = [
  { command: "start", description: "Start the bot and get setup instructions", group: true, private: true },
  { command: "help", description: "Show all available commands", group: true, private: true },
  { command: "tldr", description: "Summarize recent messages - Usage: /tldr 50", group: true, private: false },
  { command: "groupid", description: "Get this group's ID for setup", group: true, private: false },
  { command: "setapikey", description: "Set Gemini API key (DM only)", group: false, private: true },
  { command: "removeapikey", description: "Remove API key (DM only)", group: false, private: true },
  { command: "stats", description: "View usage statistics", group: true, private: true },
] as const
