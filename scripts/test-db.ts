import { initDb, setGroupApiKey, getGroupApiKey, logTldrUsage, getGroupStats, deleteGroupApiKey, saveMessage, getRecentMessages } from "../lib/db"

async function main() {
  console.log("Initializing DB...")
  await initDb()
  console.log("DB Initialized.")

  const testChatId = -123456789
  const testApiKey = "test-api-key-123"

  console.log("Setting API Key...")
  await setGroupApiKey(testChatId, testApiKey)
  console.log("API Key Set.")

  console.log("Getting API Key...")
  const key = await getGroupApiKey(testChatId)
  console.log("Retrieved Key:", key)

  if (key !== testApiKey) {
    throw new Error("API Key mismatch!")
  }

  console.log("Logging Usage...")
  await logTldrUsage(testChatId, 123, 50, 1000)
  console.log("Usage Logged.")

  console.log("Getting Stats...")
  const stats = await getGroupStats(testChatId)
  console.log("Stats:", stats)

  if (stats.totalSummaries < 1) {
    throw new Error("Stats mismatch!")
  }

  console.log("Testing Message Persistence...")
  const testUsername = "testuser"
  const testText = "Hello, world!"
  await saveMessage(testChatId, testUsername, testText)
  console.log("Message Saved.")

  const messages = await getRecentMessages(testChatId, 10)
  console.log("Retrieved Messages:", messages)

  if (messages.length === 0 || messages[0].text !== testText) {
    throw new Error("Message persistence failed!")
  }

  console.log("Deleting API Key...")
  await deleteGroupApiKey(testChatId)
  const deletedKey = await getGroupApiKey(testChatId)
  if (deletedKey !== null) {
    throw new Error("Failed to delete API Key!")
  }
  console.log("API Key Deleted.")

  console.log("Test Passed!")
  process.exit(0)
}

main().catch((err) => {
  console.error("Test Failed:", err)
  process.exit(1)
})
