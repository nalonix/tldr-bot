import { Bot, type Context, session } from "grammy"
import { registerCommands } from "./commands"
import { registerMessageHandlers } from "./handlers"
import { registerMiddleware } from "./middleware"

export interface BotContext extends Context {
  session: SessionData
}

export interface SessionData {
  userId: number
  lastActivity: number
}

function createInitialSession(): SessionData {
  return {
    userId: 0,
    lastActivity: Date.now(),
  }
}

let botInstance: Bot<BotContext> | null = null

export function initializeBot(): Bot<BotContext> {
  if (botInstance) {
    return botInstance
  }

  const token = process.env.TELEGRAM_BOT_TOKEN
  if (!token) {
    throw new Error("TELEGRAM_BOT_TOKEN environment variable is not set")
  }

  const bot = new Bot<BotContext>(token)

  bot.use(
    session({
      initial: createInitialSession,
    }),
  )

  registerMiddleware(bot)
  registerCommands(bot)
  registerMessageHandlers(bot)

  bot.catch((err) => {
    console.error("Bot Error:", err)
  })

  botInstance = bot
  return bot
}

export function getBot(): Bot<BotContext> {
  return initializeBot()
}
