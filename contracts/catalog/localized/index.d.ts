export declare const LOCALES: readonly ['zh','en','ja','pt-BR','es','ko','vi','id','ru'];
export type Locale = typeof LOCALES[number];
/** At least one real translation; absent keys mean missing, never null placeholders. */
export type LocalizedText = {
  readonly byLocale: Readonly<Partial<Record<Locale,string>>> & {
    [K in Locale]: Readonly<Record<K,string>>
  }[Locale];
};
export declare const LOCALIZED_SCHEMA: object;
export declare const LOCALIZED_SCHEMA_VERSION: 'localized-v2';
export declare const LOCALIZED_FALLBACK_LOCALE: 'en';
