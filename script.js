const products = [
  ["Шаурма с курицей","300 ₽","shawarma",""],
  ["Шаурма со свининой","300 ₽","shawarma",""],
  ["Биг-шаурма с курицей","550 ₽","shawarma",""],
  ["Хот-дог в лаваше (2 сосиски)","250 ₽","shawarma",""],
  ["Шаурма с кавказским соусом","300 ₽","shawarma",""],

  ["Свиная корейка","200 ₽","grill","за 100 г"],
  ["Шашлык из свиной шеи","250 ₽","grill","за 100 г"],
  ["Шашлык в хлебе из свиной корейки","1400 ₽","grill",""],
  ["Шашлык в хлебе из свиной шеи","1600 ₽","grill",""],
  ["Курица в беконе (4 шт.)","350 ₽","grill",""],
  ["Шашлык из курицы","200 ₽","grill","за 100 г"],
  ["Стейк из свинины","200 ₽","grill","за 100 г"],
  ["Свиные рёбра","200 ₽","grill","за 100 г"],

  ["Картошка фри","230 ₽","snacks","порция"],
  ["Наггетсы (7 шт.)","250 ₽","snacks",""],
  ["Сырные шарики с моцареллой","320 ₽","snacks",""],
  ["Овощи на гриле","250 ₽","snacks",""],
  ["Луковые кольца","250 ₽","snacks",""]
];

const promos = [
  ["Бесплатная доставка от 2000 ₽","Заказывай любимые блюда — доставку берём на себя."],
  ["Комбо к вечеру","Собери компанию — горячее уже на подходе."],
  ["Вкуснее вместе","Добавь любимую закуску к мясу с мангала."],
  ["Жаркий выбор дня","Загляни в меню и выбери что-нибудь с огоньком."]
];

let category = "all";
let cartCount = 0;
let cartTotal = 0;
let promo = 0;

const grid = document.getElementById("menuGrid");
const search = document.getElementById("search");

function render() {
  const q = search.value.trim().toLocaleLowerCase("ru");

  const list = products.filter(p =>
    (category === "all" || p[2] === category) &&
    p[0].toLocaleLowerCase("ru").includes(q)
  );

  grid.innerHTML = "";

  if (!list.length) {
    grid.innerHTML = '<div class="empty">Ничего не найдено. Попробуй изменить запрос.</div>';
    return;
  }

  const categoryNames = {
    shawarma: "Шаурма",
    grill: "Мясо на мангале",
    snacks: "Закуски"
  };

  const order = ["shawarma", "grill", "snacks"];

  order.forEach(key => {
    const groupProducts = list.filter(p => p[2] === key);

    if (!groupProducts.length) return;

    const section = document.createElement("section");
    section.className = "menu-group";

    const heading = document.createElement("div");
    heading.className = "menu-group-head";
    heading.innerHTML = `
      <h3>${categoryNames[key]}</h3>
      <span>${String(groupProducts.length).padStart(2, "0")} ПОЗИЦИЙ</span>
    `;

    const groupGrid = document.createElement("div");
    groupGrid.className = "menu-group-grid";

    groupProducts.forEach(p => {
      const el = document.createElement("article");
      el.className = "dish";

      el.innerHTML = `
        <div class="dish-top">
          <div>
            <h3>${p[0]}</h3>
            <div class="unit">${p[3] || "Приготовим после заказа"}</div>
          </div>
          <span aria-hidden="true" style="color:var(--accent);font-size:17px">✦</span>
        </div>

        <div class="dish-bottom">
          <span class="price">${p[1]}</span>
          <button class="add" type="button" aria-label="Добавить: ${p[0]}">
            + Добавить
          </button>
        </div>
      `;

      el.querySelector("button").addEventListener("click", () => add(p));
      groupGrid.appendChild(el);
    });

    section.appendChild(heading);
    section.appendChild(groupGrid);
    grid.appendChild(section);
  });
}

function add(p) {
  cartCount++;
  cartTotal += Number(p[1].replace(/[^\d]/g, ""));

  document.getElementById("cartCount").textContent = cartCount;
  document.getElementById("cartTotal").textContent =
    cartTotal.toLocaleString("ru-RU") + " ₽";

  const c = document.getElementById("cart");
  c.classList.remove("bump");
  void c.offsetWidth;
  c.classList.add("bump");

  c.setAttribute(
    "aria-label",
    `Корзина: ${cartCount} товаров, ${cartTotal} рублей`
  );

  const t = document.getElementById("toast");
  t.textContent = `${p[0]} — добавлено`;
  t.classList.add("show");

  setTimeout(() => t.classList.remove("show"), 1500);
}

document.querySelectorAll(".cat").forEach(b =>
  b.addEventListener("click", () => {
    document.querySelectorAll(".cat").forEach(x =>
      x.classList.remove("active")
    );

    b.classList.add("active");
    category = b.dataset.category;
    render();
  })
);

search.addEventListener("input", render);

// Переключение трёх визуальных тем без перезагрузки страницы.
const themeFiles = {
  "balans": "style-balans.css",
  "streetfood": "style-streetfood.css",
  "gastro-premium": "style-gastro-premium.css"
};
const themeLink = document.getElementById("themeStylesheet");
function setTheme(theme) {
  if (!themeFiles[theme]) return;
  themeLink.href = themeFiles[theme];
  document.body.dataset.theme = theme;
  document.querySelectorAll("[data-theme]").forEach(button => {
    const active = button.dataset.theme === theme;
    button.classList.toggle("active", active);
    button.setAttribute("aria-pressed", String(active));
  });
  document.title = `На мангале — ${theme === "balans" ? "Баланс" : theme === "streetfood" ? "Street Food" : "Gastro Premium"}`;
  try { localStorage.setItem("na-mangale-theme", theme); } catch (e) {}
}
document.querySelectorAll(".theme-button").forEach(button =>
  button.addEventListener("click", () => setTheme(button.dataset.theme))
);
try {
  const savedTheme = localStorage.getItem("na-mangale-theme");
  if (savedTheme && themeFiles[savedTheme]) setTheme(savedTheme);
} catch (e) {}

function nextPromo() {
  const box = document.getElementById("promo");
  box.classList.add("burning");

  setTimeout(() => {
    promo = (promo + 1) % promos.length;

    document.getElementById("promoTitle").textContent = promos[promo][0];
    document.getElementById("promoText").textContent = promos[promo][1];

    document.getElementById("promoIndex").textContent =
      String(promo + 1).padStart(2, "0") + " / 04";

    box.classList.remove("burning");
  }, 850);
}

setInterval(nextPromo, 6500);

document.getElementById("cart").addEventListener("click", () => {
  const t = document.getElementById("toast");

  t.textContent = cartCount
    ? `В корзине ${cartCount} позиций на ${cartTotal.toLocaleString("ru-RU")} ₽. Оформление подключим позже.`
    : "Корзина пока пуста";

  t.classList.add("show");
  setTimeout(() => t.classList.remove("show"), 2200);
});

render();
