import { Bot, MessageCircle, Sparkles, Shield, BarChart3, Zap } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"

const commands = [
  { command: "/tldr 50", description: "Summarize the last 50 messages in a group" },
  { command: "/groupid", description: "Get the group ID for setup" },
  { command: "/setapikey", description: "Set your Gemini API key (DM only)" },
  { command: "/stats", description: "View usage statistics" },
  { command: "/help", description: "Show all available commands" },
]

const features = [
  {
    icon: Sparkles,
    title: "AI-Powered Summaries",
    description: "Uses Google Gemini to intelligently summarize conversations by topic",
  },
  {
    icon: Shield,
    title: "Secure API Keys",
    description: "Group admins set their own API keys via private message",
  },
  {
    icon: BarChart3,
    title: "Usage Analytics",
    description: "Track summaries, tokens used, and popular topics per group",
  },
  {
    icon: Zap,
    title: "Serverless & Fast",
    description: "Built on Next.js with SQLite for reliable, scalable performance",
  },
]

export default function HomePage() {
  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border">
        <div className="container mx-auto px-4 py-6 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Bot className="h-8 w-8 text-primary" />
            <span className="text-xl font-semibold">TLDR Bot</span>
          </div>
          <Badge variant="secondary">v1.0</Badge>
        </div>
      </header>

      <main>
        <section className="py-20 px-4">
          <div className="container mx-auto text-center max-w-3xl">
            <Badge className="mb-4" variant="outline">
              Telegram Bot
            </Badge>
            <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-foreground mb-6 text-balance">
              Summarize Group Chats with AI
            </h1>
            <p className="text-lg text-muted-foreground mb-8 text-pretty">
              Missed the conversation? TLDR Bot uses Gemini AI to summarize your group chats by topic, showing who
              discussed what and the key takeaways.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button size="lg" asChild>
                <a href="https://t.me/YOUR_BOT_USERNAME" target="_blank" rel="noopener noreferrer">
                  <MessageCircle className="mr-2 h-5 w-5" />
                  Add to Telegram
                </a>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <a href="https://makersuite.google.com/app/apikey" target="_blank" rel="noopener noreferrer">
                  Get Gemini API Key
                </a>
              </Button>
            </div>
          </div>
        </section>

        <section className="py-16 px-4 bg-muted/50">
          <div className="container mx-auto">
            <h2 className="text-2xl font-semibold text-center mb-12">Features</h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {features.map((feature) => (
                <Card key={feature.title} className="border-border">
                  <CardHeader>
                    <feature.icon className="h-10 w-10 text-primary mb-2" />
                    <CardTitle className="text-lg">{feature.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <CardDescription>{feature.description}</CardDescription>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        <section className="py-16 px-4">
          <div className="container mx-auto max-w-2xl">
            <h2 className="text-2xl font-semibold text-center mb-4">Quick Setup</h2>
            <p className="text-center text-muted-foreground mb-8">Get started in 3 simple steps</p>
            <div className="space-y-4 mb-12">
              <Card>
                <CardContent className="flex items-center gap-4 p-4">
                  <div className="h-8 w-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-semibold">
                    1
                  </div>
                  <p>Add the bot to your Telegram group</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="flex items-center gap-4 p-4">
                  <div className="h-8 w-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-semibold">
                    2
                  </div>
                  <p>
                    Use <code className="bg-muted px-1 rounded">/groupid</code> to get your group ID, then DM the bot
                    with your Gemini API key
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="flex items-center gap-4 p-4">
                  <div className="h-8 w-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-semibold">
                    3
                  </div>
                  <p>
                    Use <code className="bg-muted px-1 rounded">/tldr 50</code> to summarize the last 50 messages
                  </p>
                </CardContent>
              </Card>
            </div>

            <h2 className="text-2xl font-semibold text-center mb-8">Commands</h2>
            <Card>
              <CardContent className="p-0">
                <ul className="divide-y divide-border">
                  {commands.map((cmd) => (
                    <li key={cmd.command} className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 p-4">
                      <code className="text-sm font-mono bg-muted px-2 py-1 rounded shrink-0">{cmd.command}</code>
                      <span className="text-muted-foreground text-sm">{cmd.description}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          </div>
        </section>

        <section className="py-16 px-4 bg-muted/50">
          <div className="container mx-auto text-center">
            <h2 className="text-2xl font-semibold mb-8">Built With</h2>
            <div className="flex flex-wrap justify-center gap-3">
              {["Next.js", "Grammy.js", "Gemini AI", "AI SDK", "SQLite", "TypeScript"].map((tech) => (
                <Badge key={tech} variant="secondary" className="text-sm py-1 px-3">
                  {tech}
                </Badge>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-border py-8 px-4">
        <div className="container mx-auto text-center text-sm text-muted-foreground">
          <p>TLDR Bot - AI Chat Summarizer for Telegram</p>
        </div>
      </footer>
    </div>
  )
}
