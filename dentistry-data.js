const dentistryCategory = "Стоматология";
const dentistryNeighborhood = "Орехово-Борисово Южное";
const dentistryCheckedAt = "2026-12-16";

const dentistryServices = [
  {id: 21001, name: "Консультация стоматолога", unit: "за приём", description: "Осмотр и первичная консультация. Снимки, фотопротокол и план лечения зависят от предложения."},
  {id: 21002, name: "Комплексная чистка зубов", unit: "за процедуру", description: "Профессиональная гигиена с ультразвуком и Air Flow. Полировка и фторирование указаны в составе отдельных предложений."},
  {id: 21003, name: "Ультразвуковая чистка всех зубов", unit: "за процедуру", description: "Удаление отложений ультразвуком. Смотрите объём обработки в прайсе клиники."},
  {id: 21004, name: "Панорамный снимок зубов (ОПТГ)", unit: "за снимок", description: "Ортопантомограмма обеих челюстей."},
  {id: 21005, name: "Лечение кариеса с пломбой", unit: "за зуб", description: "Лечение кариеса одного зуба с пломбой. Стоимость зависит от глубины кариеса, материала и включённых этапов."},
  {id: 21006, name: "Удаление обычного зуба", unit: "за зуб", description: "Удаление одного постоянного зуба. Состав услуги зависит от сложности, анестезии, швов и снимка."},
  {id: 21007, name: "Удаление зуба мудрости", unit: "за зуб", description: "Удаление одного зуба мудрости. Для прорезавшихся и ретинированных зубов в прайсе могут быть разные позиции."},
  {id: 21008, name: "Металлокерамическая коронка", unit: "за коронку", description: "Позиция прайса за одну коронку. Подготовка зуба и фиксация учитываются по условиям клиники."}
].map(service => ({...service, category: dentistryCategory}));

const dentistryOrganizations = [
  {id: 21101, name: "Дентоклиник", address: "Москва, Каширское шоссе, 108, корп. 1", website: "https://dentoclinic.ru/stomatologiya-na-domodedovskoj", phone: "+7 (495) 391-70-01"},
  {id: 21102, name: "СпаркоДент", address: "Москва, Каширское шоссе, 122", website: "https://www.sparcodent.ru/", phone: "+7 (926) 068-11-48"},
  {id: 21103, name: "Стардент", address: "Москва, Ореховый бульвар, 20/2", website: "https://stardent.pro/", phone: "+7 (499) 136-87-77"},
  {id: 21104, name: "А-Медик", address: "Москва, ул. Генерала Белова, 51, корп. 1", website: "https://a-medik.su/contacts/", phone: "+7 (499) 350-44-47"},
  {id: 21105, name: "Medical Star", address: "Москва, ул. Елецкая, 16, корп. 1", website: "https://medical-star.ru/kontakty/", phone: "+7 (495) 397-35-81"}
].map(org => ({...org, district: "Южный", neighborhood: dentistryNeighborhood}));

const dentistrySources = {
  dento: "https://dentoclinic.ru/ceny",
  sparcoConsult: "https://www.sparcodent.ru/lechenie-zubov/konsultatsiya-stomatologa-s-foto",
  sparcoClean: "https://www.sparcodent.ru/lechenie-zubov/professionalnaya-gigiena",
  sparcoRemove: "https://www.sparcodent.ru/lechenie-zubov/udalenie-zuba",
  star: "https://stardent.pro/ceny",
  amed: "https://a-medik.su/services/chistka-zubov-metodom-air-flow/",
  medical: "https://medical-star.ru/ceny/",
  medicalClean: "https://medical-star.ru/akcii/gigiena-polosti-rta/"
};

const dentistryOffers = [
  {id: 21201, orgId: 21101, serviceId: 21001, price: 0, source: "dento", composition: "Консультация по прайсу.", extras: "Снимки и обезболивание в прайсе стоят отдельно."},
  {id: 21202, orgId: 21101, serviceId: 21002, price: 6000, source: "dento", composition: "Снятие зубного камня и Air Flow на обеих челюстях."},
  {id: 21203, orgId: 21101, serviceId: 21004, price: 1000, source: "dento", composition: "Ортопантомограмма.", comparable: true},
  {id: 21204, orgId: 21101, serviceId: 21005, price: 7000, priceType: "from", source: "dento", composition: "Лечение кариеса, световая пломба из нанокомпозита и обезболивание."},
  {id: 21205, orgId: 21101, serviceId: 21006, price: 5000, priceType: "from", source: "dento", composition: "Удаление зуба, обезболивание и лекарственный препарат.", conditions: "В прайсе общая стартовая цена за удаление, без разбивки по сложности."},
  {id: 21206, orgId: 21101, serviceId: 21008, price: 16000, source: "dento", composition: "Металлокерамическая коронка.", conditions: "Подготовка и фиксация в этой строке прайса не уточнены."},
  {id: 21207, orgId: 21102, serviceId: 21001, price: 0, source: "sparcoConsult", composition: "Первичная консультация с планом лечения.", extras: "Панорамный снимок указан как отдельная платная услуга."},
  {id: 21208, orgId: 21102, serviceId: 21002, price: 5500, source: "sparcoClean", composition: "Ультразвуковое удаление налёта и обработка Air Flow.", conditions: "Количество зубов и фторирование для этой позиции не уточнены."},
  {id: 21209, orgId: 21102, serviceId: 21004, price: 1200, source: "sparcoConsult", composition: "Ортопантомография зубочелюстной системы.", comparable: true},
  {id: 21210, orgId: 21102, serviceId: 21006, price: 1800, source: "sparcoRemove", composition: "Базовая позиция «Удаление зуба».", conditions: "Уточните, входят ли анестезия и снимок. Сложное удаление указано отдельно."},
  {id: 21211, orgId: 21102, serviceId: 21007, price: 8000, source: "sparcoRemove", composition: "Удаление зуба мудрости.", conditions: "Для этой позиции состав и сложность в строке цены не уточнены."},
  {id: 21212, orgId: 21103, serviceId: 21001, price: 500, source: "star", composition: "Первичный осмотр и консультация стоматолога.", extras: "Расширенная консультация в прайсе стоит 1 000 ₽."},
  {id: 21213, orgId: 21103, serviceId: 21002, price: 10000, source: "star", composition: "Ультразвук, Air Flow и фторлак на всех зубах."},
  {id: 21214, orgId: 21103, serviceId: 21003, price: 5000, source: "star", composition: "Ультразвуковая гигиена всех зубов.", extras: "Air Flow указан отдельной услугой."},
  {id: 21215, orgId: 21103, serviceId: 21006, price: 5000, maxPrice: 7000, source: "star", composition: "Простое удаление одного зуба.", extras: "Анестезия стоит в отдельном разделе прайса; включение в итог уточняйте."},
  {id: 21216, orgId: 21104, serviceId: 21002, price: 6500, source: "amed", composition: "Ультразвуковое снятие камня, Air Flow и полировка пастой с фтором."},
  {id: 21217, orgId: 21104, serviceId: 21005, price: 3200, source: "amed", composition: "Лечение среднего кариеса материалом Filtek.", conditions: "В этой строке не указано, входит ли обезболивание. При глубоком кариесе прайс указывает 3 600 ₽."},
  {id: 21218, orgId: 21104, serviceId: 21006, price: 3900, source: "amed", composition: "Позиция «Удаление зуба»; зуб мудрости выделен отдельной строкой.", conditions: "Включение анестезии и снимка в эту цену не уточнено."},
  {id: 21219, orgId: 21104, serviceId: 21007, price: 5200, source: "amed", composition: "Удаление восьмого зуба.", conditions: "Сложность и включение анестезии в строке цены не уточнены."},
  {id: 21220, orgId: 21104, serviceId: 21008, price: 11000, source: "amed", composition: "Металлокерамическая коронка Shofu.", conditions: "Вариант Noritake — 14 850 ₽. Этапы подготовки и фиксации уточняйте."},
  {id: 21221, orgId: 21105, serviceId: 21001, price: 0, expiresAt: "2026-12-31", source: "medical", composition: "Консультация стоматолога по акции.", conditions: "По прайсу акция до 31.12.2026. Консультация указанного в прайсе врача Беляевой Е. Д. стоит 3 000 ₽."},
  {id: 21222, orgId: 21105, serviceId: 21002, price: 6000, expiresAt: "2026-12-31", source: "medicalClean", composition: "Ультразвук, Air Flow, полировка и фторирование.", conditions: "Акция до 31.12.2026 по общему прайсу. Обычная цена — 7 800 ₽."},
  {id: 21223, orgId: 21105, serviceId: 21006, price: 5300, source: "medical", composition: "Удаление однокорневого зуба с анестезией, швом и контрольным снимком.", conditions: "Для многокорневого зуба аналогичная позиция — 6 300 ₽."},
  {id: 21224, orgId: 21105, serviceId: 21007, price: 8000, source: "medical", composition: "Удаление прорезавшегося зуба мудрости с анестезией, швом и контрольным снимком.", conditions: "Для ретинированного или дистопированного зуба в прайсе отдельная цена — 13 000 ₽."}
].map(({source, ...offer}) => ({
  ...offer,
  unit: dentistryServices.find(service => service.id === offer.serviceId).unit,
  source_url: dentistrySources[source],
  checked_at: dentistryCheckedAt,
  status: "VERIFIED",
  verification: "Сверено с опубликованным прайсом клиники",
  comparable: offer.comparable === true
}));

function addDentistryCatalog(data) {
  if (data.dentistryCatalogVersion === 1) return data;
  for (const [key, imported] of Object.entries({
    services: dentistryServices, organizations: dentistryOrganizations, offers: dentistryOffers
  })) {
    const ids = new Set(data[key].map(item => item.id));
    data[key] = [...data[key], ...imported.filter(item => !ids.has(item.id)).map(item => ({...item}))];
  }
  if (!data.categories.includes(dentistryCategory)) data.categories = [...data.categories, dentistryCategory];
  data.dentistryCatalogVersion = 1;
  return data;
}
