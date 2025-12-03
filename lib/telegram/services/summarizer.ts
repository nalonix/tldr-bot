import { generateObject } from "ai"
import { createGoogleGenerativeAI } from "@ai-sdk/google"
import { z } from "zod"

const summarySchema = z.object({
  topics: z.array(
    z.object({
      title: z.string().describe("Short title for this topic/thread"),
      summary: z.string().describe("Brief summary of the discussion"),
      participants: z.array(z.string()).describe("Usernames who participated in this topic"),
      messageCount: z.number().describe("Approximate number of messages in this topic"),
      sentiment: z.enum(["positive", "neutral", "negative", "mixed"]).describe("Overall sentiment"),
    }),
  ),
  overallSummary: z.string().describe("One paragraph overview of all conversations"),
  mostActiveUsers: z
    .array(
      z.object({
        username: z.string(),
        messageCount: z.number(),
      }),
    )
    .describe("Top 3-5 most active participants"),
  keyTakeaways: z.array(z.string()).describe("3-5 key points or decisions made"),
})

export type ConversationSummary = z.infer<typeof summarySchema>

export interface ChatMessage {
  username: string
  text: string
  timestamp: Date
}

export async function summarizeMessages(
  messages: ChatMessage[],
  apiKey: string,
): Promise<{ summary: ConversationSummary; tokensUsed: number }> {
  const google = createGoogleGenerativeAI({ apiKey })

  const formattedMessages = messages.map((m) => `[${m.username}]: ${m.text}`).join("\n")

  const { object, usage } = await generateObject({
    model: google("gemini-2.0-flash"),
    schema: summarySchema,
    prompt: `Analyze the following group chat messages and provide a structured summary.
Group the messages by topic/thread of conversation.
Identify who participated in each topic.
Provide sentiment analysis and key takeaways.

Messages:
${formattedMessages}`,
    maxOutputTokens: 2000,
  })

  return {
    summary: object,
    tokensUsed: usage?.totalTokens ?? 0,
  }
}

export function formatSummaryForTelegram(summary: ConversationSummary): string {
  let output = "📋 *TLDR Summary*\n\n"

  output += `${summary.overallSummary}\n\n`

  output += "━━━━━━━━━━━━━━━━━━━━\n"
  output += "📌 *Topics Discussed*\n\n"

  for (const topic of summary.topics) {
    const sentimentEmoji = {
      positive: "😊",
      neutral: "😐",
      negative: "😟",
      mixed: "🤔",
    }[topic.sentiment]

    output += `*${topic.title}* ${sentimentEmoji}\n`
    output += `${topic.summary}\n`
    output += `👥 ${topic.participants.join(", ")} (${topic.messageCount} msgs)\n\n`
  }

  output += "━━━━━━━━━━━━━━━━━━━━\n"
  output += "🏆 *Most Active*\n"
  for (const user of summary.mostActiveUsers) {
    output += `• ${user.username}: ${user.messageCount} messages\n`
  }

  output += "\n━━━━━━━━━━━━━━━━━━━━\n"
  output += "💡 *Key Takeaways*\n"
  for (const point of summary.keyTakeaways) {
    output += `• ${point}\n`
  }

  return output
}
