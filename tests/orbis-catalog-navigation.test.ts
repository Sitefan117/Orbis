import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Script } from 'node:vm';
import { courseGrades, courses } from '../src/lib/orbis/catalog/courses';
import { courseDomainFromParam, courseSubjectNames, courseSubjects } from '../src/lib/orbis/catalog/course-subjects';
import { worlds } from '../src/lib/orbis/catalog/games';
import { sortCatalog } from '../src/lib/orbis/catalog/order';
import { catalogHref, catalogReturnHref, matchesCatalogLocation, rememberCatalogLocation, savedCatalogLocation } from '../src/lib/orbis/navigation';

const origin = 'https://example.test';
const values = new Map<string, string>();
const storage = {
  getItem: (key: string) => values.get(key) ?? null,
  setItem: (key: string, value: string) => { values.set(key, value); }
};
Object.defineProperty(globalThis, 'window', {
  configurable: true,
  value: { location: { origin, search: '?eleve=L%C3%A9a' }, sessionStorage: storage }
});

for (const base of ['', '/ma-classeV3']) {
  values.clear();
  assert.equal(catalogHref(base, 'jeux', 'Léa & Sami'), `${base}/?vue=jeux&eleve=L%C3%A9a+%26+Sami`);
  assert.equal(catalogReturnHref(base), `${base}/?vue=jeux&eleve=L%C3%A9a`);
  const catalog = new URL(`${base}/?vue=jeux&matiere=FRAN%C3%87AIS&statut=available`, origin);
  rememberCatalogLocation(catalog, 640);
  assert.equal(savedCatalogLocation(base, 'jeux')?.scrollY, 640);
  assert.equal(new URL(catalogReturnHref(base), origin).searchParams.get('matiere'), 'FRANÇAIS');
  assert(matchesCatalogLocation(new URL(catalogReturnHref(base), origin), savedCatalogLocation(base, 'jeux')!.href));
  assert(!matchesCatalogLocation(new URL(`${base}/?vue=jeux&matiere=MATHS`, origin), savedCatalogLocation(base, 'jeux')!.href));
  rememberCatalogLocation(new URL(`${base}/?vue=cours&matiere=Math%C3%A9matiques&domaine=Fractions&statut=available&niveau=8&tri=mise-a-jour`, origin), 320);
  assert.equal(savedCatalogLocation(base, 'cours')?.scrollY, 320);
  const courseReturn = new URL(catalogReturnHref(base, 'cours'), origin).searchParams;
  assert.equal(courseReturn.get('statut'), 'available');
  assert.equal(courseReturn.get('niveau'), '8');
  assert.equal(courseReturn.get('tri'), 'mise-a-jour');
  assert.equal(savedCatalogLocation(base, 'jeux')?.scrollY, 640);
  for (const href of ['https://untrusted.test/?vue=jeux', `${base}/race?vue=jeux`, `${base}/?vue=cours`]) {
    values.set('orbis-catalog-jeux', JSON.stringify({ href, scrollY: 500 }));
    assert.equal(savedCatalogLocation(base, 'jeux'), null);
  }
  values.set('orbis-catalog-jeux', 'broken JSON');
  assert.equal(savedCatalogLocation(base, 'jeux'), null);
}
Object.defineProperty(globalThis, 'window', { configurable: true, value: {
  location: { origin, search: '' }, sessionStorage: { getItem() { throw new Error('blocked'); }, setItem() { throw new Error('blocked'); } }
} });
assert.equal(catalogReturnHref('/ma-classeV3'), '/ma-classeV3/?vue=jeux');
assert.doesNotThrow(() => rememberCatalogLocation(new URL('/?vue=jeux', origin), 10));
Reflect.deleteProperty(globalThis, 'window');
assert.equal(catalogReturnHref('/ma-classeV3'), '/ma-classeV3/?vue=jeux');

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const returnScript = resolve(root, 'static/orbis/catalog-return.js');
assert.doesNotThrow(() => new Script(readFileSync(returnScript, 'utf8'), { filename: returnScript }));
assert.deepEqual(courseSubjectNames, ['Mathématiques', 'Français', 'Allemand', 'Anglais', 'Sciences', 'Éducation numérique']);
assert.equal(courseDomainFromParam('Mathématiques', 'Espace'), 'Géométrie');
assert.equal(courseDomainFromParam('Mathématiques', 'Algèbre'), 'Algèbre et fonctions');
assert.equal(courseDomainFromParam('Mathématiques', 'Mesures'), 'Grandeurs et mesures');
assert.equal(courseDomainFromParam('Mathématiques', 'Mesurovia'), 'Grandeurs et mesures');
assert.equal(courseDomainFromParam('Français', 'Fractions'), null);
assert(courseGrades.includes(7) && courseGrades.includes(8) && courseGrades.includes(9));
const samples = [
  { title: 'Écriture', releaseDate: '2026-11-01', updatedDate: '2026-11-30' },
  { title: 'Calcul', releaseDate: '2026-11-14', updatedDate: '2026-11-22' },
  { title: 'Algèbre' }
];
assert.deepEqual(sortCatalog(samples, 'catalogue'), samples);
assert.deepEqual(sortCatalog(samples, 'titre').map(({ title }) => title), ['Algèbre', 'Calcul', 'Écriture']);
assert.deepEqual(sortCatalog(samples, 'sortie').map(({ title }) => title), ['Calcul', 'Écriture', 'Algèbre']);
assert.deepEqual(sortCatalog(samples, 'mise-a-jour').map(({ title }) => title), ['Écriture', 'Calcul', 'Algèbre']);
for (const { releaseDate, updatedDate } of [...courses, ...worlds]) {
  if (releaseDate) assert.match(releaseDate, /^\d{4}-\d{2}-\d{2}$/);
  if (updatedDate) assert.match(updatedDate, /^\d{4}-\d{2}-\d{2}$/);
  if (releaseDate && updatedDate) assert(updatedDate >= releaseDate);
}
for (const course of courses) {
  assert(courseSubjects[course.subject].some((domain) => domain === course.domain), `Unknown domain for ${course.id}`);
  assert(existsSync(resolve(root, 'static', course.href.slice(1))), `Missing course for ${course.id}`);
  if (course.image) assert(existsSync(resolve(root, 'static/images/courses', course.image)), `Missing cover for ${course.id}`);
}

function checkDocuments(directory: string): number {
  let count = 0;
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const path = resolve(directory, entry.name);
    if (entry.isDirectory()) { count += checkDocuments(path); continue; }
    if (!entry.name.endsWith('.html')) continue;
    const html = readFileSync(path, 'utf8');
    if (/http-equiv=["']refresh/i.test(html)) continue;
    const href = html.match(/<a[^>]*href="([^"]+)"[^>]*data-orbis-catalog-return/);
    assert(href, `Missing explicit return in ${path}`);
    assert.equal(new URL(href[1], `${origin}/ma-classeV3/${path.slice(resolve(root, 'static').length + 1)}`).pathname, '/ma-classeV3/');
    const script = html.match(/<script src="([^"]*catalog-return\.js)(?:\?[^"]+)?"/);
    assert(script, `Missing course return helper in ${path}`);
    assert.equal(resolve(dirname(path), script[1]), returnScript);
    count++;
  }
  return count;
}
const coursesChecked = checkDocuments(resolve(root, 'static/cours'));
assert(coursesChecked >= 31, `Expected at least 31 course returns, found ${coursesChecked}`);

const algebraAssets = resolve(root, 'static/cours/maths/algebre/assets');
const pngSignature = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
for (const illustration of ['balance-egalite', 'inconnue', 'operations-inverses']) {
  const filename = `nox-${illustration}-manga.png`;
  const data = readFileSync(resolve(algebraAssets, filename));
  assert(data.subarray(0, pngSignature.length).equals(pngSignature), `Invalid PNG: ${filename}`);
}
console.log(`Orbis catalogue navigation: URLs, filters, scroll snapshots, base path, storage fallback and ${coursesChecked} course returns verified.`);
