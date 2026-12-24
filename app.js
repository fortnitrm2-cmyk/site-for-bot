const tg = window.Telegram?.WebApp;
if (tg) {
  tg.ready();
  tg.expand();
}

// === ТВОИ НАСТРОЙКИ (НЕ ТРОГАЕМ) ===
const CUSTOM_PHONE_URL =
  "https://github.com/fortnitrm2-cmyk/site-for-bot/releases/download/Customphone/app-debug.1.apk";

const DIARY_URL =
  "https://github.com/fortnitrm2-cmyk/site-for-bot/releases/download/%D0%94%D0%BD%D0%B5%D0%B2%D0%BD%D0%B8%D0%BA/default.apk";

const CARDS = [
  {
    title: "Custom Phone",
    author: "",
    image: "customphone.jpg",
    url: CUSTOM_PHONE_URL
  },
  {
    title: "Дневник",
    author: "",
    image: "vio.jpg",
    url: DIARY_URL
  }
];
// ===================================

const RELEASES_URL =
  "https://github.com/fortnitrm2-cmyk/site-for-bot/releases";

// === ПРОФИЛЬ ИЗ TELEGRAM ===
const user = tg?.initDataUnsafe?.user || null;

function initProfile() {
  const userNameEl = document.getElementById("userName");
  const avatarEl = document.getElementById("avatar");
  const greetingHint = document.getElementById("greetingHint");

  if (!user) {
    userNameEl.textContent = "Гость";
    avatarEl.textContent = "Г";
    return;
  }

  const firstName = user.first_name || "";
  const lastName = user.last_name || "";
  const username = user.username || "";
  const fullName = `${firstName} ${lastName}`.trim() || username || "Пользователь";
  const displayName = username ? `@${username}` : fullName;

  userNameEl.textContent = displayName;

  if (user.photo_url) {
    avatarEl.innerHTML = `<img src="${user.photo_url}" alt="avatar" />`;
  } else {
    avatarEl.textContent = (firstName || username || "U")[0].toUpperCase();
  }

  if (greetingHint) {
    greetingHint.textContent = `Привет, ${firstName || username || "друг"}! Выбери нужное приложение ниже.`;
  }
}

initProfile();

// === ССЫЛКИ И СКАЧИВАНИЕ ===
function openExternal(url) {
  if (!url) return;
  if (tg && typeof tg.openLink === "function") {
    tg.openLink(url);
  } else {
    window.open(url, "_blank");
  }
}

function downloadFile(url, fileName = "app-debug.apk") {
  if (!url) return;

  if (tg && typeof tg.downloadFile === "function") {
    try {
      tg.downloadFile({ url, fileName });
      return;
    } catch (e) {
      console.warn("downloadFile error:", e);
    }
  }

  if (tg && typeof tg.openLink === "function") {
    tg.openLink(url);
    return;
  }

  const a = document.createElement("a");
  a.href = url;
  a.download = fileName;
  a.target = "_blank";
  document.body.appendChild(a);
  a.click();
  a.remove();
}

// === РЕНДЕР КАРТОЧЕК ===
const grid = document.getElementById("cardsGrid");
const searchInput = document.getElementById("searchInput");

function renderCards(list) {
  grid.innerHTML = "";

  if (!list.length) {
    grid.innerHTML = `
      <div style="grid-column:1/-1;text-align:center;color:var(--muted);padding:30px 10px;">
        Ничего не найдено
      </div>
    `;
    return;
  }

  list.forEach((item, index) => {
    const card = document.createElement("div");
    card.className = "card";
    card.style.animationDelay = `${index * 0.06}s`;

    card.innerHTML = `
      <div class="card-preview">
        <img src="${item.image}" alt="${item.title}" loading="lazy" />
      </div>
      <div class="card-body">
        <div class="card-title">${item.title}</div>
        ${item.author ? `<div class="card-author">Автор: ${item.author}</div>` : `<div class="card-author"></div>`}
        <button class="install-btn">Установить</button>
      </div>
    `;

    const img = card.querySelector("img");
    img.addEventListener("error", () => {
      img.style.display = "none";
      const preview = card.querySelector(".card-preview");
      preview.style.display = "grid";
      preview.style.placeItems = "center";
      preview.style.fontWeight = "800";
      preview.style.fontSize = "18px";
      preview.style.color = "#b7b0ff";
      preview.textContent = item.title;
    });

    card.querySelector(".install-btn").addEventListener("click", () => {
      downloadFile(item.url);
    });

    grid.appendChild(card);
  });
}

if (searchInput) {
  searchInput.addEventListener("input", () => {
    const q = searchInput.value.trim().toLowerCase();
    const filtered = CARDS.filter(c =>
      c.title.toLowerCase().includes(q)
    );
    renderCards(filtered);
  });
}

// === ТЕМА ===
const darkBtn = document.getElementById("darkModeBtn");
const lightBtn = document.getElementById("lightModeBtn");

darkBtn?.addEventListener("click", () => {
  document.body.classList.remove("light");
  darkBtn.classList.add("active");
  lightBtn?.classList.remove("active");
});

lightBtn?.addEventListener("click", () => {
  document.body.classList.add("light");
  lightBtn.classList.add("active");
  darkBtn?.classList.remove("active");
});

// === ПЕРЕКЛЮЧЕНИЕ ЭКРАНОВ ===
const screenHome = document.getElementById("screenHome");
const screenApps = document.getElementById("screenApps");

function showScreen(name) {
  if (name === "home") {
    screenHome.style.display = "block";
    screenApps.style.display = "none";
  } else if (name === "apps") {
    screenHome.style.display = "none";
    screenApps.style.display = "block";
    screenApps.style.animation = "none";
    void screenApps.offsetWidth;
    screenApps.style.animation = "screenIn 0.28s ease both";
  }
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function setActiveNav(tab) {
  document.querySelectorAll(".nav-item").forEach(b => {
    b.classList.toggle("active", b.dataset.tab === tab);
  });
}

// Нижняя навигация
document.querySelectorAll(".nav-item").forEach(btn => {
  btn.addEventListener("click", () => {
    const tab = btn.dataset.tab;

    if (tab === "releases") {
      // Перекидываем в GitHub Releases
      openExternal(RELEASES_URL);
      return;
    }

    setActiveNav(tab);
    showScreen(tab);
  });
});

// Кнопки на главной
document.getElementById("scrollBtn")?.addEventListener("click", () => {
  setActiveNav("apps");
  showScreen("apps");
});

document.getElementById("rowApps")?.addEventListener("click", () => {
  setActiveNav("apps");
  showScreen("apps");
});

document.getElementById("rowReleases")?.addEventListener("click", () => {
  openExternal(RELEASES_URL);
});

document.getElementById("fabBtn")?.addEventListener("click", () => {
  openExternal(RELEASES_URL);
});

// Счётчик приложений
const countEl = document.getElementById("appsCountBottom");
if (countEl) {
  countEl.textContent = `Приложений: ${CARDS.length}`;
}

// Рендер карточек
renderCards(CARDS);
