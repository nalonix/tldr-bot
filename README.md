# Telegram Bot Template (Next.js + grammy.js)

A high-performance, modular Next.js 14 App Router template for building Telegram bots using grammy.js with webhooks.

## Features

- 🚀 **Serverless-optimized** webhook handler
- 📦 **Modular architecture** for easy expansion
- 🔐 **Session management** ready for game state
- 🎮 **Game-ready** type definitions
- 📝 **Request logging** middleware

## Project Structure

\`\`\`
lib/telegram/
├── bot.ts              # Bot initialization & configuration
├── commands/
│   ├── index.ts        # Command registration
│   ├── start.ts        # /start command
│   └── help.ts         # /help command
├── handlers/
│   ├── index.ts        # Handler registration
│   └── text.ts         # Text message handler
├── middleware/
│   └── index.ts        # Custom middleware
└── types/
    └── index.ts        # Shared type definitions

app/api/webhook/
├── route.ts            # Main webhook endpoint
└── setup/route.ts      # Webhook setup endpoint
\`\`\`

## Setup

1. **Set environment variable:**
   \`\`\`
   TELEGRAM_BOT_TOKEN=your_bot_token_here
   \`\`\`

2. **Deploy to Vercel** (or your preferred platform)

3. **Register webhook:**
   \`\`\`
   GET https://your-domain.com/api/webhook/setup?url=https://your-domain.com/api/webhook
   \`\`\`

## Adding New Commands

1. Create a new file in \`lib/telegram/commands/\`:
   \`\`\`ts
   // lib/telegram/commands/game.ts
   export function gameCommand(bot: Bot<BotContext>): void {
     bot.command("game", async (ctx) => {
       await ctx.reply("Starting game...")
     })
   }
   \`\`\`

2. Register in \`lib/telegram/commands/index.ts\`:
   \`\`\`ts
   import { gameCommand } from "./game"
   
   export function registerCommands(bot: Bot<BotContext>): void {
     // ...existing commands
     gameCommand(bot)
   }
   \`\`\`

3. Update \`commandList\` for the bot menu.

## Adding Middleware

Add middleware in \`lib/telegram/middleware/index.ts\`:

\`\`\`ts
// Rate limiting example
bot.use(async (ctx, next) => {
  const userId = ctx.from?.id
  if (userId && isRateLimited(userId)) {
    return ctx.reply("Too many requests. Please wait.")
  }
  await next()
})
\`\`\`
\`\`\`
