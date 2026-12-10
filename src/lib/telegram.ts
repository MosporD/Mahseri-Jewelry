import "server-only";

export function hasTelegram() {
  return Boolean(process.env.TELEGRAM_BOT_TOKEN && process.env.TELEGRAM_CHAT_ID);
}

// Returns true only when Telegram accepted the message.
export async function sendTelegram(text: string): Promise<boolean> {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chatId) return false;

  try {
    const response = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ chat_id: chatId, text })
    });
    if (!response.ok) {
      console.error(`[telegram] sendMessage failed: HTTP ${response.status}`);
      return false;
    }
    return true;
  } catch (error) {
    console.error("[telegram] sendMessage failed:", error);
    return false;
  }
}
