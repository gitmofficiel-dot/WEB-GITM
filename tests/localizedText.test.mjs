import test from 'node:test';
import assert from 'node:assert/strict';
import { localizedText } from '../src/utils/localizedText.js';

test('localized text supports camel, underscore and object fields', () => {
  assert.equal(localizedText({ titleAr: 'عربي', titleEn: 'English' }, 'title', 'en'), 'English');
  assert.equal(localizedText({ title_ar: 'عربي' }, 'title', 'ar'), 'عربي');
  assert.equal(localizedText({ title: { fr: 'Français', en: 'English' } }, 'title', 'fr'), 'Français');
});
test('fallbacks are strings, never arbitrary objects', () => {
  assert.equal(localizedText({ title: 'Legacy' }, 'title', 'ar'), 'Legacy');
  assert.equal(localizedText({ titleEn: 'English' }, 'title', 'ar'), 'English');
  assert.equal(localizedText({ title: { bad: true } }, 'title', 'ar', 'بدون عنوان'), 'بدون عنوان');
  assert.equal(localizedText(null, 'title', 'ar', 'Untitled'), 'Untitled');
  assert.equal(localizedText({ titleAr: '  ', title: 17 }, 'title', 'ar', 'Untitled'), 'Untitled');
});
