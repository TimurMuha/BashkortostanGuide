
from aiogram import Router, F
from aiogram.filters import CommandStart
from aiogram.types import Message, ReplyKeyboardRemove

from config import WEB_APP_URL

from bot.keyboards import (
    get_location_keyboard,
    get_webapp_keyboard
)


router = Router()


def create_webapp_url(
    user_lat: float | None = None,
    user_lon: float | None = None
) -> str:
    if user_lat is None or user_lon is None:
        return WEB_APP_URL

    separator = "&" if "?" in WEB_APP_URL else "?"

    return (
        f"{WEB_APP_URL}{separator}"
        f"lat={user_lat:.6f}&lon={user_lon:.6f}"
    )


async def send_webapp_offer(message: Message, app_url: str):
    await message.answer(
        "Теперь ты можешь открыть мини-приложение "
        "и начать исследовать Башкортостан.",
        reply_markup=get_webapp_keyboard(app_url)
    )


@router.message(CommandStart())
async def start_handler(message: Message):
    user = message.from_user
    name = user.first_name if user else "путешественник"

    await message.answer(
        f"Привет, {name}!\n"
        "Я — твой интерактивный гид по Башкортостану.\n"
        "Помогу найти интересные места, рестораны и достопримечательности."
    )

    await message.answer(
        "Для удобства поиска можешь отправить свою текущую "
        "геопозицию. Она будет отправлена только один раз, "
        "без постоянного отслеживания твоего перемещения.\n\n"
        "Также ты можешь продолжить без геопозиции.",
        reply_markup=get_location_keyboard()
    )


@router.message(F.location)
async def location_handler(message: Message):
    location = message.location

    if location is None:
        return

    user_lat = location.latitude
    user_lon = location.longitude

    print("Получена геопозиция пользователя.")

    await message.answer(
        "Геопозиция успешно получена.",
        reply_markup=ReplyKeyboardRemove()
    )

    app_url = create_webapp_url(user_lat, user_lon)

    await send_webapp_offer(message, app_url)


@router.message(F.text == "Продолжить без геопозиции")
async def skip_location_handler(message: Message):
    await message.answer(
        "Хорошо, продолжим без определения местоположения.",
        reply_markup=ReplyKeyboardRemove()
    )

    app_url = create_webapp_url()

    await send_webapp_offer(message, app_url)
