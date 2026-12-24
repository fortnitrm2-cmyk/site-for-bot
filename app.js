const tg = window.Telegram?.WebApp;
if (tg) {
  tg.ready();
  tg.expand();
}

// === НАСТРОЙКИ (НЕ ТРОГАЕМ) ===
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
// ==============================

const RELEASES_URL =
  "https://github.com/fortnitrm2-cmyk/site-for-bot/releases";

const grid = document.getElementById("cardsGrid");
const searchInput = document.getElementById("searchInput");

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

// Поиск
if (searchInput) {
  searchInput.addEventListener("input", () => {
    const q = searchInput.value.trim().toLowerCase();
    const filtered = CARDS.filter(c =>
      c.title.toLowerCase().includes(q)
    );
    renderCards(filtered);
  });
}

// Переключатель темы
const darkBtn = document.getElementById("darkModeBtn");
const lightBtn = document.getElementById("lightModeBtn");

if (darkBtn) {
  darkBtn.addEventListener("click", () => {
    document.body.classList.remove("light");
    darkBtn.classList.add("active");
    lightBtn?.classList.remove("active");
  });
}

if (lightBtn) {
  lightBtn.addEventListener("click", () => {
    document.body.classList.add("light");
    lightBtn.classList.add("active");
    darkBtn?.classList.remove("active");
  });
}

// Кнопки перехода к каталогу и релизам
const scrollToCards = () => {
  document.getElementById("catalogHeader")?.scrollIntoView({
    behavior: "smooth",
    block: "start"
  });
};

document.getElementById("scrollBtn")?.addEventListener("click", scrollToCards);
document.getElementById("rowApps")?.addEventListener("click", scrollToCards);

document.getElementById("rowReleases")?.addEventListener("click", () => {
  openExternal(RELEASES_URL);
});

document.getElementById("fabBtn")?.addEventListener("click", () => {
  openExternal(RELEASES_URL);
});

// Нижняя навигация
const navItems = document.querySelectorAll(".nav-item");
navItems.forEach(btn => {
  btn.addEventListener("click", () => {
    navItems.forEach(b => b.classList.remove("active"));
    btn.classList.add("active");

    const titles = {
      home: "Главная",
      themes: "Темы",
      gallery: "Галерея",
      widgets: "Виджеты",
      profile: "Профиль"
    };

    const pageTitle = document.getElementById("pageTitle");
    if (pageTitle) {
      pageTitle.textContent = titles[btn.dataset.tab] || "Темы";
    }

    grid.style.opacity = "0";
    grid.style.transform = "translateY(8px)";
    setTimeout(() => {
      grid.style.opacity = "1";
      grid.style.transform = "translateY(0)";
    }, 120);
  });
});

renderCards(CARDS);
