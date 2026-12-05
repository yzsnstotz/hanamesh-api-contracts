import schema from './schema.json' with {type:'json'};
export const LOCALIZED_SCHEMA=schema;
export const LOCALIZED_SCHEMA_VERSION='localized-v2';
export const LOCALES=Object.freeze(["zh", "en", "ja", "pt-BR", "es", "ko", "vi", "id", "ru"]);
export const LOCALIZED_FALLBACK_LOCALE='en';
