import LanguageDetector from "i18next-browser-languagedetector";
import translationES from "zod-i18n-map/locales/es/zod.json";
import translationEN from "zod-i18n-map/locales/en/zod.json";
import { initReactI18next } from "react-i18next";
import backend from "i18next-http-backend";
import { zodI18nMap } from "zod-i18n-map";
import i18n from "i18next";
import { z } from "zod";

i18n
  .use(backend)
  .use(initReactI18next)
  .use(LanguageDetector)
  .init({
    fallbackLng: "es",
    partialBundledLanguages: true,
    detection: {
      order: ["queryString", "cookie"],
      caches: ["cookie"],
    },
    interpolation: {
      escapeValue: true,
    },
    resources: {
      es: { zod: translationES },
      en: { zod: translationEN },
    },
  });

z.setErrorMap(zodI18nMap);

export default i18n;
