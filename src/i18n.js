import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources: {
      ar: { translation: { "title": "تضامن غزة", "subtitle": "منصة تنسيق ميدانية...", "addReport": "تسجيل بلاغ" } },
      en: { translation: { "title": "Gaza Solidarity", "subtitle": "Field coordination platform...", "addReport": "Add Report" } }
    },
    fallbackLng: 'ar',
    interpolation: { escapeValue: false }
  });

export default i18n;