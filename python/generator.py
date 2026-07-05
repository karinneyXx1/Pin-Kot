"""
Ядро алгоритма Pin-кот: превращает фразу из двух русских слов
и выбранный ребёнком спецсимвол в надёжный пароль.

Правила (см. README.md в корне репозитория):
1. Первое слово -> ВЕРХНИЙ регистр, второе слово -> нижний регистр.
2. Между словами вставляется выбранный спецсимвол.
3. Каждая кириллическая буква заменяется на латинскую букву,
   расположенную на той же клавише физической клавиатуры
   (раскладка ЙЦУКЕН -> QWERTY), а не по транслитерации звучания.
"""

from dataclasses import dataclass

ALLOWED_SYMBOLS = ("*", "#", ".", ",", "?", "!")

# Цвет каждого спецсимвола — используется в интерфейсе для
# ассоциативного запоминания ребёнком (см. презентацию).
SYMBOL_COLORS = {
    "*": "red",
    "#": "blue",
    ".": "green",
    ",": "orange",
    "?": "purple",
    "!": "pink",
}

# Соответствие клавиш ЙЦУКЕН -> QWERTY (по расположению на клавиатуре).
_KEYBOARD_MAP = {
    "й": "q", "ц": "w", "у": "e", "к": "r", "е": "t", "н": "y",
    "г": "u", "ш": "i", "щ": "o", "з": "p", "х": "[", "ъ": "]",
    "ф": "a", "ы": "s", "в": "d", "а": "f", "п": "g", "р": "h",
    "о": "j", "л": "k", "д": "l", "ж": ";", "э": "'",
    "я": "z", "ч": "x", "с": "c", "м": "v", "и": "b", "т": "n",
    "ь": "m", "б": ",", "ю": ".",
    "ё": "`",
}


class InvalidPhraseError(ValueError):
    """Фраза не состоит ровно из двух слов или содержит недопустимые символы."""


class InvalidSymbolError(ValueError):
    """Выбран символ вне списка ALLOWED_SYMBOLS."""


@dataclass(frozen=True)
class GeneratedPassword:
    value: str
    symbol: str
    color: str


def transliterate(word: str) -> str:
    """Переводит русское слово в английскую раскладку по расположению клавиш."""
    return "".join(_KEYBOARD_MAP.get(ch, ch) for ch in word.lower())


def generate_password(phrase: str, symbol: str) -> GeneratedPassword:
    """
    Генерирует пароль по фразе из двух слов и выбранному спецсимволу.

    >>> generate_password("Люблю школу", "?").value
    'K.,K.?irjke'
    """
    words = phrase.strip().split()
    if len(words) != 2 or not all(word.isalpha() for word in words):
        raise InvalidPhraseError(
            "Фраза должна состоять ровно из двух слов без цифр и знаков препинания"
        )
    if symbol not in ALLOWED_SYMBOLS:
        raise InvalidSymbolError(
            f"Символ должен быть одним из {ALLOWED_SYMBOLS}"
        )

    first, second = words
    password = transliterate(first).upper() + symbol + transliterate(second).lower()
    return GeneratedPassword(value=password, symbol=symbol, color=SYMBOL_COLORS[symbol])


if __name__ == "__main__":
    print("Pin-кот — генератор паролей (демо в консоли)")
    phrase = input("Назови фразу из двух слов: ")
    print("Выбери символ:", ", ".join(ALLOWED_SYMBOLS))
    symbol = input("Твой символ: ").strip()
    try:
        result = generate_password(phrase, symbol)
        print(f"Готово! Твой пароль: {result.value} (цвет: {result.color})")
    except (InvalidPhraseError, InvalidSymbolError) as exc:
        print(f"Ошибка: {exc}")
