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

/** Sends a photo with a caption (max 1024 chars); true only when Telegram accepted it. */
export async function sendTelegramPhoto(photo: Blob, filename: string, caption: string): Promise<boolean> {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chatId) return false;
  try {
    const form = new FormData();
    form.set("chat_id", chatId);
    form.set("caption", caption.slice(0, 1024));
    form.set("photo", photo, filename);
    const response = await fetch(`https://api.telegram.org/bot${token}/sendPhoto`, { method: "POST", body: form });
    if (!response.ok) {
      console.error(`[telegram] sendPhoto failed: HTTP ${response.status}`);
      return false;
    }
    return true;
  } catch (error) {
    console.error("[telegram] sendPhoto failed:", error);
    return false;
  }
}
