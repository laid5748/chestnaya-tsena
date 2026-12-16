const loginKey = "chestnaya_demo_admin";
let data = readData();
let activeTab = "moderation";

function loginView(authenticated) {
  $("loginView").hidden = authenticated;
  $("adminView").hidden = !authenticated;
  $("logout").hidden = !authenticated;
  if (authenticated) render();
}
$("loginForm").onsubmit = event => {
  event.preventDefault();
  const values = new FormData(event.target);
  if (values.get("login") !== "admin" || values.get("password") !== "admin") {
    $("loginError").textContent = "Проверьте имя и пароль.";
    return;
  }
  sessionStorage.setItem(loginKey, "1");
  $("loginError").textContent = "";
  loginView(true);
};
$("logout").onclick = () => {
  sessionStorage.removeItem(loginKey);
  $("loginForm").reset();
  loginView(false);
  $("loginForm").elements.login.focus();
};
$("adminNav").onclick = event => {
  const button = event.target.closest("[data-tab]");
  if (!button) return;
  activeTab = button.dataset.tab;
  render();
};

const serviceName = id => data.services.find(row => row.id === id)?.name || "Услуга удалена";
const organizationName = id => data.organizations.find(row => row.id === id)?.name || "Организация удалена";
const requestStatuses = {pending: "На проверке", approved: "Одобрена", rejected: "Отклонена"};
const button = (action, label, id = "", kind = "secondary") =>
  `<button type="button" class="${kind}" data-action="${action}" data-id="${esc(id)}">${label}</button>`;
const textField = (label, name, value = "", config = "") =>
  `<label class="field">${label}<input name="${name}" value="${esc(value)}" ${config}></label>`;
const notesField = (label, name, value, config = "") =>
  `<label class="field">${label}<textarea name="${name}" rows="3" ${config}>${esc(value)}</textarea></label>`;
const selectField = (label, name, choices, value) =>
  `<label class="field">${label}<select name="${name}">${options(choices, value)}</select></label>`;
const ids = rows => rows.map(row => [row.id, row.name]);
function listing(title, action, label, items) {
  return `<div class="section-title"><h2>${title}</h2>${button(action, label, "", "primary")}</div>
    <div class="admin-list">${items.length ? items.join("") : empty("Пока нет записей.")}</div>`;
}
function adminRow(title, note, type, id) {
  return `<article class="admin-row"><div><h3>${esc(title)}</h3><p>${esc(note)}</p></div>
    <div class="admin-actions">${button(type, "Изменить", id)}${button("remove-" + type, "Удалить", id, "quiet danger")}</div></article>`;
}
function moderation() {
  const requests = [
    ...data.requests.slice().reverse(),
    ...data.offers.filter(offer => offer.status === "USER_REPORTED" || offer.status === "REJECTED").map(offer => ({
      id: offer.id, offerId: offer.id, type: "legacy", status: offer.status === "REJECTED" ? "rejected" : "pending", serviceId: offer.serviceId,
      organization: organizationName(offer.orgId), price: offer.price, description: offer.composition,
      source_url: offer.source_url, reviewed_at: offer.reviewed_at, review_note: offer.review_note
    }))
  ].sort((a, b) => Number(b.status === "pending") - Number(a.status === "pending"));
  const count = requests.filter(row => row.status === "pending").length;
  return `<div class="section-title"><h2>Заявки на проверку</h2><span>${count} в очереди</span></div>
  <div class="admin-list">${requests.length ? requests.map(request => {
    const target = data.offers.find(offer => offer.id === request.offerId);
    const org = request.organization || (target && organizationName(target.orgId)) || "Организация удалена";
    const isLegacy = request.type === "legacy";
    const pending = request.status === "pending";
    return `<article class="admin-row request-card"><div><small>${request.type === "correction" ? "Исправление" : "Новое предложение"} · ${requestStatuses[request.status]}</small>
      <h3>${esc(serviceName(request.serviceId))} · ${esc(org)}</h3>
      <p>${esc(request.author || "Автор не указан")} · ${formatDate(request.submitted_at)}</p>
      ${request.price != null && request.price !== "" ? `<p><b>${priceLabel(request)}</b> ${esc(request.unit || "")}</p>` : ""}
      ${target?.history?.length ? `<p>Предыдущих цен: ${target.history.length}</p>` : ""}
      ${request.address ? `<p>${esc(request.address)}</p>` : ""}
      ${request.description ? `<p>${esc(request.description)}</p>` : ""}
      ${request.extras ? `<p>Доплаты: ${esc(request.extras)}</p>` : ""}
      ${external(request.source_url, "Источник из заявки")}
      ${request.reviewed_at ? `<p>Решение от ${formatDate(request.reviewed_at)}${request.review_note ? ` · ${esc(request.review_note)}` : ""}</p>` : ""}
      </div>${pending ? `<div class="admin-actions">${button(isLegacy ? "offer" : "approve", "Рассмотреть", request.id)}
        ${button(isLegacy ? "reject-legacy" : "reject", "Отклонить", request.id, "quiet danger")}</div>` : ""}</article>`;
  }).join("") : empty("Новых заявок пока нет.")}</div>`;
}
function render() {
  data = readData();
  $("adminError").textContent = "";
  for (const item of $("adminNav").querySelectorAll("button")) item.setAttribute("aria-pressed", String(item.dataset.tab === activeTab));
  const views = {
    moderation,
    offers: () => listing("Цены и условия", "offer", "Добавить цену", data.offers.map(row =>
      adminRow(serviceName(row.serviceId) + " · " + organizationName(row.orgId),
        `${priceLabel(row)} · ${statuses[row.status] || row.status}`, "offer", row.id))),
    organizations: () => listing("Организации", "organization", "Добавить организацию", data.organizations.map(row =>
      adminRow(row.name, row.address || "Адрес не указан", "organization", row.id))),
    services: () => listing("Услуги", "service", "Добавить услугу", data.services.map(row =>
      adminRow(row.name, row.category + " · " + row.unit, "service", row.id))),
    categories: () => listing("Категории", "category", "Добавить категорию", data.categories.map(name =>
      adminRow(name, `Услуг: ${data.services.filter(row => row.category === name).length}`, "category", name)))
  };
  $("adminSection").innerHTML = views[activeTab]();
}
function edit(title, fields, onSubmit, submitText = "Сохранить") {
  $("editorTitle").textContent = title;
  $("editorFields").innerHTML = fields;
  $("editorError").textContent = "";
  $("submitEditor").textContent = submitText;
  $("editorForm").onsubmit = event => {
    event.preventDefault();
    const values = Object.fromEntries([...new FormData(event.target)].map(([key, value]) => [key, value.trim()]));
    try {
      const latest = readData();
      onSubmit(values, latest);
      saveData(latest);
    } catch (error) {
      $("editorError").textContent = error instanceof DOMException ? "Браузер не смог сохранить изменения." : error.message;
      return;
    }
    $("editor").close();
    render();
  };
  $("editor").showModal();
}
$("cancelEditor").onclick = () => $("editor").close();
function requireValue(value, message) {
  if (!value) throw new Error(message);
}
function upsert(rows, id, fields) {
  if (id) {
    const row = rows.find(item => item.id === id);
    requireValue(row, "Запись уже удалена. Закройте форму и обновите список.");
    Object.assign(row, fields);
  } else {
    rows.push({id: nextId(rows), ...fields});
  }
}
function serviceForm(id) {
  const service = data.services.find(item => item.id === id) || {};
  if (!data.categories.length) { $("adminError").textContent = "Сначала добавьте категорию."; return; }
  edit(id ? "Изменить услугу" : "Новая услуга",
    textField("Название", "name", service.name, "required maxlength=160") +
    selectField("Категория", "category", data.categories.map(name => [name, name]), service.category) +
    selectField("Единица расчёта", "unit", units.map(unit => [unit, unit]), service.unit) +
    notesField("Что входит в услугу", "description", service.description, "required maxlength=1000"),
    (values, latest) => {
      requireValue(values.name && values.description, "Укажите название и состав услуги.");
      requireValue(latest.categories.includes(values.category), "Выбранная категория уже удалена.");
      requireValue(!latest.services.some(row => row.id !== id && normalize(row.name) === normalize(values.name)), "Услуга с таким названием уже есть.");
      upsert(latest.services, id, values);
    });
}
function categoryForm(name) {
  edit(name ? "Изменить категорию" : "Новая категория", textField("Название", "name", name, "required maxlength=80"),
    (values, latest) => {
      requireValue(values.name, "Укажите название категории.");
      requireValue(!latest.categories.some(row => row !== name && normalize(row) === normalize(values.name)), "Такая категория уже существует.");
      if (name) {
        requireValue(latest.categories.includes(name), "Эта категория уже изменена.");
        latest.categories = latest.categories.map(row => row === name ? values.name : row);
        for (const service of latest.services) if (service.category === name) service.category = values.name;
      } else {
        latest.categories.push(values.name);
      }
    });
}
function organizationForm(id) {
  const org = data.organizations.find(row => row.id === id) || {};
  edit(id ? "Изменить организацию" : "Новая организация",
    textField("Название", "name", org.name, "required maxlength=160") +
    selectField("Округ Москвы", "district", districts.map(name => [name, name]), org.district) +
    textField("Район", "neighborhood", org.neighborhood, "maxlength=100") +
    textField("Адрес", "address", org.address, "maxlength=240") +
    textField("Телефон", "phone", org.phone, 'type="tel" maxlength=50') +
    textField("Сайт", "website", org.website, 'type="url" maxlength=800') +
    notesField("Описание", "description", org.description, "maxlength=800"),
    (values, latest) => {
      requireValue(values.name, "Укажите название организации.");
      requireValue(!values.website || safeUrl(values.website), "Укажите ссылку с http:// или https://.");
      requireValue(!latest.organizations.some(row => row.id !== id && normalize(row.name) === normalize(values.name) &&
        normalize(row.address) === normalize(values.address)), "Организация с таким названием и адресом уже есть.");
      upsert(latest.organizations, id, values);
    });
}
function offerFields(offer, orgField, statusField) {
  return orgField + `<div class="form-grid">${textField("Цена, ₽", "price", offer.price, 'type="number" min="0" step=".01" required')}
    ${textField("Цена до, ₽ (для диапазона)", "maxPrice", offer.maxPrice, 'type="number" min=".01" step=".01"')}
    ${selectField("Как указана цена", "priceType", [["", "Цена или диапазон"], ["from", "От указанной суммы"]], offer.priceType || "")}
    ${selectField("Единица расчёта", "unit", units.map(unit => [unit, unit]), offer.unit)}
    ${textField("Акция действует до (включительно)", "expiresAt", offer.expiresAt, 'type="date"')}
    ${textField("Дата проверки", "checked_at", offer.checked_at, `type="date" max="${today()}"`)}</div>` +
    notesField("Состав услуги", "composition", offer.composition, "maxlength=1500") +
    textField("Доплаты", "extras", offer.extras, "maxlength=400") +
    textField("Условия и срок", "conditions", offer.conditions, "maxlength=400") +
    textField("Источник", "source_url", offer.source_url, 'type="url" maxlength=800') +
    textField("Способ проверки", "verification", offer.verification, "maxlength=300") +
    statusField + `<label class="check"><input type="checkbox" name="comparable" ${offer.comparable ? "checked" : ""}>Состав работ совпадает с описанием услуги</label>`;
}
function offerValues(values, latest) {
  delete values.review_note;
  values.price = Number(values.price);
  values.maxPrice = values.maxPrice ? Number(values.maxPrice) : "";
  values.serviceId = Number(values.serviceId);
  values.orgId = Number(values.orgId);
  values.comparable = values.comparable === "on";
  const service = latest.services.find(row => row.id === values.serviceId);
  requireValue(service && latest.organizations.some(row => row.id === values.orgId), "Выберите существующие услугу и организацию.");
  requireValue(!values.maxPrice || values.maxPrice > values.price, "Верхняя граница должна быть больше начальной цены.");
  requireValue(values.priceType !== "from" || (!values.maxPrice && values.price > 0), "Для цены «от» укажите только начальную сумму.");
  requireValue(!values.source_url || safeUrl(values.source_url), "Укажите ссылку с http:// или https://.");
  if (["CONFIRMED", "VERIFIED"].includes(values.status)) {
    requireValue(values.checked_at && values.checked_at <= today(), "Укажите дату проверки, не позднее сегодняшней.");
    requireValue(values.source_url || values.verification, "Укажите источник или способ подтверждения цены.");
    requireValue(values.composition, "Укажите состав услуги.");
  }
  if (values.comparable) {
    requireValue(values.unit === service.unit && values.composition, "Для сравнения нужны одинаковая единица расчёта и описание работ.");
  }
  return values;
}
function saveOffer(latest, id, values) {
  const old = latest.offers.find(row => row.id === id);
  if (old) values.history = offerHistory(old, values);
  upsert(latest.offers, id, values);
}
function offerForm(id) {
  const offer = data.offers.find(row => row.id === id) || {status: "USER_REPORTED", unit: data.services[0]?.unit};
  if (!data.services.length || !data.organizations.length) {
    $("adminError").textContent = "Сначала добавьте услугу и организацию.";
    return;
  }
  edit(id ? "Изменить предложение" : "Новое предложение",
    offerFields(offer, selectField("Услуга", "serviceId", ids(data.services), offer.serviceId) +
      selectField("Организация", "orgId", ids(data.organizations), offer.orgId),
    selectField("Статус", "status", Object.entries(statuses), offer.status)),
    (values, latest) => saveOffer(latest, id, offerValues(values, latest)));
}
function resolveRequest(latest, id, status, note) {
  const request = latest.requests.find(row => row.id === id && row.status === "pending");
  requireValue(request, "По заявке уже принято решение.");
  Object.assign(request, {status, review_note: note, reviewed_at: new Date().toISOString()});
  return request;
}
function approve(id) {
  const request = data.requests.find(row => row.id === id && row.status === "pending");
  if (!request) return;
  const target = data.offers.find(row => row.id === request.offerId);
  const correction = request.type === "correction";
  const service = data.services.find(row => row.id === request.serviceId);
  if (!service || (correction && !target)) {
    $("adminError").textContent = "Связанная услуга или предложение удалены. Заявку можно отклонить.";
    return;
  }
  const offer = correction ? {...target, comparable: false} : {
    price: request.price, maxPrice: request.maxPrice, unit: request.unit || service.unit, composition: request.description,
    extras: request.extras, source_url: request.source_url, checked_at: today()
  };
  const existingOrg = !correction && data.organizations.find(row => normalize(row.name) === normalize(request.organization) &&
    normalize(row.address) === normalize(request.address));
  const orgFields = correction ? "" :
    selectField("Организация", "orgId", [["new", "Добавить новую"], ...ids(data.organizations)], existingOrg?.id || "new") +
    textField("Название новой организации", "organization", request.organization, "maxlength=160") +
    textField("Адрес новой организации", "address", request.address, "maxlength=240") +
    selectField("Округ новой организации", "district", districts.map(name => [name, name]), "Другой");
  edit("Проверить и опубликовать",
    `<p class="review-context">${esc(service.name)}${correction ? ` · ${esc(organizationName(target.orgId))}<br>${esc(request.description)}` : ""}</p>` +
    offerFields(offer, orgFields, selectField("Статус после публикации", "status",
      Object.entries(statuses).filter(([key]) => key === "VERIFIED" || key === "CONFIRMED"), "VERIFIED")) +
    textField("Комментарий модератора", "review_note", "", "maxlength=400"),
    (values, latest) => {
      const record = resolveRequest(latest, id, "approved", values.review_note);
      values.serviceId = record.serviceId;
      if (correction) {
        const previous = latest.offers.find(row => row.id === target.id);
        requireValue(previous && previous.serviceId === record.serviceId, "Предложение изменилось. Проверьте актуальную запись.");
        requireValue(JSON.stringify(previous) === JSON.stringify(target), "Предложение обновилось в другом окне. Откройте заявку заново.");
        values.orgId = previous.orgId;
      } else if (values.orgId === "new") {
        requireValue(values.organization, "Укажите название новой организации.");
        requireValue(!latest.organizations.some(row => normalize(row.name) === normalize(values.organization) &&
          normalize(row.address) === normalize(values.address)), "Организация с таким названием и адресом уже есть. Выберите её в списке.");
        values.orgId = nextId(latest.organizations);
        latest.organizations.push({id: values.orgId, name: values.organization, address: values.address, district: values.district});
      }
      delete values.organization;
      delete values.address;
      delete values.district;
      saveOffer(latest, correction ? target.id : 0, offerValues(values, latest));
    }, "Одобрить и опубликовать");
}
function reject(id, legacy = false) {
  edit("Отклонить заявку", notesField("Причина отклонения", "reason", "", "required maxlength=400"), (values, latest) => {
    requireValue(values.reason, "Укажите причину отклонения.");
    if (!legacy) { resolveRequest(latest, id, "rejected", values.reason); return; }
    const row = latest.offers.find(offer => offer.id === id && offer.status === "USER_REPORTED");
    requireValue(row, "По заявке уже принято решение.");
    Object.assign(row, {status: "REJECTED", review_note: values.reason, reviewed_at: new Date().toISOString()});
  }, "Отклонить");
}
function remove(type, id) {
  edit("Удалить запись?", "<p>Запись будет удалена из локального каталога.</p>", (_, latest) => {
    if (type === "category") {
      requireValue(!latest.services.some(row => row.category === id), "Сначала перенесите услуги из этой категории.");
      latest.categories = latest.categories.filter(name => name !== id);
      return;
    }
    const key = {offer: "offers", service: "services", organization: "organizations"}[type];
    const foreignKey = type === "service" ? "serviceId" : "orgId";
    if (type !== "offer") requireValue(!latest.offers.some(row => row[foreignKey] === id), "Сначала перенесите или удалите связанные предложения.");
    requireValue(!latest.requests.some(row => row.status === "pending" && (type === "offer" ? row.offerId === id :
      type === "service" && row.serviceId === id)), "Сначала обработайте связанные заявки.");
    latest[key] = latest[key].filter(row => row.id !== id);
  }, "Удалить");
}
$("adminSection").onclick = event => {
  const action = event.target.closest("[data-action]");
  if (!action) return;
  const {action: name, id} = action.dataset;
  if (name.startsWith("remove-")) {
    const type = name.slice(7);
    remove(type, type === "category" ? id : Number(id));
    return;
  }
  const forms = {service: serviceForm, organization: organizationForm, offer: offerForm, category: categoryForm,
    approve, reject, "reject-legacy": itemId => reject(itemId, true)};
  forms[name](name === "category" ? id : Number(id));
};
window.addEventListener("storage", event => {
  if (event.key === DBKEY && !$("adminView").hidden && !$("editor").open) render();
});
loginView(sessionStorage.getItem(loginKey) === "1");
