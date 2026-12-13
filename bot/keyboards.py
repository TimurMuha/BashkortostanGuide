
from aiogram.types import (
    KeyboardButton,
    ReplyKeyboardMarkup,
    InlineKeyboardMarkup,
    WebAppInfo
)
from aiogram.utils.keyboard import InlineKeyboardBuilder


def get_location_keyboard() -> ReplyKeyboardMarkup:
    return ReplyKeyboardMarkup(
        keyboard=[
            [
                KeyboardButton(
                    text="Отправить текущую геопозицию (один раз)",
                    request_location=True
                )
            ],
            [
                KeyboardButton(
                    text="Продолжить без геопозиции"
                )
            ]
        ],
        resize_keyboard=True,
        one_time_keyboard=True
    )


def get_webapp_keyboard(web_app_url: str) -> InlineKeyboardMarkup:
    builder = InlineKeyboardBuilder()

    builder.button(
        text="Открыть мини-приложение",
        web_app=WebAppInfo(url=web_app_url)
    )

    return builder.as_markup()
