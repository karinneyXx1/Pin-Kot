// Тот же алгоритм, что в python/generator.py — сознательно продублирован
// на JS, чтобы веб-демо работало полностью автономно, без бэкенда.

const ALLOWED_SYMBOLS = ["*", "#", ".", ",", "?", "!"];

const SYMBOL_COLORS = {
  "*": "#e03e3e",
  "#": "#2f6fed",
  ".": "#2fa84f",
  ",": "#e08a1e",
  "?": "#8a3fe0",
  "!": "#e03f9c",
};

// Раскладка ЙЦУКЕН -> QWERTY по расположению клавиш.
const KEYBOARD_MAP = {
  й: "q", ц: "w", у: "e", к: "r", е: "t", н: "y",
  г: "u", ш: "i", щ: "o", з: "p", х: "[", ъ: "]",
  ф: "a", ы: "s", в: "d", а: "f", п: "g", р: "h",
  о: "j", л: "k", д: "l", ж: ";", э: "'",
  я: "z", ч: "x", с: "c", м: "v", и: "b", т: "n",
  ь: "m", б: ",", ю: ".", ё: "`",
};

function transliterate(word) {
  return [...word.toLowerCase()].map((ch) => KEYBOARD_MAP[ch] ?? ch).join("");
}

function generatePassword(phrase, symbol) {
  const words = phrase.trim().split(/\s+/);
  if (words.length !== 2 || !words.every((w) => /^[а-яёА-ЯЁ]+$/.test(w))) {
    throw new Error("Нужно ровно два русских слова, без цифр и знаков");
  }
  if (!ALLOWED_SYMBOLS.includes(symbol)) {
    throw new Error("Недопустимый символ");
  }
  const [first, second] = words;
  const value = transliterate(first).toUpperCase() + symbol + transliterate(second).toLowerCase();
  return { value, symbol, color: SYMBOL_COLORS[symbol] };
}

// UI-сценарий 

const chat = document.getElementById("chat");
const controls = document.getElementById("controls");

let state = { phrase: null, symbol: null };

function addBubble(text, who = "bot", extraClass = "") {
  const div = document.createElement("div");
  div.className = `bubble ${who} ${extraClass}`.trim();
  div.textContent = text;
  chat.appendChild(div);
  chat.scrollTop = chat.scrollHeight;
  return div;
}

function clearControls() {
  controls.innerHTML = "";
}

function stepAskPhrase() {
  clearControls();
  addBubble("Привет! Назови любую фразу, состоящую из двух слов 🐾");

  const input = document.createElement("input");
  input.placeholder = "например: Люблю школу";
  const button = document.createElement("button");
  button.textContent = "Сказать";

  const submit = () => {
    const phrase = input.value.trim();
    if (!phrase) return;
    addBubble(phrase, "user");
    try {
      const words = phrase.split(/\s+/);
      if (words.length !== 2 || !words.every((w) => /^[а-яёА-ЯЁ]+$/.test(w))) {
        throw new Error("Нужно ровно два русских слова");
      }
      state.phrase = phrase;
      addBubble(`Проверь, я тебя правильно услышал? Твоя фраза: «${phrase}»`);
      stepConfirmPhrase();
    } catch (e) {
      addBubble(`Хм, не получилось: ${e.message}. Попробуй ещё раз!`);
    }
  };

  button.onclick = submit;
  input.addEventListener("keydown", (e) => { if (e.key === "Enter") submit(); });

  controls.append(input, button);
  input.focus();
}

function stepConfirmPhrase() {
  clearControls();
  const yes = document.createElement("button");
  yes.textContent = "Да, всё верно";
  const no = document.createElement("button");
  no.textContent = "Нет, повторить";
  no.style.background = "#8a94a6";

  yes.onclick = () => {
    addBubble("Да, всё верно", "user");
    addBubble("Отлично! Теперь выбери один из специальных символов:");
    stepChooseSymbol();
  };
  no.onclick = () => {
    addBubble("Нет, повторить", "user");
    stepAskPhrase();
  };

  controls.append(yes, no);
}

function stepChooseSymbol() {
  clearControls();
  ALLOWED_SYMBOLS.forEach((symbol) => {
    const btn = document.createElement("button");
    btn.className = "symbol-btn";
    btn.textContent = symbol;
    btn.style.background = SYMBOL_COLORS[symbol];
    btn.onclick = () => {
      addBubble(symbol, "user");
      addBubble("Отличный выбор! Подожди немного, создаю пароль…");
      state.symbol = symbol;
      setTimeout(stepShowPassword, 500);
    };
    controls.appendChild(btn);
  });
}

function stepShowPassword() {
  clearControls();
  try {
    const result = generatePassword(state.phrase, state.symbol);
    const bubble = addBubble(result.value, "bot", "password");
    bubble.style.borderLeft = `4px solid ${result.color}`;
    addBubble("Для какого сервиса сохранить этот пароль?");
    stepAskService(result);
  } catch (e) {
    addBubble(`Что-то пошло не так: ${e.message}`);
    restartButton();
  }
}

function stepAskService(result) {
  clearControls();
  const input = document.createElement("input");
  input.placeholder = "например: ВКонтакте";
  const button = document.createElement("button");
  button.textContent = "Сохранить";

  const submit = () => {
    const service = input.value.trim() || "приложение";
    addBubble(service, "user");
    addBubble(`Сохранил твой пароль от «${service}», можешь смело им пользоваться! 🐱`);
    restartButton();
  };

  button.onclick = submit;
  input.addEventListener("keydown", (e) => { if (e.key === "Enter") submit(); });

  controls.append(input, button);
  input.focus();
}

function restartButton() {
  clearControls();
  const btn = document.createElement("button");
  btn.textContent = "Начать заново";
  btn.onclick = () => {
    chat.innerHTML = "";
    state = { phrase: null, symbol: null };
    stepAskPhrase();
  };
  controls.appendChild(btn);
}

stepAskPhrase();
