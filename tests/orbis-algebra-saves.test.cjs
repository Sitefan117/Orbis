const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const { runInNewContext } = require('node:vm');

const root = join(__dirname, '..', 'static');
const source = readFileSync(join(root, 'orbis', 'catalog-return.js'), 'utf8');
const courseDirectory = '/cours/maths/algebre/';
const originalFile = 'cours-algebre-sequences-0-a-4.html';
const complementaryFile = 'exercices-complementaires.html';
const originalKey = `orbis:course-progress:course-${originalFile}`;
const revisedKey = 'orbis:course-progress:course-cours-algebre-sequences-0-a-4-revise.html';
const storage = new Map([[originalKey, JSON.stringify({
  version: 1,
  values: [{ index: 0, value: '5' }, { index: 1, value: '6' }]
})]]);

function openCourse(filename, originalFields, addedFields) {
  const html = readFileSync(join(root, courseDirectory, filename), 'utf8');
  const [, courseId] = html.match(/catalog-return\.js" data-orbis-course-id="([^"]+)"/);
  const url = new URL(`https://orbis.test/Orbis${courseDirectory}${filename}`);
  const listeners = new Map();
  const selectors = new Map([
    ['input, textarea:not([data-orbis-added-response]), select', originalFields],
    ['textarea[data-orbis-added-response]', addedFields]
  ]);
  runInNewContext(source, {
    document: {
      currentScript: { src: 'https://orbis.test/Orbis/orbis/catalog-return.js', dataset: { orbisCourseId: courseId } },
      readyState: 'complete',
      createElement: () => ({ dataset: {} }),
      head: { append() {} },
      querySelectorAll: (selector) => selectors.get(selector) || [],
      addEventListener() {}
    },
    location: url,
    URL,
    URLSearchParams,
    Event,
    sessionStorage: { getItem: () => null },
    localStorage: {
      getItem: (key) => storage.get(key) ?? null,
      setItem: (key, value) => storage.set(key, value)
    },
    window: {
      scrollY: 0,
      scrollTo() {},
      addEventListener: (name, handler) => listeners.set(name, handler)
    }
  });
  return listeners.get('pagehide');
}

const field = () => ({ value: '', dispatchEvent() {} });
const revised = field();
const saveRevised = openCourse(originalFile, [revised], []);
assert.equal(revised.value, '');
revised.value = 'une démarche différente';
saveRevised();

const first = field();
const second = field();
const added = field();
const saveComplementary = openCourse(complementaryFile, [first, second], [added]);
assert.deepEqual([first.value, second.value, added.value], ['5', '6', '']);
added.value = 'une nouvelle réponse complémentaire';
saveComplementary();
assert.deepEqual(JSON.parse(storage.get(originalKey)).values.map(({ value }) => value), [
  '5', '6', 'une nouvelle réponse complémentaire'
]);
assert.equal(JSON.parse(storage.get(revisedKey)).values[0].value, 'une démarche différente');
const reopened = field();
openCourse(complementaryFile, [field(), field()], [reopened]);
assert.equal(reopened.value, 'une nouvelle réponse complémentaire');
console.log('Orbis algèbre : reprise des réponses historiques et sauvegarde indépendante du cours révisé.');
