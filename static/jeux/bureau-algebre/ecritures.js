/* Correction des écritures du premier degré utilisées dans les nouveaux dossiers. */
window.bureauEcritures = (() => {
  'use strict';

  function normalize(value) {
    return value.trim().toLowerCase().replace(/\s+/g, '')
      .replace(/−/g, '-').replace(/[·×]/g, '*').replace(/[÷:]/g, '/')
      .replace(/\((\d+|x)\)/g, '$1').replace(/(\d)x/g, '$1*x');
  }

  function terms(member) {
    const normalized = normalize(member);
    if (!/^[+-]?(?:x|\d+)(?:[*/](?:x|\d+))*(?:[+-](?:x|\d+)(?:[*/](?:x|\d+))*)*$/.test(normalized)) return null;
    return normalized.match(/[+-]?[^+-]+/g).map(term => {
      const sign = term.startsWith('-') ? -1 : 1;
      const factors = term.replace(/^[+-]/, '').split(/([*/])/);
      let coefficient = sign;
      let degree = 0;
      for (let index = 0; index < factors.length; index += 2) {
        const divisor = factors[index - 1] === '/';
        const factor = factors[index];
        if (factor === 'x') {
          if (divisor || ++degree > 1) return null;
        } else {
          const number = Number(factor);
          if (!Number.isSafeInteger(number) || (divisor && number === 0)) return null;
          coefficient = divisor ? coefficient / number : coefficient * number;
        }
      }
      return { coefficient, degree, token: sign + ':' +
        (factors.includes('/') ? factors.join('') : factors.filter(part => part !== '*').sort().join('*')) };
    });
  }

  function equality(value, mode) {
    if (typeof value !== 'string' || value.length > 96) return null;
    const sides = value.split('=');
    if (sides.length !== 2) return null;
    const members = sides.map(terms);
    if (members.some(member => !member || member.some(term => !term))) return null;
    return members.map(member => mode === 'verification'
      ? member.map(term => term.token).sort().join(';')
      : [0, 1].map(degree => member.reduce((sum, term) => sum + (term.degree === degree ? term.coefficient : 0), 0)));
  }

  function matches(value, expected, mode) {
    if (mode === 'expression') { value += '=0'; expected += '=0'; }
    const actual = equality(value, mode);
    const target = equality(expected, mode);
    if (!actual || !target) return false;
    const same = (a, b) => mode === 'verification'
      ? a === b : a.every((value, i) => Number.isFinite(value) && Math.abs(value - b[i]) < 1e-9);
    return (same(actual[0], target[0]) && same(actual[1], target[1])) ||
      (same(actual[0], target[1]) && same(actual[1], target[0]));
  }

  function writtenResponse(value) {
    const raw = typeof value === 'string' ? value.trim() : '';
    return /^[0-9xX+−*·×÷:/=()\s-]{1,96}$/.test(raw) ? raw : 'Écriture non reconnue';
  }

  return Object.freeze({ matches, writtenResponse, isEquality: value => Boolean(equality(value, 'equation')) });
})();
