/** Adresses courtes et uniques des cours HTML publiés sous static/. */
export const coursePaths = {
  fractions: {
    complete: '/cours/maths/fractions/complet.html',
    stages: '/cours/maths/fractions/etapes.html'
  },
  algebra: {
    complete: '/cours/maths/algebre/cours-algebre-sequences-0-a-4.html'
  },
  measures: {
    reference: '/cours/maths/mesures/reference.html',
    premiersPas: '/cours/maths/mesures/premiers-pas-conversions.html',
    mesurovia: {
      'fondations-mesure': '/cours/maths/mesures/mesurovia/fondations.html',
      'royaume-conversions': '/cours/maths/mesures/mesurovia/conversions.html',
      'aires-perimetres': '/cours/maths/mesures/mesurovia/aires-perimetres.html',
      'volumes-capacites': '/cours/maths/mesures/mesurovia/volumes-capacites.html',
      'missions-maitrise': '/cours/maths/mesures/mesurovia/missions-maitrise.html'
    }
  },
  geometry: {
    workshop: '/cours/maths/geometrie/atelier-espace/index.html',
    notebook: '/cours/maths/geometrie/carnet.html',
    sketch: '/cours/maths/geometrie/croquis.html',
    aideMemoire: '/cours/maths/geometrie/atelier-espace/aide-memoire.html'
  },
  french: {
    grammarWorkshop: '/cours/francais/grammatelier/index.html',
    grammar: '/cours/francais/grammaire/atelier-des-phrases.html',
    grammarWorkbook: '/cours/francais/grammaire/cahier-des-phrases.html',
    grammarAnswers: '/cours/francais/grammaire/corrige-des-phrases.html'
  },
  mentalMath: {
    workshop: '/cours/maths/calcul-mental/atelier/index.html',
    memory: '/cours/maths/calcul-mental/atelier/aide-memoire.html',
    course: '/cours/maths/calcul-mental/mathracer.html',
    workbook: '/cours/maths/calcul-mental/cahier-mathracer.html',
    answers: '/cours/maths/calcul-mental/corrige-mathracer.html'
  }
} as const;
