import asyncio
import logging

from aiogram import Bot, Dispatcher

from config import BOT_TOKEN
from bot.handlers import router


async def main():
    async with Bot(token=BOT_TOKEN) as bot:
        dp = Dispatcher()

        dp.include_router(router)

        logging.info("Telegram-бот запущен!")

        await dp.start_polling(bot)


if __name__ == "__main__":
    logging.basicConfig(level=logging.INFO)
    asyncio.run(main())