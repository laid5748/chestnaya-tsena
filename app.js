const root = $("content");
let data = readData();
let catalogState = {query: "", category: ""};
let activeRoute = "";

const categoryMarks = {"Красота": "✂", "Ремонт обуви": "⌁", "Печать": "▤", "Химчистка": "◇", "Велосервис": "◎", "Стоматология": "✚"};
const field = (label, control) => `<label class="field">${label}${control}</label>`;
const heading = (title, description = "") => `<header class="page-heading"><h1 tabindex="-1">${esc(title)}</h1>${description ? `<p>${esc(description)}</p>` : ""}</header>`;
const regionBadge = '<span class="location"><span aria-hidden="true"></span>Москва</span>';
function matched(service, query) {
  const haystack = normalize(service.name + " " + service.category).replace(/a4/g, "а4");
  return normalize(query).replace(/a4/g, "а4").split(/\s+/).every(word => haystack.includes(word));
}
function serviceLink(service) {
  return `<a class="service-row" href="${linkTo("compare", service.id)}"><span><strong>${esc(service.name)}</strong><small>${esc(service.unit)}</small></span><span class="row-arrow" aria-hidden="true">→</span></a>`;
}
function home() {
  const firstService = data.services.find(service => service.id === caseOffer.serviceId);
  root.innerHTML = `<section class="hero">
    <div class="hero-intro">${regionBadge}
      <h1 tabindex="-1">Сколько стоит<br>услуга в Москве?</h1>
      <p>Посмотрите цены, состав работ и доплаты у разных исполнителей.</p>
      <form class="hero-search" id="heroSearch" role="search">
        <input id="heroQuery" type="search" aria-label="Название услуги" placeholder="Название услуги" required>
        <button class="primary">Найти услугу</button>
      </form>
      <div class="quick-search"><span>Быстрый поиск</span>${data.services.slice(0, 1).concat(data.services.slice(2, 3), data.services.slice(4, 5)).map(service =>
        `<a href="${linkTo("compare", service.id)}">${esc(service.name[0].toLocaleLowerCase("ru") + service.name.slice(1))}</a>`).join("")}</div>
    </div>
    <aside class="sample-wrap" aria-label="Пример из отчёта"><div class="receipt">
      <p class="receipt-caption">Пример из отчёта МАИ</p>
      <h2>Мужская стрижка</h2><p class="receipt-org">Барбершоп Mr.Boroda</p>
      <div class="receipt-price">1 200 <span>₽</span></div>
      <dl><div><dt>Единица расчёта</dt><dd>За одну стрижку</dd></div><div><dt>Укладка</dt><dd>400 ₽ отдельно</dd></div>
      <div><dt>Проверено</dt><dd>21 ноября 2026</dd></div></dl>
      ${firstService ? `<a class="receipt-link" href="${linkTo("compare", firstService.id)}">Смотреть предложения <span aria-hidden="true">→</span></a>` : external(caseOffer.source_url, "Официальный прайс")}
    </div></aside>
  </section>
  <section class="catalog-preview"><div class="section-title"><h2>Категории услуг</h2><a href="#catalog">Весь каталог <span aria-hidden="true">→</span></a></div>
    <div class="category-grid">${data.categories.map(category => {
      const count = data.services.filter(service => service.category === category).length;
      return `<a class="category-card" href="${linkTo("catalog", category)}"><span class="category-mark" aria-hidden="true">${categoryMarks[category] || "◦"}</span><strong>${esc(category)}</strong><small>Услуг в каталоге: ${count}</small></a>`;
    }).join("")}</div>
  </section>`;
  $("heroSearch").onsubmit = event => {
    event.preventDefault();
    const query = $("heroQuery").value.trim();
    if (!query) return;
    const matches = data.services.filter(service => matched(service, query));
    const exact = matches.find(service => normalize(service.name) === normalize(query));
    if (exact || matches.length === 1) {
      location.hash = linkTo("compare", (exact || matches[0]).id);
    } else {
      location.hash = linkTo("search", query);
    }
  };
}
function catalog(category = "", query = "") {
  catalogState = {category, query};
  root.innerHTML = `${heading("Каталог услуг", "Выберите конкретную услугу, чтобы сравнить стоимость и условия.")}
    <div class="catalog-controls"><input id="catalogQuery" type="search" aria-label="Поиск по услугам" placeholder="Название услуги" value="${esc(query)}">
    <div class="chips" id="categoryFilters" aria-label="Категории"></div></div><div id="catalogGroups" aria-live="polite"></div>`;
  const filters = $("categoryFilters");
  filters.innerHTML = [["", "Все категории"], ...data.categories.map(name => [name, name])].map(([value, name]) =>
    `<button type="button" data-category="${esc(value)}" aria-pressed="false">${esc(name)}</button>`).join("");
  function renderGroups() {
    const {query, category} = catalogState;
    for (const button of filters.querySelectorAll("button")) {
      button.setAttribute("aria-pressed", String(button.dataset.category === category));
    }
    const groups = data.categories.filter(name => !category || name === category).map(name => ({
      name, services: data.services.filter(service => service.category === name && matched(service, query))
    })).filter(group => group.services.length);
    $("catalogGroups").innerHTML = groups.length ? groups.map(group =>
      `<section class="catalog-group"><h2>${esc(group.name)}</h2><div class="service-list">${group.services.map(serviceLink).join("")}</div></section>`).join("") :
      `<div class="empty-state"><p>Услуги не найдены.</p><button id="clearSearch" class="secondary">Сбросить поиск</button></div>`;
    if ($("clearSearch")) $("clearSearch").onclick = () => {
      catalogState = {category: "", query: ""};
      $("catalogQuery").value = "";
      $("catalogQuery").focus();
      renderGroups();
    };
  }
  $("catalogQuery").oninput = event => { catalogState.query = event.target.value; renderGroups(); };
  filters.onclick = event => {
    const button = event.target.closest("button");
    if (!button) return;
    catalogState.category = button.dataset.category;
    renderGroups();
  };
  renderGroups();
}
function renderOffer(offer, service, showOrg = true) {
  const org = data.organizations.find(item => item.id === offer.orgId);
  const label = offer.expiresAt && offer.expiresAt < today() ? "Акция закончилась" :
    currentOffer(offer) ? statuses[offer.status] : age(offer.checked_at) > 60 ? "Устарело" : "Требует обновления";
  const history = offer.history?.length ? `<details class="offer-history"><summary>История цены (${offer.history.length})</summary><ul>${offer.history.map(entry =>
    `<li><strong>${priceLabel(entry)}</strong> ${esc(entry.unit || "")}<span>Заменена ${formatDate(entry.changed_at)}${entry.checked_at ? ` · проверена ${formatDate(entry.checked_at)}` : ""}</span></li>`).join("")}</ul></details>` : "";
  return `<article class="offer-card"><div class="offer-top"><div>
    <h3>${showOrg ? `<a href="${linkTo("organization", org.id)}">${esc(org.name)}</a>` : `<a href="${linkTo("compare", service.id)}">${esc(service.name)}</a>`}</h3>
    <p>${esc(showOrg ? [org.neighborhood || (org.district === "Другой" ? "" : org.district), org.address].filter(Boolean).join(" · ") : service.category)}</p></div>
    <div class="offer-price"><strong>${priceLabel(offer)}</strong><small>${esc(offer.unit || "Единица не указана")}</small></div></div>
    <dl class="offer-details">
      <div><dt>Входит в цену</dt><dd>${esc(offer.composition || "Состав не указан")}</dd></div>
      <div><dt>Доплаты</dt><dd>${esc(offer.extras || "Не указаны")}</dd></div>
      ${offer.conditions ? `<div><dt>Условия</dt><dd>${esc(offer.conditions)}</dd></div>` : ""}
      <div><dt>Проверка</dt><dd>${formatDate(offer.checked_at)} · ${esc(label)}${offer.verification ? `<small>${esc(offer.verification)}</small>` : ""}</dd></div>
    </dl>
    ${history}<div class="offer-links">${external(offer.source_url, "Источник цены") || "<span>Ссылка на источник не указана</span>"}<a href="${linkTo("report", offer.id)}">Сообщить об ошибке</a></div></article>`;
}
function serviceOffers(service) {
  return data.offers.filter(offer => offer.serviceId === service.id && publicOffer(offer) &&
    data.organizations.some(org => org.id === offer.orgId));
}
function compare(id) {
  const service = data.services.find(item => item.id === Number(id || 1));
  if (!service) return missing();
  root.innerHTML = `<a class="back-link" href="${linkTo("catalog", service.category)}">← ${esc(service.category)}</a>
    ${heading(service.name, service.description)}
    <div class="compare-layout"><aside class="filter-panel"><div class="section-title"><h2>Фильтры</h2><button class="quiet" id="clearFilters">Сбросить</button></div>
      ${field("Округ или район", `<select id="districtFilter">${districtOptions(data.organizations)}</select>`)}
      ${field("Статус проверки", '<select id="statusFilter"><option value="">Все статусы</option><option value="current">Актуальные</option><option value="old">Требуют обновления</option></select>')}
      <fieldset><legend>Цена, ₽</legend><div class="range-inputs"><input id="minPrice" type="number" min="0" aria-label="Цена от" placeholder="От"><input id="maxPrice" type="number" min="0" aria-label="Цена до" placeholder="До"></div></fieldset>
      ${field("Условия и состав", '<input id="termsFilter" placeholder="С материалами">')}
    </aside>
    <section class="results"><div class="section-title results-title"><div><h2>Предложения</h2><p id="resultsCount" aria-live="polite"></p></div>
    <select id="sortSelect" aria-label="Сортировка"><option value="asc">Сначала дешевле</option><option value="desc">Сначала дороже</option><option value="date">Сначала проверенные недавно</option></select></div>
    <div id="market"></div><div class="offer-list" id="offersList"></div>
    <p class="section-action"><a class="secondary" href="${linkTo("request", service.id)}">Предложить цену</a></p></section></div>`;
  const ids = ["districtFilter", "statusFilter", "minPrice", "maxPrice", "termsFilter"];
  function refresh() {
    const [district, status, from, to, terms] = ids.map(fieldId => $(fieldId).value);
    const all = serviceOffers(service);
    const min = from === "" ? 0 : Number(from);
    const max = to === "" ? Infinity : Number(to);
    const rows = all.filter(offer => {
      const org = data.organizations.find(item => item.id === offer.orgId);
      return matchesArea(district, org) && (!status || (status === "current") === currentOffer(offer)) &&
        (offer.priceType === "from" || Number(offer.maxPrice || offer.price) >= min) && Number(offer.price) <= max &&
        normalize([offer.conditions, offer.composition, offer.extras].join(" ")).includes(normalize(terms));
    });
    const ordering = $("sortSelect").value;
    rows.sort((a, b) => ordering === "date" ? String(b.checked_at || "").localeCompare(a.checked_at || "") :
      ordering === "desc" ? b.price - a.price : a.price - b.price);
    $("market").innerHTML = min > max ? "" : renderStats(rows, service);
    $("resultsCount").textContent = `Найдено: ${min > max ? 0 : rows.length}`;
    $("offersList").innerHTML = min > max ? empty("Нижняя граница цены выше верхней.") : rows.length ?
      rows.map(row => renderOffer(row, service)).join("") : empty(all.length ?
        "По этим фильтрам предложений нет." : "По этой услуге пока нет опубликованных цен.");
  }
  for (const fieldId of [...ids, "sortSelect"]) $(fieldId).oninput = refresh;
  $("clearFilters").onclick = () => {
    for (const fieldId of ids) $(fieldId).value = "";
    $("sortSelect").value = "asc";
    refresh();
  };
  refresh();
}
function comparablePrices(rows, service) {
  const latest = new Map();
  for (const row of rows.filter(offer => comparable(offer, service))) {
    const previous = latest.get(row.orgId);
    if (!previous || row.checked_at > previous.checked_at ||
      (row.checked_at === previous.checked_at && row.id > previous.id)) latest.set(row.orgId, row);
  }
  return [...latest.values()].map(offer => Number(offer.price));
}
function renderStats(rows, service) {
  const prices = comparablePrices(rows, service);
  if (!rows.length) return "";
  if (prices.length < 5) return `<p class="data-note">Сводка появится после проверки сопоставимых цен у пяти организаций. Сейчас в выборке ${prices.length}.</p>`;
  const totals = summary(prices);
  return `<dl class="price-summary"><div><dt>Медиана</dt><dd>${money(totals.median)} ₽</dd></div>
    <div><dt>Диапазон</dt><dd>${money(totals.min)}–${money(totals.max)} ₽</dd></div>
    <div><dt>Организаций</dt><dd>${prices.length}</dd></div></dl>`;
}
function organization(id) {
  const org = data.organizations.find(item => item.id === Number(id));
  if (!org) return missing();
  const published = data.offers.filter(offer => offer.orgId === org.id && publicOffer(offer) && data.services.some(service => service.id === offer.serviceId));
  if (!published.length) return missing();
  const phone = String(org.phone || "").replace(/[^+\d]/g, "");
  root.innerHTML = `<a class="back-link" href="#catalog">← Каталог</a>${heading(org.name, [org.neighborhood, org.address].filter(Boolean).join(" · "))}
    <div class="contact-panel">${org.description ? `<p>${esc(org.description)}</p>` : ""}
    ${phone ? `<a href="tel:${esc(phone)}">${esc(org.phone)}</a>` : ""} ${external(org.website, "Сайт организации")}</div>
    <section><h2>Услуги и цены</h2><div class="offer-list">${published.map(offer => renderOffer(offer, data.services.find(service => service.id === offer.serviceId), false)).join("")}</div></section>`;
}
function request(id, report = false) {
  const offer = report ? data.offers.find(item => item.id === Number(id) && publicOffer(item)) : null;
  if (report && !offer) return missing();
  const service = data.services.find(item => item.id === (offer ? offer.serviceId : Number(id)));
  const org = data.organizations.find(item => item.id === offer?.orgId);
  if (report && (!service || !org)) return missing();
  root.innerHTML = `<a class="back-link" href="${service ? linkTo("compare", service.id) : "#catalog"}">← ${esc(service?.name || "Каталог")}</a>
  ${heading(report ? "Сообщить об ошибке" : "Предложить цену", report ?
    `${org.name} · ${service.name}` : "Укажите организацию, стоимость и что входит в услугу. Цену опубликуют после проверки.")}
  <form class="submission panel" id="submission">
    ${report ? "" : `<div class="form-grid">${field("Услуга", `<select name="serviceId" required>${options([["", "Выберите услугу"], ...data.services.map(item => [item.id, item.name])], service?.id)}</select>`)}
    ${field("Организация", '<input name="organization" required maxlength="160">')}
    ${field("Цена от, ₽", '<input name="price" type="number" min="0" step="0.01" required>')}
    ${field("Цена до, ₽ (для диапазона)", '<input name="maxPrice" type="number" min="0.01" step="0.01">')}
    ${field("Единица расчёта", `<select name="unit" required>${options([["", "Выберите единицу"], ...units.map(unit => [unit, unit])], service?.unit)}</select>`)}
    ${field("Адрес", '<input name="address" maxlength="240">')}</div>`}
    ${field(report ? "Что нужно исправить?" : "Состав услуги и условия", '<textarea name="description" rows="3" maxlength="1500" required></textarea>')}
    ${report ? "" : field("Доплаты, если есть", '<input name="extras" maxlength="400">')}
    ${field("Ссылка на источник (если есть)", '<input name="source_url" type="url" placeholder="https://…" maxlength="800">')}
    ${field("Ваше имя или организация", '<input name="author" maxlength="160" required>')}
    <p id="formError" class="error" role="alert"></p><button class="primary">Отправить на проверку</button>
  </form>`;
  const form = $("submission");
  form.onsubmit = event => {
    event.preventDefault();
    const values = Object.fromEntries([...new FormData(form)].map(([key, value]) => [key, value.trim()]));
    const error = $("formError");
    if (!values.author || !values.description || (!report && !values.organization)) {
      error.textContent = "Заполните обязательные поля.";
      return;
    }
    if (values.source_url && !safeUrl(values.source_url)) {
      error.textContent = "Ссылка должна начинаться с http:// или https://.";
      return;
    }
    if (Number(values.maxPrice) && Number(values.maxPrice) <= Number(values.price)) {
      error.textContent = "Верхняя граница должна быть больше начальной цены.";
      return;
    }
    const latest = readData();
    latest.requests.push({...values, id: nextId(latest.requests), offerId: offer?.id, serviceId: service?.id && report ? service.id : Number(values.serviceId),
      type: report ? "correction" : "offer", status: "pending", submitted_at: new Date().toISOString()});
    try {
      saveData(latest);
    } catch {
      error.textContent = "Браузер не смог сохранить заявку. Проверьте доступ к локальному хранилищу.";
      return;
    }
    data = latest;
    form.outerHTML = `<div class="panel success" role="status" tabindex="-1"><h2>Заявка на проверке</h2><p>Она появилась в очереди модерации этого браузера.</p><a href="${service ? linkTo("compare", service.id) : "#catalog"}">Вернуться к услугам</a></div>`;
    root.querySelector(".success").focus();
  };
}
function shiftDate(date, offset) {
  const instant = new Date(date + "T00:00:00Z");
  instant.setUTCDate(instant.getUTCDate() + offset);
  return instant.toISOString().slice(0, 10);
}
function recordedPriceOn(offer, date, service) {
  const replaced = [...(offer.history || [])].reverse().find(entry => entry.changed_at > date);
  const version = replaced || offer;
  const days = (Date.parse(date) - Date.parse(version.checked_at)) / 86400000;
  if (!["CONFIRMED", "VERIFIED"].includes(version.status) || !version.comparable ||
    version.unit !== service.unit || Number(version.maxPrice) || version.priceType === "from" ||
    version.price == null || version.price === "" || !(Number(version.price) >= 0) || (version.expiresAt && version.expiresAt < date) ||
    !(version.hasSource || safeUrl(version.source_url) || version.verification) || !(days >= 0 && days <= 30)) return null;
  return {...version, orgId: offer.orgId, id: offer.id};
}
function chartDates(period) {
  const end = today();
  return Array.from({length: 5}, (_, index) => shiftDate(end, -Math.round((period - 1) * (4 - index) / 4)));
}
function marketTrend(service, period) {
  const checkpoints = chartDates(period);
  const offers = data.offers.filter(offer => offer.serviceId === service.id && data.organizations.some(org => org.id === offer.orgId));
  return checkpoints.map(date => {
    const latest = new Map();
    for (const offer of offers) {
      const row = recordedPriceOn(offer, date, service);
      if (!row) continue;
      const previous = latest.get(row.orgId);
      if (!previous || row.checked_at > previous.checked_at ||
        (row.checked_at === previous.checked_at && row.id > previous.id)) latest.set(row.orgId, row);
    }
    const prices = [...latest.values()].map(row => Number(row.price));
    return {date, value: prices.length >= 5 ? summary(prices).median : null};
  });
}
function trendChart(points) {
  const figures = points.filter(point => point.value !== null);
  const prices = figures.map(point => point.value);
  const minimum = prices.length ? Math.min(...prices) : 0;
  const maximum = prices.length ? Math.max(...prices) : 0;
  const pad = Math.max(1, (maximum - minimum) * .1, maximum * .025);
  const ceiling = Math.ceil(maximum + pad);
  const floor = Math.max(0, Math.floor(minimum - pad));
  const axis = Array.from({length: 4}, (_, i) => prices.length ? money(Math.round(ceiling - (ceiling - floor) * i / 3)) + " ₽" : "");
  const coordinates = points.map((point, index) => point.value === null ? null : [
    8 + index * 146,
    12 + (ceiling - point.value) * 156 / (ceiling - floor)
  ]);
  const line = coordinates.map((point, index) => point ?
    (coordinates[index - 1] ? "L" : "M") + point.join(" ") : "").join(" ");
  const marks = coordinates.map(point => point ?
    `<circle cx="${point[0]}" cy="${point[1]}" r="4.5"></circle>` : "").join("");
  const values = figures.map(point => `${formatDate(point.date)}: ${money(point.value)} ₽`).join("; ");
  return `<figure class="trend-figure">
    <div class="trend-chart" role="img" aria-label="${esc(values || "Недостаточно данных для расчёта медианы")}">
      <div class="trend-axis" aria-hidden="true">${axis.map(label => `<span>${label}</span>`).join("")}</div>
      <div class="trend-plot" aria-hidden="true">
        <svg viewBox="0 0 600 180" preserveAspectRatio="none">
          <path class="trend-gridline" d="M0 12H600 M0 64H600 M0 116H600 M0 168H600"></path>
          ${figures.length ? `<path class="trend-line" d="${line}"></path>${marks}` : ""}
        </svg>
        ${figures.length ? "" : '<p class="trend-empty">Для точки графика нужны сопоставимые цены пяти организаций.</p>'}
      </div>
      <div class="trend-dates" aria-hidden="true">${points.map(point => `<span>${formatDate(point.date).slice(0, 5)}</span>`).join("")}</div>
    </div>
    ${figures.length ? `<figcaption>${values}</figcaption>` : ""}
  </figure>`;
}
function analytics() {
  let example = false;
  const exampleDistricts = [[850, 880, 950, 970, 1000], [990, 1050, 1100, 1150, 1230], [1150, 1200, 1350, 1500, 1650]];
  root.innerHTML = `<div class="analytics-heading">${heading("Аналитика цен")}
    <button class="secondary" id="analyticsExample" aria-pressed="false">Учебный пример</button></div>
  <section class="analytics-band" aria-label="Параметры аналитики">
    <div>${regionBadge}<h2>Цены по услугам</h2><p id="analyticsMode">Динамика и сравнение округов Москвы.</p></div>
    <div class="analytics-controls">${field("Услуга", `<select id="analyticsService">${options(data.services.map(service => [service.id, service.name]))}</select>`)}
    ${field("Период графика", '<select id="analyticsPeriod"><option value="30">Последние 30 дней</option><option value="14">Последние 14 дней</option><option value="7">Последние 7 дней</option></select>')}</div>
  </section>
  <div id="analysisResult" aria-live="polite"></div>`;
  function refresh() {
    const service = data.services.find(item => item.id === Number($("analyticsService").value));
    if (!service && !example) { $("analysisResult").innerHTML = empty("В каталоге пока нет услуг."); return; }
    const period = Number($("analyticsPeriod").value);
    const rows = example ? [] : serviceOffers(service).filter(row => currentOffer(row));
    const prices = example ? exampleDistricts.flat() : comparablePrices(rows, service);
    const totals = prices.length >= 5 ? summary(prices) : {};
    const districtData = (example ? districts.slice(0, 3) : districts.filter(name => name !== "Другой")).map((name, index) => {
      const local = example ? exampleDistricts[index] :
        comparablePrices(rows.filter(row => data.organizations.find(org => org.id === row.orgId)?.district === name), service);
      return {name, count: local.length, median: local.length >= 5 ? summary(local).median : null};
    });
    const maximum = Math.max(...districtData.map(district => district.median || 0));
    const districtRows = districtData.map(({name, count, median}) =>
      `<li><div><strong>${name}</strong><span>${median === null ? `Организаций: ${count} из 5` : money(median) + " ₽"}</span></div>
      <div class="district-track" aria-hidden="true">${median === null ? "" : `<span style="width:${100 * median / maximum}%"></span>`}</div></li>`).join("");
    const exampleTrend = [970, 1030, 1010, 1090, 1100];
    const lastDate = Date.parse(today());
    const points = example ? chartDates(period).map(date => {
      const elapsed = (lastDate - Date.parse(date)) / 86400000;
      const position = (29 - elapsed) * (exampleTrend.length - 1) / 29;
      const lower = Math.floor(position);
      const upper = Math.ceil(position);
      const value = Math.round(exampleTrend[lower] + (exampleTrend[upper] - exampleTrend[lower]) * (position - lower));
      return {date, value};
    }) : marketTrend(service, period);
    const metric = (label, value) => `<div><dt>${label}</dt><dd>${value === undefined ? "—" : money(value) + " ₽"}</dd></div>`;
    $("analysisResult").innerHTML = `<dl class="market-metrics">
      ${metric("Медиана", totals.median)}${metric("Минимум", totals.min)}${metric("Максимум", totals.max)}
      <div><dt>Организаций в выборке</dt><dd>${prices.length}</dd></div></dl>
      <div class="analytics-charts">
        <section class="trend-section"><h2>Динамика стоимости</h2><p>Медиана на дату, ${esc(example ? "за одну стрижку" : service.unit)}</p>${trendChart(points)}</section>
        <section class="district-section"><h2>Сравнение округов</h2><p>Медиана по каждому округу</p><ul class="district-bars">${districtRows}</ul></section>
      </div>
      <p class="analytics-source"><a href="#method">Как считаются показатели</a></p>`;
  }
  $("analyticsService").oninput = refresh;
  $("analyticsPeriod").oninput = refresh;
  $("analyticsExample").onclick = () => {
    example = !example;
    $("analyticsExample").setAttribute("aria-pressed", String(example));
    $("analyticsMode").textContent = example ? "Вымышленные данные для демонстрации графиков." : "Динамика и сравнение округов Москвы.";
    const services = $("analyticsService");
    if (example) {
      services.dataset.previous = services.value;
      services.innerHTML = options([["", "Мужская стрижка (пример)"]]);
    } else {
      services.innerHTML = options(data.services.map(service => [service.id, service.name]), services.dataset.previous);
    }
    services.disabled = example;
    refresh();
  };
  refresh();
}
function addresses() {
  root.innerHTML = `${heading("Адреса организаций", "Выберите услугу, округ или район Москвы.")}
    <div class="controls-panel">${field("Услуга", `<select id="mapService">${options([["", "Все услуги"], ...data.services.map(service => [service.id, service.name])])}</select>`)}
    ${field("Округ или район", `<select id="mapDistrict">${districtOptions(data.organizations)}</select>`)}</div><div id="addressResults" class="service-list" aria-live="polite"></div>`;
  function refresh() {
    const orgs = data.organizations.filter(org => org.address && matchesArea($("mapDistrict").value, org) &&
      data.offers.some(offer => offer.orgId === org.id && publicOffer(offer) && data.services.some(service => service.id === offer.serviceId) &&
      (!$("mapService").value || offer.serviceId === Number($("mapService").value))));
    $("addressResults").innerHTML = orgs.length ? orgs.map(org => `<article class="address-row"><div><h3><a href="${linkTo("organization", org.id)}">${esc(org.name)}</a></h3><p>${esc([org.neighborhood, org.address].filter(Boolean).join(" · "))}</p></div>
      ${external(`https://yandex.ru/maps/?text=${encodeURIComponent(org.address)}`, "Открыть на карте")}</article>`).join("") : empty("По этим фильтрам адресов нет.");
  }
  $("mapService").oninput = refresh;
  $("mapDistrict").oninput = refresh;
  refresh();
}
function method() {
  root.innerHTML = `${heading("Как проверяем цены")}
    <div class="method-list">
      <section><h2>Состав услуги</h2><p>Для сравнения нужны одинаковая единица расчёта и сопоставимый состав работ. В карточке отдельно указаны доплаты, условия и диапазон, если окончательная цена меняется.</p></section>
      <section><h2>Источник и дата</h2><p>Используем официальный прайс или подтверждение организации. В карточке показываем источник и дату проверки. На 31-й день цена получает отметку «Требует обновления» и исключается из расчётов. После 60 дней помечается как устаревшая.</p></section>
      <section><h2>Статистика</h2><p>Минимум, максимум и медиана появляются при наличии сопоставимых фиксированных цен минимум у пяти организаций. Для сводки округа тот же порог действует отдельно.</p></section>
      <section><h2>Исправления</h2><p>Модератор проверяет новые цены и сообщения об ошибках. Изменения опубликованной цены сохраняются в её истории.</p><a href="#request">Предложить цену</a></section>
    </div>`;
}
function missing() {
  root.innerHTML = `${heading("Страница не найдена")}<a href="#catalog">Перейти в каталог</a>`;
}
function route({focus = false} = {}) {
  const hash = location.hash.slice(1) || "home";
  if (hash === "content") return;
  if (hash === activeRoute && focus) return;
  activeRoute = hash;
  const [page, encoded] = hash.split("/");
  let id;
  try { id = encoded ? decodeURIComponent(encoded) : ""; } catch { id = ""; }
  data = readData();
  const views = {home, catalog: () => catalog(id), search: () => catalog("", id), compare: () => compare(id),
    organization: () => organization(id), request: () => request(id), report: () => request(id, true), analytics, map: addresses, method};
  const menuPage = ["search", "compare", "organization"].includes(page) ? "catalog" : page;
  for (const link of $("primaryNav").querySelectorAll("a")) {
    if (link.hash === "#" + menuPage) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  }
  menu(false);
  (Object.hasOwn(views, page) ? views[page] : missing)();
  if (focus) {
    window.scrollTo(0, 0);
    root.querySelector("h1")?.focus({preventScroll: true});
  }
}
function menu(open) {
  $("menuToggle").setAttribute("aria-expanded", String(open));
  $("primaryNav").classList.toggle("open", open);
}
$("menuToggle").onclick = () => menu($("menuToggle").getAttribute("aria-expanded") !== "true");
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && $("menuToggle").getAttribute("aria-expanded") === "true") {
    menu(false);
    $("menuToggle").focus();
  }
});
document.querySelector(".skip").onclick = event => {
  event.preventDefault();
  root.querySelector("h1")?.focus();
};
window.addEventListener("hashchange", () => route({focus: true}));
window.addEventListener("storage", event => {
  if (event.key === DBKEY && !["request", "report"].includes(activeRoute.split("/")[0])) route();
});
route();
