import { useEffect } from 'react';

import { Result } from 'better-result';
import { IntlProvider } from 'use-intl';

import { useSettings } from '@/modules/settings/renderer/use-settings';
import {
   defaultLocaleSetting,
   getBrowserLocale,
   LOCALE_STORAGE_KEY,
   parseLocale,
   parseLocaleSetting,
   resolveLocaleSetting
} from '@/renderer/i18n/config';
import { messagesByLocale } from '@/renderer/i18n/messages';
import { readStorageValue, writeStorageValue } from '@/renderer/storage';

const systemTimeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;

export function useLocale() {
   const settings = useSettings();
   const setting = settings.snapshot?.app.locale;
   // Until settings load, reuse the locale resolved last session so the first paint doesn't flash another language.
   const locale = setting ? resolveLocaleSetting(setting) : parseLocale(Result.unwrapOr(readStorageValue(LOCALE_STORAGE_KEY), getBrowserLocale()));
   const current = setting ?? defaultLocaleSetting;

   return {
      locale,
      setting: current,
      setLocale: (next: string) => {
         const parsed = parseLocaleSetting(next);
         if (parsed !== current) void settings.updateApp({ locale: parsed });
      }
   };
}

export function LocaleProvider({ children }: { children: React.ReactNode }) {
   const { locale } = useLocale();

   useEffect(() => {
      document.documentElement.lang = locale;
      writeStorageValue(LOCALE_STORAGE_KEY, locale);
   }, [locale]);

   return (
      <IntlProvider locale={locale} messages={messagesByLocale[locale]} timeZone={systemTimeZone}>
         {children}
      </IntlProvider>
   );
}
