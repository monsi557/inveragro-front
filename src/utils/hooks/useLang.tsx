import { useTranslation } from "react-i18next";

export default function useLang() {
  const { i18n, t } = useTranslation(["translation"]);

  function changeLang() {
    i18n.changeLanguage(i18n.language === "es" ? "en" : "es");
  }

  return { t, i18n, changeLang };
}
