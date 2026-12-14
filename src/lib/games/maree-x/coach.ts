export type CoachPose='explain'|'praise'|'think'|'clap';
const praise=['Bien joué !','Tu as trouvé !','Bravo, cap tenu !','Belle manœuvre !','Oui, c’est juste !','Bravo pour ce raisonnement !'];
export function praiseFor(previous:string,random=Math.random()):string {
 const options=praise.filter(p=>p!==previous);return options[Math.min(options.length-1,Math.max(0,Math.floor(random*options.length)))];
}
const tips=[
 'Compare les valeurs, de gauche à droite.',
 'Sépare ce qui est caché, ce qui est à côté et le total.',
 'Compare deux lignes : qu’est-ce qui change avec un lot de plus ?',
 'Multiplie d’abord. Ajoute ensuite.',
 'Il faut faire le même geste des deux côtés.',
 'Cherche l’opération inverse.',
 'Occupe-toi d’abord de l’ajout fixe.',
 'Le facteur concerne tout le groupe.',
 'Repère ce qui se répète et ce qui s’ajoute une fois.',
 'Le sac n’est payé qu’une seule fois.',
 'Le nombre devant x multiplie x.',
 'Les x vont avec les x. Les unités avec les unités.',
 'Tu peux retirer les mêmes x des deux côtés.',
 'Fais attention aux signes.',
 'Toutes les parts ont la même taille.',
 'Relis les données et choisis une opération utile.'
];
export function errorTip(stage:number):string{return tips[stage]||tips[15];}
