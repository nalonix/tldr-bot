import { Pool } from "pg"

let pool: Pool | null = null

export function getDb(): Pool {
  if (pool) return pool

  // In a real app, use process.env.DATABASE_URL
  const connectionString =
    process.env.DATABASE_URL ||
    "postgresql://neondb_owner:npg_5Eh3TQPGVJWj@ep-quiet-block-a4j60kcu-pooler.us-east-1.aws.neon.tech/neondb?sslmode=require"

  pool = new Pool({
    connectionString,
    ssl: true,
  })

  // Initialize tables (including messages table)
  // Note: In a serverless/nextjs environment, this might run multiple times.
  // Ideally, use a migration tool. For this simple setup, we'll do it here but check existence.
  // We'll also create a messages table for persisting chat messages.
  
  return pool
}

export async function initDb() {
  const db = getDb()
  const client = await db.connect()
  try {
    await client.query(`
      CREATE TABLE IF NOT EXISTS group_settings (
        chat_id BIGINT PRIMARY KEY,
        api_key TEXT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    await client.query(`
      CREATE TABLE IF NOT EXISTS tldr_usage (
        id SERIAL PRIMARY KEY,
        chat_id BIGINT NOT NULL,
        user_id BIGINT NOT NULL,
        message_count INTEGER NOT NULL,
        tokens_used INTEGER DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    await client.query(`
      CREATE TABLE IF NOT EXISTS summary_topics (
        id SERIAL PRIMARY KEY,
        tldr_usage_id INTEGER NOT NULL,
        topic TEXT NOT NULL,
        participant_count INTEGER NOT NULL,
        message_count INTEGER NOT NULL,
        FOREIGN KEY (tldr_usage_id) REFERENCES tldr_usage(id)
      );
    `);

    // Messages table for persisting chat messages
    await client.query(`
      CREATE TABLE IF NOT EXISTS messages (
        id SERIAL PRIMARY KEY,
        chat_id BIGINT NOT NULL,
        username TEXT NOT NULL,
        text TEXT NOT NULL,
        created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
      );
    `);

    await client.query(`CREATE INDEX IF NOT EXISTS idx_messages_chat ON messages(chat_id);`);
    await client.query(`CREATE INDEX IF NOT EXISTS idx_messages_date ON messages(created_at);`);

    await client.query(`CREATE INDEX IF NOT EXISTS idx_tldr_usage_chat ON tldr_usage(chat_id);`);
    await client.query(`CREATE INDEX IF NOT EXISTS idx_tldr_usage_date ON tldr_usage(created_at);`);
  } finally {
    client.release()
  }
}

// Group settings operations
export async function getGroupApiKey(chatId: number): Promise<string | null> {
  const db = getDb()
  const res = await db.query("SELECT api_key FROM group_settings WHERE chat_id = $1", [chatId])
  return res.rows[0]?.api_key ?? null
}

export async function setGroupApiKey(chatId: number, apiKey: string): Promise<void> {
  const db = getDb()
  await db.query(
    `
    INSERT INTO group_settings (chat_id, api_key, updated_at) 
    VALUES ($1, $2, CURRENT_TIMESTAMP)
    ON CONFLICT(chat_id) DO UPDATE SET api_key = $3, updated_at = CURRENT_TIMESTAMP
  `,
    [chatId, apiKey, apiKey],
  )
}

export async function deleteGroupApiKey(chatId: number): Promise<void> {
  const db = getDb()
  await db.query("DELETE FROM group_settings WHERE chat_id = $1", [chatId])
}

// Message persistence functions
export async function saveMessage(chatId: number, username: string, text: string): Promise<void> {
  const db = getDb()
  await db.query(
    `
    INSERT INTO messages (chat_id, username, text) VALUES ($1, $2, $3)
  `,
    [chatId, username, text],
  )
}

export async function getRecentMessages(chatId: number, count: number): Promise<{ username: string; text: string; created_at: string }[]> {
  const db = getDb()
  const res = await db.query(
    `
    SELECT username, text, created_at FROM messages WHERE chat_id = $1 ORDER BY created_at DESC LIMIT $2
  `,
    [chatId, count],
  )
  return res.rows
}

// Analytics operations
export async function logTldrUsage(
  chatId: number,
  userId: number,
  messageCount: number,
  tokensUsed: number,
): Promise<number> {
  const db = getDb()
  const res = await db.query(
    `
    INSERT INTO tldr_usage (chat_id, user_id, message_count, tokens_used)
    VALUES ($1, $2, $3, $4)
    RETURNING id
  `,
    [chatId, userId, messageCount, tokensUsed],
  )
  return res.rows[0].id
}

export async function logSummaryTopics(
  tldrUsageId: number,
  topics: { topic: string; participantCount: number; messageCount: number }[],
): Promise<void> {
  const db = getDb()
  // Batch insert could be better, but loop is fine for small scale
  for (const t of topics) {
    await db.query(
      `
      INSERT INTO summary_topics (tldr_usage_id, topic, participant_count, message_count)
      VALUES ($1, $2, $3, $4)
    `,
      [tldrUsageId, t.topic, t.participantCount, t.messageCount],
    )
  }
}

// Analytics queries
export async function getGroupStats(chatId: number): Promise<{
  totalSummaries: number
  totalMessages: number
  totalTokens: number
  topTopics: { topic: string; count: number }[]
}> {
  const db = getDb()

  const usageRes = await db.query(
    `
    SELECT COUNT(*) as total_summaries, SUM(message_count) as total_messages, SUM(tokens_used) as total_tokens
    FROM tldr_usage WHERE chat_id = $1
  `,
    [chatId],
  )
  const usage = usageRes.rows[0]

  const topicsRes = await db.query(
    `
    SELECT topic, COUNT(*) as count
    FROM summary_topics st
    JOIN tldr_usage tu ON st.tldr_usage_id = tu.id
    WHERE tu.chat_id = $1
    GROUP BY topic
    ORDER BY count DESC
    LIMIT 5
  `,
    [chatId],
  )

  return {
    totalSummaries: parseInt(usage?.total_summaries ?? "0"),
    totalMessages: parseInt(usage?.total_messages ?? "0"),
    totalTokens: parseInt(usage?.total_tokens ?? "0"),
    topTopics: topicsRes.rows.map((r) => ({ topic: r.topic, count: parseInt(r.count) })),
  }
}
