<script lang="ts">
  import { onMount } from 'svelte';
  import { csvCell } from './csv';

  type Mark = '' | 'yellow' | 'green' | 'red';
  type Skill = { code: string; label: string; branch: string };
  type Student = { id: string; name: string };
  type Cell = { mark: Mark; note: string };

  const archivedCodes = new Set('PC05 DC04 DC05 DC08 DC09 DC10 CD01 CD02 FR03 FR04 PO01 NE01 NE02 PA01 CV01 CV02 CV03 CV04 CV05 EQ01 EQ02 EQ03 GE01 GE02 GE05 GE06 GE07'.split(' '));
  const skills: Skill[] = [
    ['PC01','Ajouter dans les petits nombres','Maths'],['PC02','Enlever dans les petits nombres','Maths'],['PC03','Doubles jusqu’à 20','Maths'],['PC04','Moitiés jusqu’à 20','Maths'],['PC05','Compléments à 10 et à 20','Maths'],['PC06','Additionner en passant par 10','Maths'],['PC07','Soustraire en passant par 10','Maths'],['PC08','Ajouter ou retirer zéro','Maths'],['PC09','Multiplier par 0 ou par 1','Maths'],
    ['DC01','Ajouter des dizaines','Maths'],['DC02','Soustraire des dizaines','Maths'],['DC03','Compléments à 100','Maths'],['DC04','Additionner mentalement jusqu’à 100','Maths'],['DC05','Soustraire mentalement jusqu’à 100','Maths'],['DC06','Doubler des nombres plus grands','Maths'],['DC07','Moitiés de nombres plus grands','Maths'],['DC08','Additionner des centaines et dizaines','Maths'],['DC09','Soustraire des centaines et dizaines','Maths'],['DC10','Estimer et contrôler','Maths'],
    ['LM01','Construire les livrets','Maths'],['LM02','Utiliser les livrets connus','Maths'],['LM03','Multiplier par 5','Maths'],['LM04','Multiplier par 9','Maths'],['LM05','Multiplier par 25','Maths'],['LM06','Multiplier mentalement par un petit nombre','Maths'],['LM07','Multiplier un entier par 10, 100 ou 1 000','Maths'],
    ...['Livret de 2 — multiplier','Livret de 3 — multiplier','Livret de 4 — multiplier','Livret de 5 — multiplier','Livret de 6 — multiplier','Livret de 7 — multiplier','Livret de 8 — multiplier','Livret de 9 — multiplier'].map((label, i) => [`TM0${i+1}`, label, 'Maths'] as [string,string,string]),
    ['DM01','Partager et retrouver une division','Maths'],['DM02','Diviser avec un reste','Maths'],['DM03','Diviser par 4','Maths'],['DM04','Diviser par 5','Maths'],['DM05','Diviser mentalement en décomposant','Maths'],['DM06','Diviser un entier par 10, 100 ou 1 000','Maths'],
    ...['Diviser par 2 — lien avec le livret','Diviser par 3 — lien avec le livret','Diviser par 4 — lien avec le livret','Diviser par 5 — lien avec le livret','Diviser par 6 — lien avec le livret','Diviser par 7 — lien avec le livret','Diviser par 8 — lien avec le livret','Diviser par 9 — lien avec le livret'].map((label, i) => [`DR0${i+1}`, label, 'Maths'] as [string,string,string]),
    ['CD01','Additionner des dixièmes','Maths'],['CD02','Soustraire des dixièmes','Maths'],['CD03','Multiplier un décimal par 10, 100 ou 1 000','Maths'],['CD04','Diviser par 10, 100 ou 1 000','Maths'],
    ['DC11','Additionner avec une retenue vers les dizaines','Maths'],
    ['DC12','Soustraire avec un emprunt aux dizaines','Maths'],
    ['DC13','Additionner avec une retenue vers les centaines','Maths'],
    ['DC14','Soustraire avec un emprunt aux centaines','Maths'],
    ['CD05','Additionner des dixièmes avec retenue','Maths'],
    ['CD06','Soustraire des dixièmes avec emprunt','Maths'],
    ['CD07','Additionner des centièmes avec retenue','Maths'],
    ['CD08','Soustraire des centièmes avec emprunt','Maths'],
    ['CD09','Additionner des décimaux sans retenue','Maths'],
    ['CD10','Soustraire des décimaux sans emprunt','Maths'],
    ['FR01','Additionner des fractions avec le même dénominateur','Maths'],
    ['FR02','Soustraire des fractions avec le même dénominateur','Maths'],
    ['FR03','Additionner des fractions avec des dénominateurs différents','Maths'],
    ['FR04','Soustraire des fractions avec des dénominateurs différents','Maths'],
    ['FR05','Multiplier des fractions','Maths'],
    ['FR06','Diviser des fractions','Maths'],
    ['PO01','Calculer un pourcentage d’une quantité','Maths'],
    ['PO02','Calculer un prix après une réduction','Maths'],
    ['NE01','Additionner des nombres négatifs et positifs','Maths'],
    ['NE02','Soustraire des nombres négatifs et positifs','Maths'],
    ['NE03','Multiplier des nombres négatifs et positifs','Maths'],
    ['NE04','Diviser des nombres négatifs et positifs','Maths'],
    ['DC15','Additionner avec des retenues successives','Maths'],
    ['DC16','Soustraire avec des emprunts successifs','Maths'],
    ['PA01','Calculer une expression avec parenthèses','Maths'],
    ['CV01','Convertir des longueurs','Maths'],
    ['CV02','Convertir des contenances','Maths'],
    ['CV03','Convertir des masses','Maths'],
    ['CV04','Convertir des durées','Maths'],
    ['CV05','Convertir des aires','Maths'],
    ['CV06','Conversions mélangées : longueurs, masses et contenances','Maths'],
    ['EQ01','Résoudre une équation en une étape','Maths'],
    ['EQ02','Résoudre une équation en deux étapes','Maths'],
    ['EQ03','Résoudre une équation avec x des deux côtés','Maths'],
    ['GE01','Calculer un périmètre ou retrouver un côté','Maths'],
    ['GE02','Calculer une aire ou retrouver un côté','Maths'],
    ['GE03','Calculer le périmètre d’un triangle','Maths'],
    ['GE04','Calculer l’aire d’un triangle','Maths'],
    ['GE05','Calculer le périmètre d’une figure composée','Maths'],
    ['GE06','Calculer l’aire d’une figure composée','Maths'],
    ['GE07','Calculer une ligne brisée ou retrouver un segment','Maths'],
    ['GE08','Calculer l’aire d’un parallélogramme','Maths'],
    ['GE09','Calculer l’aire d’un losange','Maths'],
    ['PC10','Compléter jusqu’à 10','Maths'],['PC11','Compléter jusqu’à 20','Maths'],
    ['DC17','Additionner jusqu’à 100 sans retenue','Maths'],['DC18','Soustraire jusqu’à 100 sans emprunt','Maths'],
    ['DC19','Additionner des centaines et dizaines sans retenue','Maths'],['DC20','Soustraire des centaines et dizaines sans emprunt','Maths'],
    ['DC21','Estimer un résultat','Maths'],['DC22','Contrôler un résultat exact','Maths'],
    ['FR07','Additionner des fractions avec dénominateurs multiples','Maths'],['FR08','Additionner des fractions avec un dénominateur commun à trouver','Maths'],
    ['FR09','Soustraire des fractions avec dénominateurs multiples','Maths'],['FR10','Soustraire des fractions avec un dénominateur commun à trouver','Maths'],
    ['PO03','Calculer 10 %, 25 % ou 50 %','Maths'],['PO04','Calculer un pourcentage composé','Maths'],
    ['NE05','Additionner deux nombres de signes différents','Maths'],['NE06','Additionner deux nombres négatifs','Maths'],
    ['NE07','Soustraire un nombre positif','Maths'],['NE08','Soustraire un nombre négatif','Maths'],
    ['PA02','Calculer a × (b + c)','Maths'],['PA03','Calculer a × (b − c)','Maths'],
    ['CV07','Convertir des longueurs avec les unités usuelles','Maths'],['CV08','Convertir des longueurs avec toutes les unités','Maths'],
    ['CV09','Convertir des contenances avec les unités usuelles','Maths'],['CV10','Convertir des contenances avec toutes les unités','Maths'],
    ['CV11','Convertir des masses avec les unités usuelles','Maths'],['CV12','Convertir des masses avec toutes les unités','Maths'],
    ['CV13','Convertir heures, minutes et secondes','Maths'],['CV14','Convertir une durée en heures et minutes','Maths'],
    ['CV15','Convertir des aires entre unités voisines','Maths'],['CV16','Convertir des aires entre unités éloignées','Maths'],
    ['EQ08','Comparer deux valeurs et choisir le bon signe','Maths'],
    ['EQ09','Dire ce que représente x','Maths'],
    ['EQ10','Lire le coefficient dans 3x','Maths'],
    ['EQ11','Construire une expression avec x','Maths'],
    ['EQ12','Trouver la règle d’un tableau','Maths'],
    ['EQ13','Remplacer x et calculer','Maths'],
    ['EQ14','Vérifier une solution proposée','Maths'],
    ['EQ15','Choisir l’opération et le nombre','Maths'],
    ['EQ16','Traduire une situation en équation','Maths'],
    ['EQ17','Distribuer un nombre devant une parenthèse','Maths'],
    ['EQ18','Regrouper les termes semblables','Maths'],
    ['EQ19','Résoudre avec une solution négative','Maths'],
    ['EQ20','Résoudre avec une fraction simple','Maths'],
    ['EQ04','Résoudre x + a = b ou x − a = b','Maths'],['EQ05','Résoudre ax = b ou x : a = b','Maths'],
    ['EQ06','Résoudre ax + b = c ou ax − b = c','Maths'],['EQ07','Résoudre (x + b) : a = c ou (x − b) : a = c','Maths'],
    ['EQ08','Compléter une égalité avec un nombre manquant','Maths'],['EQ09','Résoudre une équation avec une soustraction','Maths'],
    ['EQ10','Résoudre une équation avec une division','Maths'],['EQ11','Résoudre une équation avec des opérations variées','Maths'],
    ['EQ12','Traduire une situation en équation','Maths'],
    ['GE10','Calculer le périmètre d’un rectangle ou carré','Maths'],['GE11','Retrouver un côté à partir du périmètre','Maths'],
    ['GE12','Calculer l’aire d’un rectangle ou carré','Maths'],['GE13','Retrouver un côté à partir de l’aire','Maths'],
    ['GE14','Calculer la longueur d’une ligne brisée','Maths'],['GE15','Retrouver un segment d’une ligne brisée','Maths'],
    ['GE16','Calculer le périmètre d’une figure en L','Maths'],['GE17','Calculer le périmètre d’une figure composée','Maths'],
    ['GE18','Calculer l’aire d’une figure en L','Maths'],['GE19','Calculer l’aire d’une figure composée','Maths']
  ].map(([code, label, branch]) => ({ code, label, branch: archivedCodes.has(code) ? 'Historique' : branch }));
  const defaultStudents: Student[] = ['KB','DM','TD','DR','ND','TJ'].map(name => ({ id: name, name }));
  let students = $state<Student[]>(defaultStudents);
  let selectedBranch = $state('Toutes');
  let cells = $state<Record<string, Cell>>({});
  let newStudent = $state('');
  let message = $state('');
  const visibleSkills = $derived(skills.filter(skill => selectedBranch === 'Toutes' ? skill.branch !== 'Historique' : skill.branch === selectedBranch));

  onMount(() => {
    try { const saved = JSON.parse(localStorage.getItem('orbis-competency-tracker') ?? '{}'); students = saved.students?.length ? saved.students : defaultStudents; cells = saved.cells ?? {}; } catch { /* empty state */ }
  });
  function persist() { localStorage.setItem('orbis-competency-tracker', JSON.stringify({ students, cells })); }
  function key(student: Student, skill: Skill) { return `${student.id}:${skill.code}`; }
  function markLabel(mark: Mark) { return mark === 'yellow' ? '(✓)' : mark === 'green' ? '✓' : mark === 'red' ? '×' : '·'; }
  function cycle(student: Student, skill: Skill) { const k = key(student, skill); const next: Mark = ({'':'yellow', yellow:'green', green:'red', red:''} as Record<Mark, Mark>)[cells[k]?.mark ?? '']; cells[k] = { mark: next, note: cells[k]?.note ?? '' }; cells = { ...cells }; persist(); }
  function noteChanged(student: Student, skill: Skill, note: string) { const k = key(student, skill); cells[k] = { mark: cells[k]?.mark ?? '', note }; cells = { ...cells }; persist(); }
  function addStudent() { const name = newStudent.trim(); if (!name || students.some(s => s.name.toLowerCase() === name.toLowerCase())) return; students = [...students, { id: crypto.randomUUID(), name }]; newStudent = ''; persist(); }
  function removeStudent(student: Student) { if (!confirm(`Supprimer ${student.name} du suivi ?`)) return; students = students.filter(s => s.id !== student.id); persist(); }

  function markName(mark: Mark) { return mark === 'yellow' ? 'À revoir' : mark === 'green' ? 'Réussi' : mark === 'red' ? 'Non réussi' : 'Vide'; }
  function exportRows() {
    return students.flatMap((student) => visibleSkills.map((skill) => {
      const cell = cells[key(student, skill)] ?? { mark: '', note: '' };
      return [student.name, skill.code, skill.label, markName(cell.mark), cell.note];
    }));
  }
  function exportCsv() {
    const rows = [['Élève', 'Code', 'Compétence', 'État', 'Commentaire'], ...exportRows()];
    const csv = '\uFEFF' + rows.map((row) => row.map(csvCell).join(';')).join('\r\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = `suivi-competences-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 0);
  }
  async function exportPdf() {
    const { jsPDF } = await import('jspdf');
    const pdf = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();
    const margin = 10;
    const columns = [
      { label: 'Élève', width: 28 }, { label: 'Code', width: 18 }, { label: 'Compétence', width: 72 },
      { label: 'État', width: 28 }, { label: 'Commentaire', width: pageWidth - 2 * margin - 146 }
    ];
    const drawHeader = () => {
      pdf.setFont('helvetica', 'bold'); pdf.setFontSize(15); pdf.setTextColor(35, 48, 68);
      pdf.text('Orbis — Réussites par compétence', margin, 12);
      pdf.setFont('helvetica', 'normal'); pdf.setFontSize(8); pdf.setTextColor(90, 105, 125);
      pdf.text(`Branche : ${selectedBranch} · Généré le ${new Date().toLocaleString('fr-CH')}`, margin, 18);
      pdf.setFillColor(245, 248, 252); pdf.rect(margin, 23, pageWidth - 2 * margin, 8, 'F');
      pdf.setFont('helvetica', 'bold'); pdf.setFontSize(7.5); pdf.setTextColor(45, 58, 140);
      let x = margin + 1.5; for (const column of columns) { pdf.text(column.label, x, 28.3); x += column.width; }
    };
    drawHeader();
    let y = 31;
    pdf.setFont('helvetica', 'normal'); pdf.setFontSize(7.2); pdf.setTextColor(35, 48, 68);
    for (const row of exportRows()) {
      const wrapped = row.map((value, index) => pdf.splitTextToSize(value || '—', columns[index].width - 3));
      const rowHeight = Math.max(7, ...wrapped.map((lines) => lines.length * 3.2 + 3));
      if (y + rowHeight > pageHeight - 10) { pdf.addPage(); drawHeader(); y = 31; }
      let x = margin + 1.5;
      wrapped.forEach((lines, index) => { pdf.text(lines, x, y + 4.2); x += columns[index].width; });
      pdf.setDrawColor(220, 227, 235); pdf.line(margin, y + rowHeight, pageWidth - margin, y + rowHeight); y += rowHeight;
    }
    pdf.save(`suivi-competences-${new Date().toISOString().slice(0, 10)}.pdf`);
  }
</script>

<section class="tracker" id="competences">
  <div class="tracker-head"><div><p class="eyebrow">Suivi manuel</p><h2>Réussites par compétence</h2><p>Clique une case pour faire défiler : vide → à revoir → réussi → non réussi. Le commentaire est propre à chaque exercice.</p></div><div class="tools"><label>Branche<select bind:value={selectedBranch}><option>Toutes</option>{#each [...new Set(skills.map(s => s.branch))] as branch}<option>{branch}</option>{/each}</select></label><label>Ajouter un élève<div class="add"><input bind:value={newStudent} placeholder="Initiales" onkeydown={(e) => e.key === 'Enter' && addStudent()} /><button onclick={addStudent}>+</button></div></label><div class="export-actions"><button class="export-csv" onclick={exportCsv}>📊 Export CSV</button><button class="export-pdf" onclick={() => void exportPdf()}>📄 Export PDF</button></div></div></div>
  {#if message}<p class="message">{message}</p>{/if}
  <div class="legend"><span class="yellow">(✓) À revoir</span><span class="green">✓ Réussi</span><span class="red">× Non réussi</span><span>· Vide</span></div>
  <div class="table-wrap"><table><thead><tr><th class="student-col">Élève</th>{#each visibleSkills as skill}<th title={skill.label}><strong>{skill.code}</strong><small>{skill.label}</small></th>{/each}</tr></thead><tbody>{#each students as student}<tr><th class="student-col"><span>{student.name}</span><button class="remove" title="Supprimer l’élève" onclick={() => removeStudent(student)}>×</button></th>{#each visibleSkills as skill}{@const cell = cells[key(student, skill)] ?? { mark: '', note: '' }}<td><button class:yellow={cell.mark === 'yellow'} class:green={cell.mark === 'green'} class:red={cell.mark === 'red'} class="mark" onclick={() => cycle(student, skill)} aria-label={`${student.name} ${skill.code}`}>{markLabel(cell.mark)}</button><textarea value={cell.note} placeholder="note…" rows="1" oninput={(e) => noteChanged(student, skill, e.currentTarget.value)}></textarea></td>{/each}</tr>{/each}</tbody></table></div>
</section>

<style>
  .tracker{background:#fff;border:1px solid #dbe3ec;border-radius:16px;padding:1.1rem;margin:1.25rem 0;color:#233044}.tracker-head{display:flex;justify-content:space-between;gap:1rem;align-items:flex-start}.eyebrow{margin:0;color:#667eea;font-size:.75rem;font-weight:800;text-transform:uppercase}.tracker h2{margin:.15rem 0;color:#233044}.tracker-head p:not(.eyebrow){margin:.35rem 0;color:#64748b}.tools{display:flex;gap:.7rem;align-items:end;flex-wrap:wrap}.tools label{font-size:.75rem;font-weight:700;color:#64748b}.tools select,.tools input{display:block;margin-top:.25rem;border:1px solid #cbd5e1;border-radius:8px;padding:.55rem;background:#fff}.add{display:flex}.add input{border-radius:8px 0 0 8px;width:100px}.add button{border:0;border-radius:0 8px 8px 0;background:#5267d9;color:#fff;font-size:1.1rem}.export-actions{display:flex;gap:.4rem;align-items:end}.export-actions button{border:0;border-radius:8px;padding:.6rem .7rem;color:#fff;font-weight:800;cursor:pointer;white-space:nowrap}.export-csv{background:#168c62}.export-pdf{background:#7651c7}.legend{display:flex;gap:1rem;flex-wrap:wrap;margin:.8rem 0;font-size:.8rem;color:#64748b}.yellow{color:#b57800}.green{color:#168c62}.red{color:#db3b55}.table-wrap{overflow:auto;max-height:70vh;border:1px solid #e2e8f0;border-radius:10px}table{border-collapse:separate;border-spacing:0;min-width:max-content;width:100%}th,td{border-bottom:1px solid #e2e8f0;border-right:1px solid #edf2f7;padding:.45rem;text-align:center;vertical-align:top}thead th{position:sticky;top:0;background:#f5f8fc;z-index:2;min-width:100px;color:#2d3a8c}thead th small{display:block;color:#475569;font-weight:500;font-size:.66rem;line-height:1.15;margin-top:.25rem;max-width:110px}.student-col{position:sticky;left:0;z-index:3;background:#fff;min-width:92px;text-align:left}thead .student-col{background:#f5f8fc;z-index:4}.student-col span{font-weight:800}.remove{float:right;border:0;background:transparent;color:#cbd5e1;cursor:pointer;font-size:1rem}.remove:hover{color:#db3b55}.mark{display:block;margin:auto;width:36px;height:36px;border-radius:10px;border:2px solid #dbe3ec;background:#f8fafc;color:#94a3b8;font-size:1.05rem;font-weight:800;cursor:pointer}.mark.yellow{background:#fff5cf;border-color:#f3ae00;color:#a86c00}.mark.green{background:#d6f8e9;border-color:#19c58b;color:#168c62}.mark.red{background:#ffe1e7;border-color:#ff5570;color:#db3b55}textarea{display:block;margin:.35rem auto 0;width:92px;min-height:26px;resize:vertical;border:1px solid #dbe3ec;border-radius:6px;padding:.3rem;font:inherit;font-size:.68rem;color:#334155}textarea:focus{min-height:70px;width:140px;position:relative;z-index:5}.message{color:#168c62}@media(max-width:800px){.tracker-head{flex-direction:column}.tools{width:100%}.export-actions{width:100%}.export-actions button{flex:1}}
</style>
