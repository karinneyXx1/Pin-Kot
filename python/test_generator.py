import pytest

from generator import (
    ALLOWED_SYMBOLS,
    InvalidPhraseError,
    InvalidSymbolError,
    generate_password,
    transliterate,
)


def test_matches_reference_example_from_presentation():
    """Проверка по реальному примеру из презентации проекта."""
    result = generate_password("Люблю школу", "?")
    assert result.value == "K.,K.?irjke"
    assert result.symbol == "?"
    assert result.color == "purple"


def test_first_word_is_uppercase_second_is_lowercase():
    result = generate_password("кот пёс", "!")
    first_part, _, second_part = result.value.partition("!")
    assert first_part == first_part.upper()
    assert second_part == second_part.lower()


@pytest.mark.parametrize("symbol", ALLOWED_SYMBOLS)
def test_all_allowed_symbols_are_accepted(symbol):
    result = generate_password("привет мир", symbol)
    assert symbol in result.value
    assert result.color


def test_rejects_unsupported_symbol():
    with pytest.raises(InvalidSymbolError):
        generate_password("привет мир", "@")


@pytest.mark.parametrize("phrase", ["одно", "три слова тут", "", "  "])
def test_rejects_phrase_that_is_not_two_words(phrase):
    with pytest.raises(InvalidPhraseError):
        generate_password(phrase, "*")


def test_rejects_words_with_digits_or_punctuation():
    with pytest.raises(InvalidPhraseError):
        generate_password("привет2 мир", "*")


def test_transliterate_uses_keyboard_layout_not_sound():
    # 'ю' физически на клавише, где в QWERTY стоит точка, а не 'yu'
    assert transliterate("ю") == "."
    assert transliterate("й") == "q"


def test_password_is_deterministic():
    a = generate_password("солнце дождь", "#")
    b = generate_password("солнце дождь", "#")
    assert a.value == b.value
