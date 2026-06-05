const { Telegraf } = require("telegraf");

const BOT_TOKEN = process.env.BOT_TOKEN;
const ADMIN_ID = process.env.ADMIN_ID;
const PROMO_PASSWORD = "Tip7073and888";

const bot = new Telegraf(BOT_TOKEN);

// Список авторизованных админов (кто ввёл промокод)
const authorizedAdmins = new Set();

// Если ADMIN_ID задан в env — сразу добавляем
if (ADMIN_ID) authorizedAdmins.add(String(ADMIN_ID));

// ✅ Команда /promo
bot.command("promo", (ctx) => {
  ctx.reply("🔐 Введите пароль для получения уведомлений о заявках:");
});

// ✅ Проверка пароля
bot.on("text", (ctx) => {
  const text = ctx.message.text;
  const userId = String(ctx.from.id);

  if (text === PROMO_PASSWORD) {
    authorizedAdmins.add(userId);
    ctx.reply(
      "✅ Доступ открыт! Теперь вы будете получать уведомления о всех принятых заявках."
    );
    return;
  }

  if (text.startsWith("/")) return; // игнорируем другие команды
});

// ✅ Авто-приём заявок
bot.on("chat_join_request", async (ctx) => {
  const user = ctx.chatJoinRequest.from;
  const username = user.username ? `@${user.username}` : `id:${user.id}`;
  const chatTitle = ctx.chatJoinRequest.chat.title;

  try {
    // 1. Одобряем заявку
    await ctx.approveChatJoinRequest(user.id);

    // 2. Пишем пользователю приветствие
    await bot.telegram.sendMessage(
      user.id,
      `⚡ Приветствую заявка принята.\n\nНо сначала одно простое действие подпишись на канал:\n\nhttps://t.me/tipa_otzivy`,
      {
        reply_markup: {
          inline_keyboard: [
            [{ text: "📢 Подписаться", url: "https://t.me/tipa_otzivy" }],
          ],
        },
      }
    );

    // 3. Уведомляем ВСЕХ авторизованных админов
    for (const adminId of authorizedAdmins) {
      await bot.telegram.sendMessage(
        adminId,
        `✅ ${username} принят в канал «${chatTitle}»`
      );
    }
  } catch (err) {
    console.error("Ошибка:", err.message);
  }
});

// Старт
bot.launch();
console.log("🤖 Бот запущен!");

process.once("SIGINT", () => bot.stop("SIGINT"));
process.once("SIGTERM", () => bot.stop("SIGTERM"));
