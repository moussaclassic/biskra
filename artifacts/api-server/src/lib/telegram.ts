const BOT_TOKEN = "XXXXXXXXXXXXXXXXXXXXXXXXXXXXX";
const CHAT_ID   = "XXXXXXX";

export async function sendTelegramMessage(text: string): Promise<void> {
  const token = process.env.TELEGRAM_BOT_TOKEN?.trim();
  const chatId = process.env.TELEGRAM_CHAT_ID?.trim();
  const inlinePlaceholdersRemain = /^X+$/.test(BOT_TOKEN) && /^X+$/.test(CHAT_ID);

  if (!token || !chatId) {
    throw new Error(
      inlinePlaceholdersRemain
        ? "Telegram credentials are not configured on the API host; source values are placeholders."
        : "Set Telegram credentials in the API host environment.",
    );
  }

  const response = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ chat_id: chatId, text, parse_mode: "HTML" }),
  });
  const result = (await response.json().catch(() => null)) as {
    ok?: unknown;
    description?: unknown;
  } | null;

  if (!response.ok || result?.ok !== true) {
    const description =
      typeof result?.description === "string" ? `: ${result.description}` : "";
    throw new Error(
      `Telegram rejected the order notification (HTTP ${response.status})${description}`,
    );
  }
}
