import os
from dotenv import load_dotenv

load_dotenv()

BOT_TOKEN = os.getenv("BOT_TOKEN")
WEB_APP_URL = os.getenv("WEB_APP_URL")

if not BOT_TOKEN:
    raise RuntimeError("Не найден токен бота! Проверь файл .env")

if not WEB_APP_URL:
    raise RuntimeError("Не найдена ссылка на мини-приложение! Проверь файл .env")