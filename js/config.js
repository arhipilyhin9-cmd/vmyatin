/* Все контакты мастерской в одном месте.
   Каналы включаются и выключаются флагом enabled.
   confirmed: true только для того, что мастерская подтвердила (телефон, чат Авито, VK).
   После ответа Михаила: оставить нужные мессенджеры (enabled), выставить confirmed: true, demo: false. */
window.VN_CONFIG = {
  demo: true, // в демо у неподтверждённых каналов видна пометка «не подтверждён»

  name: "ВМЯТИН НЕТ",
  master: "Михаил",

  phone: "+79512836805",
  phoneDisplay: "+7 951 283-68-05",

  address: {
    full: "Ярославская обл., Ярославский МО, д. Кузнечиха, Луговая ул., 10Б",
    short: "д. Кузнечиха, Луговая ул., 10Б",
    note: "пригород Ярославля",
    lat: 57.679071,
    lon: 39.923947, // координаты из 2ГИС, по OpenStreetMap точка попадает в здание «Луговая ул., 10 лит. Б»
  },

  hours: {
    contact: "09:00–20:00", // на связи
    intake: "09:00–18:00", // приём ежедневно, по предварительному звонку
  },

  links: {
    vk: "https://vk.ru/id169882505",
    avito: "https://www.avito.ru/brands/c303d856b71a0051d63f00dbd6c6a083",
  },

  channels: [
    { id: "whatsapp", label: "WhatsApp", enabled: true, confirmed: false, prefill: true },
    { id: "telegram", label: "Telegram", enabled: true, confirmed: false, prefill: false },
    { id: "max", label: "MAX", enabled: true, confirmed: false, prefill: false },
    { id: "avito", label: "Написать на Авито", enabled: true, confirmed: true, prefill: false },
  ],

  // Акция показывается до конца декабря и сама скрывается с 1 января 2027 по Ярославлю (UTC+3)
  promoUntil: "2027-01-01T00:00:00+03:00",
};
