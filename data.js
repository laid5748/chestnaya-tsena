const categories=[
{name:"Красота",icon:"✳",services:["Мужская стрижка","Женская стрижка"]},
{name:"Ремонт обуви",icon:"⌁",services:["Замена набоек","Установка профилактики"]},
{name:"Печать",icon:"▤",services:["Чёрно-белая печать А4","Цветная печать А4"]},
{name:"Химчистка",icon:"◌",services:["Чистка мужской рубашки","Чистка брюк"]},
{name:"Велосервис",icon:"◎",services:["Замена велосипедной камеры","Регулировка тормозов"]}
];
const descriptions={
"Мужская стрижка":"Стрижка волос машинкой и/или ножницами, без дополнительных услуг. Мытьё и укладка не включены.",
"Женская стрижка":"Стрижка волос по длине и форме. Дополнительный уход, окрашивание и укладка не включены.",
"Замена набоек":"Снятие изношенных набоек и установка новой пары. Материал и тип набоек должны быть указаны в предложении.",
"Установка профилактики":"Установка защитного материала на подошву пары обуви. Стоимость материалов должна быть включена или обозначена отдельно.",
"Чёрно-белая печать А4":"Печать одной стороны листа формата А4 в чёрно-белом режиме, стандартная бумага 80 г/м².",
"Цветная печать А4":"Печать одной стороны листа формата А4 в цветном режиме, стандартная бумага 80 г/м².",
"Чистка мужской рубашки":"Химическая чистка одной мужской рубашки без дополнительных услуг.",
"Чистка брюк":"Химическая чистка одной пары брюк без дополнительных услуг.",
"Замена велосипедной камеры":"Замена камеры на одном колесе велосипеда. Камера и работа должны быть указаны отдельно.",
"Регулировка тормозов":"Регулировка одного тормозного механизма велосипеда без замены комплектующих."
};
const DBKEY = "chestnaya_admin_demo_v1";
const districts = ["Центральный", "Северный", "Юго-Западный", "Южный", "Другой"];
const statuses = {
  CONFIRMED: "Подтверждено организацией",
  VERIFIED: "Проверено командой",
  USER_REPORTED: "На проверке",
  OUTDATED: "Требует обновления",
  REJECTED: "Отклонено"
};
const units = ["за услугу", "за одну стрижку", "за пару", "за сторону А4", "за вещь", "за колесо", "за тормоз", "за приём", "за процедуру", "за снимок", "за зуб", "за коронку"];
const defaultUnits = [units[1], units[1], units[2], units[2], units[3], units[3], units[4], units[4], units[5], units[6]];
const $ = id => document.getElementById(id);
const esc = value => String(value ?? "").replace(/[&<>"']/g, char => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
}[char]));
const money = value => Number(value).toLocaleString("ru-RU", {maximumFractionDigits: 2});
const normalize = value => String(value ?? "").trim().toLocaleLowerCase("ru").replace(/ё/g, "е");
const today = () => {
  const now = new Date();
  now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
  return now.toISOString().slice(0, 10);
};
const formatDate = date => date ? new Date(date.slice(0, 10) + "T00:00:00").toLocaleDateString("ru-RU") : "Не указана";
const age = date => (Date.parse(today()) - Date.parse(date)) / 86400000;
function safeUrl(value) {
  try {
    const url = new URL(value);
    return ["http:", "https:"].includes(url.protocol) ? url.href : "";
  } catch {
    return "";
  }
}
function external(value, label) {
  const url = safeUrl(value);
  return url ? `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(label)}</a>` : "";
}
function empty(text) {
  return `<div class="empty-state">${esc(text)}</div>`;
}
const seedServices = categories.flatMap(category => category.services.map(name => ({
  name, category: category.name, description: descriptions[name]
}))).map((service, index) => ({...service, id: index + 1, unit: defaultUnits[index]}));
const caseOrg = {
  id: 101, name: "Барбершоп Mr.Boroda", district: "Центральный",
  address: "Москва, ул. Большая Татарская, 35, стр. 3", website: "https://mr-boroda.ru/"
};
const caseOffer = {
  id: 101, serviceId: 1, orgId: 101, price: 1200, unit: units[1], status: "VERIFIED",
  composition: "Мужская стрижка, 35 минут. Подробный состав в прайсе не указан.",
  extras: "Укладка — 400 ₽ отдельно. Обязательные доплаты не указаны.",
  conditions: "Окончательную стоимость и состав услуги уточняйте у организации.",
  source_url: "https://mr-boroda.ru/", checked_at: "2026-11-21",
  verification: "Официальный прайс, по данным команды проекта", comparable: false
};
function readData() {
  let stored;
  try {
    stored = JSON.parse(localStorage.getItem(DBKEY));
  } catch {
    stored = null;
  }
  if (!stored || !["services", "organizations", "offers"].every(key => Array.isArray(stored[key]))) {
    return addDentistryCatalog({services: seedServices.map(service => ({...service})), organizations: [{...caseOrg}],
      offers: [{...caseOffer}], requests: [], categories: categories.map(item => item.name)});
  }
  return addDentistryCatalog({
    ...stored,
    categories: stored.categories ?? [...new Set([...categories.map(item => item.name), ...stored.services.map(item => item.category)])],
    requests: stored.requests ?? [],
    services: stored.services.map(service => {
      const original = seedServices.find(item => item.name === service.name);
      return {...service, description: service.description || original?.description || "", unit: service.unit || original?.unit || units[0]};
    })
  });
}
function saveData(data) {
  localStorage.setItem(DBKEY, JSON.stringify(data));
}
function nextId(rows) {
  return Math.max(Date.now(), ...rows.map(row => Number(row.id) + 1));
}
function publicOffer(offer) {
  return ["VERIFIED", "CONFIRMED", "OUTDATED"].includes(offer.status) && offer.price !== "" && offer.price != null && Number.isFinite(Number(offer.price)) && Number(offer.price) >= 0;
}
function currentOffer(offer) {
  const days = age(offer.checked_at);
  return publicOffer(offer) && offer.status !== "OUTDATED" &&
    Boolean(safeUrl(offer.source_url) || offer.verification) && days >= 0 && days <= 30 &&
    (!offer.expiresAt || offer.expiresAt >= today());
}
function comparable(offer, service) {
  return currentOffer(offer) && offer.comparable === true && offer.unit === service.unit && !Number(offer.maxPrice) && offer.priceType !== "from";
}
function priceLabel(offer) {
  if (offer.priceType === "from") return `от ${money(offer.price)} ₽`;
  if (Number(offer.price) === 0 && !Number(offer.maxPrice)) return "Бесплатно";
  return Number(offer.maxPrice) > Number(offer.price)
    ? `${money(offer.price)}–${money(offer.maxPrice)} ₽` : `${money(offer.price)} ₽`;
}
function linkTo(page, id) {
  return "#" + page + (id == null ? "" : "/" + encodeURIComponent(id));
}
function options(values, selected) {
  return values.map(([value, name]) => `<option value="${esc(value)}"${String(value) === String(selected) ? " selected" : ""}>${esc(name)}</option>`).join("");
}
function districtOptions(organizations) {
  const neighborhoods = [...new Set(organizations.map(org => org.neighborhood).filter(Boolean))].sort((a, b) => a.localeCompare(b, "ru"));
  return options([["", "Вся Москва"]]) +
    `<optgroup label="Округа">${options(districts.map(name => [name, name]))}</optgroup>` +
    (neighborhoods.length ? `<optgroup label="Районы">${options(neighborhoods.map(name => ["район/" + name, name]))}</optgroup>` : "");
}
function matchesArea(value, organization) {
  return !value || value === organization.district || value === "район/" + organization.neighborhood;
}
function offerHistory(previous, updated) {
  const history = previous.history || [];
  if (Number(previous.price) === Number(updated.price) && Number(previous.maxPrice || 0) === Number(updated.maxPrice || 0)
    && (previous.unit || "") === (updated.unit || "")
    && (previous.priceType || "") === (updated.priceType || "")) return history;
  return [{
    price: previous.price, maxPrice: previous.maxPrice, unit: previous.unit,
    priceType: previous.priceType, expiresAt: previous.expiresAt,
    checked_at: previous.checked_at, changed_at: today(), status: previous.status,
    comparable: previous.comparable, hasSource: Boolean(safeUrl(previous.source_url) || previous.verification)
  }, ...history];
}
function summary(values) {
  const sorted = values.slice().sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return {min: sorted[0], max: sorted.at(-1), median: sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2};
}
