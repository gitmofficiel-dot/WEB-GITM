export function localizedText(record, field, locale = 'ar', fallback = '') {
  if (!record || typeof record !== 'object') return fallback;
  const requested = typeof locale === 'string' && locale.trim() ? locale.toLowerCase().split(/[-_]/)[0] : 'ar';
  const languages = [...new Set([requested, 'ar', 'en', 'fr'])];
  for (const language of languages) {
    for (const value of [record[`${field}${language[0].toUpperCase()}${language.slice(1)}`], record[`${field}_${language}`], record[field]?.[language]]) {
      if (typeof value === 'string' && value.trim()) return value;
    }
  }
  return typeof record[field] === 'string' && record[field].trim() ? record[field] : fallback;
}
