<script lang="ts">
	import { base } from '$app/paths';
	import { onMount } from 'svelte';
	// Tableau local historique : importe des sauvegardes Fraction Tower et produit un CSV.
	import { languageState } from '$lib/games/fractionstower2/persistence/LanguageManager';
	import { SaveManager, type SaveData } from '$lib/games/fractionstower2/persistence/SaveManager';
	import LocalTrackingPanel from '$lib/orbis/teacher/LocalTrackingPanel.svelte';
	import ManualCompetencyTrackers from '$lib/orbis/teacher/ManualCompetencyTrackers.svelte';
	import RemoteTeacherDashboard from '$lib/orbis/teacher/RemoteTeacherDashboard.svelte';
	import { currentSession, refreshRemoteSession, sessionRole, signInWithShortId, signOut, startSessionRefresh } from '$lib/orbis/auth/client';
	import { createStudent, createTeacherClass, deleteStudent, deleteTeacherClass, exportStudentData, listTeacherClasses, listTeacherStudents, listTeacherStudentDocuments, renameTeacherClass, resetStudentPassword, type OrbisClass, type OrbisStudent, type RemoteStudentDocument } from '$lib/orbis/teacher/remote';
	import { archiveTeacherTask, createTeacherTask, listTeacherTasks, type StudentTask } from '$lib/orbis/tasks/remote';

	let { mode = 'dashboard' }: { mode?: 'dashboard' | 'admin' } = $props();
	let isAuthenticated = $state(false);
	let loginId = $state('');
	let password = $state('');
	let loginMessage = $state('');
	let isLoggingIn = $state(false);
	let showPassword = $state(false);
	let rememberTeacher = $state(true);
	let students = $state<SaveData[]>([]);
	let classes = $state<OrbisClass[]>([]);
	let newClassName = $state('');
	let classMessage = $state('');
	let isCreatingClass = $state(false);
	let editingClassId = $state('');
	let editingClassName = $state('');
	let classActionBusy = $state(false);
	let pendingDeleteClassId = $state('');
	let studentLoginId = $state('');
	let studentDisplayName = $state('');
	let studentPassword = $state('');
	let studentClassId = $state('');
	let studentMessage = $state('');
	let isCreatingStudent = $state(false);
	let remoteStudents = $state<OrbisStudent[]>([]);
	let remoteDocuments = $state<RemoteStudentDocument[]>([]);
	let resetStudentId = $state('');
	let resetPassword = $state('');
	let resetMessage = $state('');
	let dataActionMessage = $state('');
	let pendingDeleteStudentId = $state('');
	let studentActionBusy = $state(false);
	let demoPassword = $state('');
	let demoMessage = $state('');
	let demoBusy = $state(false);
	let teacherTasks = $state<StudentTask[]>([]);
	let taskClassId = $state('');
	let taskTitle = $state('');
	let taskBody = $state('');
	let taskGameId = $state('');
	let taskDueAt = $state('');
	let taskMessage = $state('');
	let taskBusy = $state(false);
	let taskStudentIds = $state<string[]>([]);
	const demoProfiles = [
		['renard01', 'Renard Rapide'], ['dauphin09', 'Dauphin Serein'], ['chat10', 'Chat Curieux'], ['singe11', 'Singe Farceur'],
		['lynx02', 'Lynx Malin'], ['hibou04', 'Hibou Futé'], ['tigre05', 'Tigre Tranquille'], ['zebre06', 'Zèbre Rigolo'],
		['castor07', 'Castor Costaud'], ['manchot08', 'Manchot Dansant']
	] as const;

	onMount(() => {
		startSessionRefresh();
		void (async () => {
			await refreshRemoteSession();
			const session = currentSession();
			if (!session) return;
				if (await sessionRole(session) !== 'teacher') {
					await signOut();
					loginMessage = 'Cette session n’est pas un compte enseignant.';
					return;
				}
			isAuthenticated = true;
			try { classes = await listTeacherClasses(); remoteStudents = await listTeacherStudents(classes); try { remoteDocuments = await listTeacherStudentDocuments(); } catch { remoteDocuments = []; } try { teacherTasks = await listTeacherTasks(); } catch { teacherTasks = []; } }
			catch { classMessage = 'Session restaurée, mais les classes ne sont pas encore accessibles.'; }
		})();
	});

	// Les actions importent des fichiers de sauvegarde, les regroupent et préparent l’export.
	async function login() {
		isLoggingIn = true;
		loginMessage = '';
		const result = await signInWithShortId(loginId, password, { persistent: rememberTeacher });
		isLoggingIn = false;
		if (result.ok && result.role === 'teacher') {
			isAuthenticated = true;
			password = '';
			try { classes = await listTeacherClasses(); remoteStudents = await listTeacherStudents(classes); try { remoteDocuments = await listTeacherStudentDocuments(); } catch { remoteDocuments = []; } try { teacherTasks = await listTeacherTasks(); } catch { teacherTasks = []; } } catch { classMessage = 'Connexion réussie, mais les classes ne sont pas encore accessibles.'; }
			return;
		}
		loginMessage = result.ok ? 'Ce compte n’est pas un compte enseignant.' : result.message;
	}

	async function logout() {
		await signOut();
		isAuthenticated = false;
	}

	async function addClass() {
		const name = newClassName.trim();
		if (name.length < 1) { classMessage = 'Donne un nom à la classe.'; return; }
		isCreatingClass = true;
		classMessage = '';
		try {
			const created = await createTeacherClass(name);
			classes = [...classes, created];
			newClassName = '';
			classMessage = 'Classe créée.';
		} catch {
			classMessage = 'La classe n’a pas pu être créée.';
		} finally { isCreatingClass = false; }
	}

	function startClassRename(classroom: OrbisClass) {
		editingClassId = classroom.id;
		editingClassName = classroom.name;
		pendingDeleteClassId = '';
		classMessage = '';
	}

	async function saveClassRename() {
		const name = editingClassName.trim();
		if (!editingClassId || !name) { classMessage = 'Le nom de classe est obligatoire.'; return; }
		classActionBusy = true;
		try {
			await renameTeacherClass(editingClassId, name);
			classes = classes.map((item) => item.id === editingClassId ? { ...item, name } : item);
			editingClassId = ''; editingClassName = ''; classMessage = 'Classe renommée.';
		} catch (error) { classMessage = `Renommage impossible : ${error instanceof Error ? error.message : 'erreur inconnue'}`; }
		finally { classActionBusy = false; }
	}

	async function removeClass(classroom: OrbisClass) {
		if (pendingDeleteClassId !== classroom.id) {
			pendingDeleteClassId = classroom.id;
			classMessage = `Second clic pour supprimer « ${classroom.name} ». Les inscriptions seront retirées, mais les comptes élèves resteront conservés.`;
			return;
		}
		classActionBusy = true;
		try {
			await deleteTeacherClass(classroom.id);
			classes = classes.filter((item) => item.id !== classroom.id);
			remoteStudents = await listTeacherStudents(classes);
			pendingDeleteClassId = ''; classMessage = 'Classe supprimée. Les comptes élèves restent disponibles.';
		} catch (error) { classMessage = `Suppression impossible : ${error instanceof Error ? error.message : 'erreur inconnue'}`; }
		finally { classActionBusy = false; }
	}

	async function addStudent() {
		if (!studentClassId) { studentMessage = 'Choisis une classe.'; return; }
		if (!/^[a-zA-Z0-9_-]{3,40}$/.test(studentLoginId.trim())) { studentMessage = 'L’identifiant doit contenir 3 à 40 caractères simples.'; return; }
		if (studentDisplayName.trim().length < 1 || studentPassword.length < 10) { studentMessage = 'Pseudonyme obligatoire et mot de passe de 10 caractères minimum.'; return; }
		isCreatingStudent = true;
		studentMessage = '';
		try {
			await createStudent({ loginId: studentLoginId.trim(), displayName: studentDisplayName.trim(), password: studentPassword, classId: studentClassId });
			remoteStudents = await listTeacherStudents(classes);
			studentLoginId = ''; studentDisplayName = ''; studentPassword = '';
			studentMessage = 'Élève créé et inscrit dans la classe.';
		} catch (error) {
			const detail = error instanceof Error ? error.message : 'erreur inconnue';
			studentMessage = `Création impossible : ${detail}`;
		}
		finally { isCreatingStudent = false; }
	}

	async function createDemoStudents() {
		if (demoPassword.length < 10) { demoMessage = 'Choisis un mot de passe de 10 caractères minimum pour les comptes de test.'; return; }
		demoBusy = true; demoMessage = '';
		try {
			let demoClass = classes.find((item) => item.name === 'TEST — profils de réussite');
			if (!demoClass) { demoClass = await createTeacherClass('TEST — profils de réussite'); classes = [...classes, demoClass]; }
			const existing = await listTeacherStudents(classes);
			let created = 0;
			for (const [loginId, displayName] of demoProfiles) {
				if (existing.some((student) => student.login_id.toLowerCase() === loginId)) continue;
				await createStudent({ loginId, displayName, password: demoPassword, classId: demoClass.id });
				created += 1;
			}
			remoteStudents = await listTeacherStudents(classes);
			demoMessage = `${created} compte(s) de simulation créé(s). Étape suivante : exécuter le script SQL de simulation sans PCP dans Supabase.`;
		} catch (error) { demoMessage = `Simulation impossible : ${error instanceof Error ? error.message : 'erreur inconnue'}`; }
		finally { demoBusy = false; }
	}

	async function sendTask() {
		if (!taskClassId || taskTitle.trim().length < 1 || taskBody.trim().length < 1) { taskMessage = 'Choisis une classe et renseigne un titre et une consigne.'; return; }
		taskBusy = true; taskMessage = '';
		try {
			const recipientCount = taskStudentIds.length;
			await createTeacherTask({ classId: taskClassId, studentIds: taskStudentIds, title: taskTitle, body: taskBody, targetGameId: taskGameId, dueAt: taskDueAt ? new Date(`${taskDueAt}T23:59:00`).toISOString() : undefined });
			teacherTasks = await listTeacherTasks(); taskTitle = ''; taskBody = ''; taskGameId = ''; taskDueAt = ''; taskStudentIds = []; taskMessage = recipientCount ? `Consigne envoyée à ${recipientCount} élève(s).` : 'Consigne envoyée à toute la classe.';
		} catch (error) { taskMessage = `Envoi impossible : ${error instanceof Error ? error.message : 'erreur inconnue'}`; }
		finally { taskBusy = false; }
	}

	async function archiveTask(task: StudentTask) {
		try { await archiveTeacherTask(task.id); teacherTasks = teacherTasks.map((item) => item.id === task.id ? { ...item, active: false } : item); taskMessage = 'Consigne archivée.'; }
		catch (error) { taskMessage = `Archivage impossible : ${error instanceof Error ? error.message : 'erreur inconnue'}`; }
	}

	async function applyPasswordReset() {
		if (!resetStudentId || resetPassword.length < 10) { resetMessage = 'Choisis un élève et un mot de passe de 10 caractères minimum.'; return; }
		try { await resetStudentPassword(resetStudentId, resetPassword); resetPassword = ''; resetMessage = 'Mot de passe réinitialisé.'; }
		catch (error) { resetMessage = `Réinitialisation impossible : ${error instanceof Error ? error.message : 'erreur inconnue'}`; }
	}

	async function downloadStudentExport(student: OrbisStudent) {
		studentActionBusy = true;
		dataActionMessage = '';
		try {
			const data = await exportStudentData(student.user_id);
			const link = document.createElement('a');
			link.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }));
			link.download = `orbis-${student.login_id}-export-${new Date().toISOString().slice(0, 10)}.json`;
			link.click();
			URL.revokeObjectURL(link.href);
			dataActionMessage = `Données de ${student.display_name} exportées.`;
		} catch (error) {
			dataActionMessage = `Export impossible : ${error instanceof Error ? error.message : 'erreur inconnue'}`;
		} finally { studentActionBusy = false; }
	}

	async function requestStudentDeletion(student: OrbisStudent) {
		if (pendingDeleteStudentId !== student.user_id) {
			pendingDeleteStudentId = student.user_id;
			dataActionMessage = `Attention : un second clic supprimera définitivement le compte et toutes les données de ${student.display_name}. Exporte-les d’abord si nécessaire.`;
			return;
		}
		studentActionBusy = true;
		try {
			await deleteStudent(student.user_id);
			remoteStudents = await listTeacherStudents(classes);
			remoteDocuments = await listTeacherStudentDocuments();
			pendingDeleteStudentId = '';
			dataActionMessage = `Compte de ${student.display_name} supprimé.`;
		} catch (error) {
			dataActionMessage = `Suppression impossible : ${error instanceof Error ? error.message : 'erreur inconnue'}`;
		} finally { studentActionBusy = false; }
	}

	async function handleFileUpload(e: Event) {
		const target = e.target as HTMLInputElement;
		if (!target.files) return;

		const files = Array.from(target.files);
		for (const file of files) {
			const data = await SaveManager.importSave(file);
			if (data) {
				if (!students.find(s => s.studentId === data.studentId && data.timestamp === s.timestamp)) {
					students.push(data);
				}
			}
		}
	}

	function clearStudents() {
		students = [];
	}

	/**
	 * EXPORT EXCEL (CSV)
	 * Convertit la liste des élèves en format CSV compatible Excel.
	 */
	function exportToExcel() {
		if (students.length === 0) {
			alert(languageState.current === 'fr-FR' ? "Aucune donnée à exporter." : "Нет данных для экспорта.");
			return;
		}

		const headers = [
			languageState.current === 'fr-FR' ? 'Eleve' : 'Ученик',
			languageState.current === 'fr-FR' ? 'Etage' : 'Этаж',
			languageState.current === 'fr-FR' ? 'Bosses Vaincus' : 'Побежденные боссы',
			languageState.current === 'fr-FR' ? 'Acces Ascenseur' : 'Доступ к лифту',
			languageState.current === 'fr-FR' ? 'Statut' : 'Статус'
		];

		const rows = students.map(s => {
			const status = s.defeatedBosses.length === 8 
				? (languageState.current === 'fr-FR' ? 'Terminé' : 'Завершено')
				: (s.defeatedBosses.length === 0 
					? (languageState.current === 'fr-FR' ? 'Débutant' : 'Новичок') 
					: (languageState.current === 'fr-FR' ? 'En cours' : 'В процессе'));

			return [
				`"${s.studentId}"`, 
				`"${s.player.currentFloorId}"`, 
				s.defeatedBosses.length, 
				s.hasElevatorAccess ? 'Oui' : 'Non', 
				`"${status}"`
			].join(',');
		});

		const csvContent = [headers.join(','), ...rows].join('\n');
		const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
		const url = URL.createObjectURL(blob);
		
		const link = document.createElement('a');
		link.setAttribute('href', url);
		link.setAttribute('download', `rapport_fractions_${new Date().toISOString().slice(0,10)}.csv`);
		link.click();
		
		URL.revokeObjectURL(url);
	}
</script>

<!-- Affiche la connexion puis les sauvegardes importées et leurs commandes d’export. -->
{#if !isAuthenticated}
	<div class="login-container">
		<div class="login-card">
			<div class="login-brand"><img src={`${base}/mascotte-nox/illustrations/nox-guide-complice.png`} alt="Nox, guide Orbis" /><span>ORBIS · ENSEIGNANT</span></div>
			<h1>Bienvenue dans ton espace de suivi</h1>
			<p class="login-intro">Retrouve les classes, les progrès et les sauvegardes synchronisées.</p>
			<div class="secure-note"><span aria-hidden="true">●</span> Connexion sécurisée par Supabase</div>
			<label>Identifiant<input type="text" bind:value={loginId} placeholder="Identifiant court" autocomplete="username" /></label>
			<form onsubmit={(event) => { event.preventDefault(); void login(); }}>
				<label>Mot de passe<input type={showPassword ? 'text' : 'password'} bind:value={password} placeholder="Ton mot de passe" autocomplete="current-password" /></label>
				<label class="remember-row"><input type="checkbox" bind:checked={showPassword} /> Afficher le mot de passe</label>
				<label class="remember-row"><input type="checkbox" bind:checked={rememberTeacher} /> Rester connecté sur cet appareil</label>
				{#if loginMessage}<p class="login-error" role="alert">{loginMessage}</p>{/if}
				<button type="submit" disabled={isLoggingIn}>{isLoggingIn ? 'Connexion…' : 'Ouvrir le tableau de bord →'}</button>
			</form>
			<p class="stay-connected">La connexion restera active sur cet appareil jusqu’à ta déconnexion.</p>
			<a class="back-link" href={`${base}/`}>← Retour au portail Orbis</a>
			<a class="back-link" href={`${base}/confidentialite`}>Protection des données</a>
		</div>
	</div>
{:else}
		{#if mode === 'dashboard'}
			<div class="teacher-shell">
				<aside class="teacher-sidebar" aria-label="Navigation enseignant">
					<a class="sidebar-brand" href={`${base}/teacher`}><span class="brand-orb">✦</span><span><strong>ORBIS</strong><small>Teacher cockpit</small></span></a>
					<p class="sidebar-label">ESPACE DE SUIVI</p>
					<nav class="sidebar-nav">
						<a class="active" href={`${base}/teacher`}><span>⌂</span> Vue générale</a>
						<a href={`${base}/teacher#details` }><span>◈</span> Résultats élèves</a>
						<a href={`${base}/teacher/admin#tasks`}><span>✓</span> Consignes</a>
						<a href={`${base}/teacher/admin#classes`}><span>▦</span> Classes et élèves</a>
					</nav>
					<p class="sidebar-label">OUTILS</p>
					<nav class="sidebar-nav">
						<a href={`${base}/teacher/admin`}><span>⚙</span> Administration</a>
						<a href={`${base}/confidentialite`}><span>⌁</span> Données et confidentialité</a>
					</nav>
					<div class="sidebar-bottom"><div class="nox-mini">N</div><div><strong>Nox</strong><small>Assistant Orbis</small></div></div>
				</aside>
				<main class="teacher-main">
					<header class="teacher-header">
						<div><p class="teacher-kicker">ORBIS · ESPACE ENSEIGNANT</p><h1>Tableau de bord pédagogique</h1><p>Les signaux utiles, sans remplacer ton observation professionnelle.</p></div>
						<div class="teacher-header-actions"><span class="live-status"><i></i> Données synchronisées</span><a class="mode-link" href={`${base}/teacher/admin`}>Administration →</a><button class="logout-button" onclick={() => void logout()}>Se déconnecter</button></div>
					</header>
					<RemoteTeacherDashboard {classes} students={remoteStudents} documents={remoteDocuments} />
					<details class="teacher-competency">
						<summary>Suivi manuel des compétences</summary>
						<ManualCompetencyTrackers />
					</details>
				</main>
			</div>
		{:else}
		<div class="teacher-shell">
			<aside class="teacher-sidebar" aria-label="Navigation enseignant">
				<a class="sidebar-brand" href={`${base}/teacher`}><span class="brand-orb">✦</span><span><strong>ORBIS</strong><small>Teacher cockpit</small></span></a>
				<p class="sidebar-label">ESPACE DE SUIVI</p>
				<nav class="sidebar-nav">
					<a href={`${base}/teacher`}><span>⌂</span> Vue générale</a>
					<a href={`${base}/teacher#details`}><span>◈</span> Résultats élèves</a>
					<a href={`${base}/teacher/admin#tasks`}><span>✓</span> Consignes</a>
					<a href={`${base}/teacher/admin#classes`}><span>▦</span> Classes et élèves</a>
				</nav>
				<p class="sidebar-label">OUTILS</p>
				<nav class="sidebar-nav">
					<a class="active" href={`${base}/teacher/admin`}><span>⚙</span> Administration</a>
					<a href={`${base}/confidentialite`}><span>⌁</span> Données et confidentialité</a>
				</nav>
				<div class="sidebar-bottom"><div class="nox-mini">N</div><div><strong>Nox</strong><small>Assistant Orbis</small></div></div>
			</aside>
			<main class="teacher-main">
			<header class="teacher-header">
				<div><p class="teacher-kicker">ORBIS · ESPACE ENSEIGNANT</p><h1>Administration</h1><p>Classes, comptes élèves et outils de maintenance.</p></div>
				<div class="teacher-header-actions"><span class="live-status"><i></i> Données synchronisées</span><a class="mode-link" href={`${base}/teacher`}>← Retour au tableau</a><button class="logout-button" onclick={() => void logout()}>Se déconnecter</button></div>
			</header>

		<details class="secondary-zone">
			<summary>Données locales de cet appareil</summary>
			<LocalTrackingPanel />
		</details>

		<section class="classes-card" id="classes">
			<h2>Mes classes</h2>
			<div class="class-create-row">
				<input type="text" bind:value={newClassName} placeholder="Nom de la classe" maxlength="100" />
				<button onclick={addClass} disabled={isCreatingClass}>{isCreatingClass ? 'Création…' : 'Créer la classe'}</button>
			</div>
			{#if classMessage}<p class="class-message" role="status">{classMessage}</p>{/if}
			{#if classes.length === 0}<p>Aucune classe pour le moment.</p>{:else}<ul class="class-list">{#each classes as classroom}<li>
				{#if editingClassId === classroom.id}<span class="class-edit"><input bind:value={editingClassName} maxlength="100" aria-label="Nouveau nom de classe" /><button disabled={classActionBusy} onclick={() => void saveClassRename()}>Enregistrer</button><button disabled={classActionBusy} onclick={() => { editingClassId = ''; }}>Annuler</button></span>{:else}<span><strong>{classroom.name}</strong><small>{new Date(classroom.created_at).toLocaleDateString('fr-CH')}</small></span><span class="class-actions"><button disabled={classActionBusy} onclick={() => startClassRename(classroom)}>Renommer</button><button class:confirm-delete={pendingDeleteClassId === classroom.id} disabled={classActionBusy} onclick={() => void removeClass(classroom)}>{pendingDeleteClassId === classroom.id ? 'Confirmer' : 'Supprimer'}</button></span>{/if}
			</li>{/each}</ul>{/if}
		</section>

		<section class="classes-card">
			<h2>Ajouter un élève</h2>
			<div class="student-form">
				<select bind:value={studentClassId} aria-label="Classe de l’élève">
					<option value="">Choisir une classe</option>
					{#each classes as classroom}<option value={classroom.id}>{classroom.name}</option>{/each}
				</select>
				<input type="text" bind:value={studentLoginId} placeholder="Identifiant court" autocomplete="off" />
				<input type="text" bind:value={studentDisplayName} placeholder="Pseudonyme affiché" autocomplete="off" />
				<input type="password" bind:value={studentPassword} placeholder="Mot de passe (10 caractères minimum)" autocomplete="new-password" />
				<button onclick={addStudent} disabled={isCreatingStudent}>{isCreatingStudent ? 'Création…' : 'Créer l’élève'}</button>
			</div>
			{#if studentMessage}<p class="class-message" role="status">{studentMessage}</p>{/if}
		</section>

		<section class="classes-card demo-card">
			<h2>Recréer la simulation pédagogique</h2>
			<p>Crée les 10 comptes de test (2 très bons, 2 bons, 2 moyens, 2 mauvais, 2 très mauvais) dans une classe dédiée. Les comptes existants sont conservés.</p>
			<div class="class-create-row"><input type="password" bind:value={demoPassword} placeholder="Mot de passe commun (10 caractères min.)" autocomplete="new-password" /><button disabled={demoBusy} onclick={() => void createDemoStudents()}>{demoBusy ? 'Création…' : 'Créer les 10 comptes'}</button></div>
			{#if demoMessage}<p class="class-message" role="status">{demoMessage}</p>{/if}
		</section>

		<section class="classes-card task-card" id="tasks">
			<h2>Consigne à faire</h2>
			<p>Le message restera visible dans l’espace élève jusqu’à son archivage.</p>
			<div class="task-form">
				<select bind:value={taskClassId} onchange={() => { taskStudentIds = []; }} aria-label="Classe destinataire"><option value="">Choisir une classe</option>{#each classes as classroom}<option value={classroom.id}>{classroom.name}</option>{/each}</select>
				{#if taskClassId}<fieldset class="task-recipients"><legend>Destinataires <small>(aucune case = toute la classe)</small></legend>{#each remoteStudents.filter((student) => student.class_id === taskClassId) as pupil}<label><input type="checkbox" checked={taskStudentIds.includes(pupil.user_id)} onchange={() => { taskStudentIds = taskStudentIds.includes(pupil.user_id) ? taskStudentIds.filter((id) => id !== pupil.user_id) : [...taskStudentIds, pupil.user_id]; }} /> {pupil.display_name} <small>{pupil.login_id}</small></label>{/each}</fieldset>{/if}
				<input bind:value={taskTitle} placeholder="Titre · Aujourd’hui" maxlength="140" />
				<textarea bind:value={taskBody} placeholder="Ex. 1. Fais Race. 2. Reprends ensuite le cours sur les fractions." maxlength="2000"></textarea>
				<div class="task-options"><select bind:value={taskGameId} aria-label="Activité conseillée"><option value="">Aucune activité liée</option>{#each ['race','calculs','livrets','geometrie','numeria','mesurovia','conju_lab','grammaire_lab','musee_vocabulaire','shift','fractionstower2','mathhunt'] as game}<option value={game}>{game.replaceAll('_',' ')}</option>{/each}</select><input type="date" bind:value={taskDueAt} aria-label="Date limite" /><button disabled={taskBusy} onclick={() => void sendTask()}>{taskBusy ? 'Envoi…' : 'Envoyer la consigne'}</button></div>
			</div>
			{#if taskMessage}<p class="class-message" role="status">{taskMessage}</p>{/if}
			{#if teacherTasks.filter((task) => task.active).length}<ul class="task-list">{#each teacherTasks.filter((task) => task.active).slice(0, 8) as task}<li><div><strong>{task.title}</strong><small>{classes.find((item) => item.id === task.class_id)?.name ?? 'Classe'} · {task.student_id ? (remoteStudents.find((student) => student.user_id === task.student_id)?.display_name ?? 'Élève ciblé') : 'Toute la classe'}{task.target_game_id ? ` · ${task.target_game_id}` : ''}</small><p>{task.body}</p></div><button onclick={() => void archiveTask(task)}>Archiver</button></li>{/each}</ul>{/if}
		</section>

		<section class="classes-card">
			<h2>Élèves de mes classes</h2>
			{#if remoteStudents.length === 0}<p>Aucun élève distant.</p>{:else}
				<ul class="class-list">{#each remoteStudents as pupil}<li><span><strong>{pupil.display_name}</strong><br /><small>{pupil.login_id} · {classes.find((item) => item.id === pupil.class_id)?.name ?? 'Classe'}</small></span><span class="student-actions"><button onclick={() => { resetStudentId = pupil.user_id; resetMessage = ''; }}>Mot de passe</button><button disabled={studentActionBusy} onclick={() => void downloadStudentExport(pupil)}>Exporter</button><button class:confirm-delete={pendingDeleteStudentId === pupil.user_id} disabled={studentActionBusy} onclick={() => void requestStudentDeletion(pupil)}>{pendingDeleteStudentId === pupil.user_id ? 'Confirmer la suppression' : 'Supprimer'}</button></span></li>{/each}</ul>
			{/if}
			{#if resetStudentId}
				<div class="reset-row"><input type="password" bind:value={resetPassword} placeholder="Nouveau mot de passe" autocomplete="new-password" /><button onclick={applyPasswordReset}>Confirmer</button></div>
			{/if}
			{#if resetMessage}<p class="class-message" role="status">{resetMessage}</p>{/if}
			{#if dataActionMessage}<p class="class-message" role="status">{dataActionMessage}</p>{/if}
		</section>

		<section class="legacy-heading">
			<div>
				<h2>Anciennes sauvegardes Fractions Tower</h2>
				<p>Cette partie reste disponible pour importer les fichiers <code>.fracsave</code> existants.</p>
			</div>
			<div class="actions">
				<label class="import-btn">📂 Importer<input type="file" multiple accept=".fracsave" onchange={handleFileUpload} /></label>
				<button class="excel-btn" onclick={exportToExcel}>📊 Exporter</button>
				<button class="clear-btn" onclick={clearStudents}>🗑️ Effacer</button>
			</div>
		</section>

		{#if students.length === 0}
			<div class="empty-state">
				<p>{languageState.current === 'fr-FR' ? 'Aucune donnée d\'élève importée.' : 'Данные учеников не импортированы.'}</p>
			</div>
		{:else}
			<div class="dashboard">
				<table>
					<thead>
						<tr>
							<th>{languageState.current === 'fr-FR' ? 'Élève' : 'Ученик'}</th>
							<th>{languageState.current === 'fr-FR' ? 'Étage' : 'Этаж'}</th>
							<th>{languageState.current === 'fr-FR' ? 'Bosses Vaincus' : 'Побежденные боссы'}</th>
							<th>{languageState.current === 'fr-FR' ? 'Accès Ascenseur' : 'Доступ к лифту'}</th>
							<th>{languageState.current === 'fr-FR' ? 'Statut' : 'Статус'}</th>
						</tr>
					</thead>
					<tbody>
						{#each students as s}
							<tr class={s.defeatedBosses.length < 2 ? 'warning' : ''}>
								<td><strong>{s.studentId}</strong></td>
								<td>{s.player.currentFloorId.replace('floor-', 'Étage ')}</td>
								<td>{s.defeatedBosses.length} / 8</td>
								<td>{s.hasElevatorAccess ? '✅' : '❌'}</td>
								<td>
									{#if s.defeatedBosses.length === 8}
										<span class="status-complete">{languageState.current === 'fr-FR' ? 'Terminé' : 'Завершено'}</span>
									{:else if s.defeatedBosses.length === 0}
										<span class="status-stuck">{languageState.current === 'fr-FR' ? 'Débutant' : 'Новичок'}</span>
									{:else}
										<span class="status-progress">{languageState.current === 'fr-FR' ? 'En cours' : 'В процессе'}</span>
									{/if}
								</td>
							</tr>
						{/each}
					</tbody>
				</table>
			</div>
			{/if}
			</main>
		</div>
		{/if}
{/if}

<style>
	:global(body) {
		margin: 0;
		padding: 0;
		background-color: #121212;
		color: white;
		font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
	}

	.login-container {
		height: 100vh;
		display: flex;
		justify-content: center;
		align-items: center;
		background: radial-gradient(circle, #2c3e50 0%, #000000 100%);
	}
	.login-card {
		background: rgba(255, 255, 255, 0.1);
		padding: 2rem;
		border-radius: 15px;
		backdrop-filter: blur(10px);
		border: 1px solid rgba(255, 255, 255, 0.2);
		text-align: center;
		width: 400px;
		box-shadow: 0 10px 30px rgba(0,0,0,0.5);
	}
	.login-card h1 { color: #ffcc00; margin-bottom: 1rem; }
	.login-card input {
		width: 80%;
		padding: 10px;
		margin: 20px 0;
		border-radius: 5px;
		border: none;
		text-align: center;
		font-size: 1rem;
	}
	.login-card button {
		background: #ffcc00;
		color: #000;
		border: none;
		padding: 10px 20px;
		border-radius: 5px;
		font-weight: bold;
		cursor: pointer;
	}
	.login-error { color: #ff9d9d; min-height: 1.4em; }
	.logout-button { padding: .55rem .9rem; }
	.teacher-header-actions { margin-left:auto; display:flex; align-items:center; gap:.65rem; flex-wrap:wrap; justify-content:flex-end; }
	.mode-link { color:#315849; background:white; border:1px solid #9eb2a5; border-radius:10px; padding:.55rem .9rem; text-decoration:none; font-weight:700; }
	.teacher-competency { margin:1.5rem 0; padding:.8rem 1rem; border:1px solid #5365a766; border-radius:14px; background:#111831; color:#edf4ff; }
	.teacher-competency summary { cursor:pointer; font-weight:700; min-height:44px; display:flex; align-items:center; }
	.classes-card { background: rgba(255,255,255,.08); border: 1px solid rgba(255,255,255,.16); border-radius: 12px; padding: 1.25rem; margin: 1.5rem 0; }
	.class-create-row { display: flex; gap: .75rem; flex-wrap: wrap; }
	.class-create-row input { flex: 1 1 260px; padding: .7rem; border-radius: 6px; border: 1px solid #777; }
	.class-create-row button { padding: .7rem 1rem; }
	.class-message { color: #ffdc72; }
	.class-list { list-style: none; padding: 0; display: grid; gap: .6rem; }
	.class-list li { display: flex; justify-content: space-between; gap: 1rem; padding: .7rem; background: rgba(0,0,0,.2); border-radius: 6px; }
	.class-list small { opacity: .75; }
	.class-actions, .class-edit { display:flex; gap:.45rem; flex-wrap:wrap; justify-content:flex-end; align-items:center; }
	.class-edit input { max-width: 16rem; padding:.45rem; border-radius:6px; border:1px solid rgba(255,255,255,.25); }
	.task-form { display:grid; gap:.65rem; }
	.task-form textarea { min-height:6rem; resize:vertical; padding:.7rem; border-radius:8px; border:1px solid rgba(255,255,255,.25); font:inherit; }
	.task-options { display:flex; gap:.6rem; flex-wrap:wrap; align-items:center; }
	.task-recipients { display:flex; flex-wrap:wrap; gap:.45rem .8rem; padding:.65rem; border:1px solid rgba(255,255,255,.2); border-radius:8px; }
	.task-recipients legend { padding:0 .35rem; font-weight:700; }
	.task-recipients label { font-size:.88rem; }
	.task-recipients small { opacity:.7; }
	.task-options select,.task-options input { min-height:2.5rem; padding:.45rem; border-radius:7px; border:1px solid rgba(255,255,255,.25); }
	.task-list { list-style:none; display:grid; gap:.6rem; padding:0; margin:1rem 0 0; }
	.task-list li { display:flex; justify-content:space-between; gap:1rem; align-items:flex-start; padding:.75rem; border-radius:8px; background:rgba(0,0,0,.18); }
	.task-list small { display:block; opacity:.7; margin-top:.2rem; }
	.task-list p { margin:.35rem 0 0; }
	.student-actions { display:flex; gap:.45rem; flex-wrap:wrap; justify-content:flex-end; }
	.confirm-delete { background:#9e2f2f !important; color:#fff !important; }
	.student-form { display: grid; gap: .75rem; max-width: 520px; }
	.student-form input, .student-form select { padding: .7rem; border-radius: 6px; border: 1px solid #777; }
	.student-form button { padding: .7rem 1rem; }
	.reset-row { display:flex; gap:.75rem; flex-wrap:wrap; margin-top:1rem; }
	.reset-row input { flex:1 1 260px; padding:.7rem; }

	header {
		display: flex;
		justify-content: space-between;
		align-items: center;
		margin-bottom: 2rem;
		border-bottom: 2px solid #333;
		padding-bottom: 1rem;
	}
	header h1 { color: #ffcc00; }
	.actions { display: flex; gap: 15px; align-items: center; }
	.import-btn, .clear-btn, .excel-btn {
		padding: 10px 20px;
		border-radius: 8px;
		cursor: pointer;
		font-weight: bold;
		font-size: 0.9rem;
		border: none;
	}
	.import-btn { background: #1976d2; color: white; }
	.excel-btn { background: #2e7d32; color: white; }
	.clear-btn { background: #d32f2f; color: white; }
	.import-btn input { display: none; }

	.empty-state {
		text-align: center;
		padding: 100px 0;
		opacity: 0.6;
		font-style: italic;
	}

	.dashboard {
		background: #1e1e1e;
		padding: 20px;
		border-radius: 12px;
		border: 1px solid #333;
		box-shadow: 0 4px 15px rgba(0,0,0,0.3);
	}
	.legacy-heading { display: flex; align-items: end; justify-content: space-between; gap: 1rem; margin: 1.5rem 0 1rem; }
	.legacy-heading h2 { margin-bottom: .35rem; color: #ffcc00; }
	.legacy-heading p { margin: 0; color: #aaa; }
	table {
		width: 100%;
		border-collapse: collapse;
		text-align: left;
	}
	th, td {
		padding: 15px;
		border-bottom: 1px solid #333;
	}
	th { color: #aaa; font-weight: normal; text-transform: uppercase; font-size: 0.8rem; }
	tr.warning { background: rgba(255, 0, 0, 0.05); }
	
	.status-complete { color: #4caf50; font-weight: bold; }
	.status-progress { color: #ffcc00; }
	.status-stuck { color: #ff5252; }
	@media (max-width: 800px) {
		header, .legacy-heading { align-items: flex-start; flex-direction: column; }
		.actions { flex-wrap: wrap; }
	}

	/* Nouvelle enveloppe visuelle du tableau enseignant. */
	:global(body) { background: #eef3ec; color: #20332e; font-family: Arial, sans-serif; }
	.login-container { min-height: 100vh; height: auto; padding: 1.5rem; box-sizing: border-box; background: radial-gradient(circle at 15% 10%, #d8eadb 0, transparent 35%), linear-gradient(145deg, #f7f7ed, #dfeae1); }
	.login-card { width: min(100%, 460px); box-sizing: border-box; padding: clamp(1.5rem, 5vw, 2.6rem); text-align: left; color: #20332e; background: rgba(255,255,250,.96); border: 1px solid #c8d7c9; border-radius: 24px; box-shadow: 0 24px 70px #17362b24; backdrop-filter: blur(12px); }
	.login-card h1 { margin: 1rem 0 .7rem; color: #173f32; font-size: clamp(2rem, 6vw, 3rem); line-height: 1.04; letter-spacing: -.04em; }
	.login-intro { color: #586d65; line-height: 1.55; margin-bottom: 1.2rem; }
	.login-brand { display:flex; align-items:center; gap:.8rem; color:#2b6f56; font-size:.78rem; font-weight:800; letter-spacing:.12em; }
	.login-brand img { width:58px; height:58px; object-fit:cover; object-position:top; border-radius:14px; background:#e4eee4; }
	.secure-note { padding:.7rem .85rem; border-radius:10px; background:#e7f2e8; color:#37634f; font-size:.86rem; margin-bottom:1.2rem; }
	.secure-note span { color:#47a36f; margin-right:.35rem; }
	.login-card label { display:block; margin-top:.9rem; font-weight:700; font-size:.9rem; color:#304d43; }
	.remember-row { display:flex!important; align-items:center; gap:.5rem; font-weight:500!important; color:#60736c!important; }
	.remember-row input { width:auto!important; margin:0!important; }
	.stay-connected { color:#60736c; font-size:.82rem; line-height:1.4; }
	.login-card input { width:100%; box-sizing:border-box; margin:.4rem 0 0; padding:.85rem .9rem; border:2px solid #a8bbae; border-radius:10px; text-align:left; color:#20332e; background:white; }
	.login-card input:focus { outline:3px solid #e3a42f; outline-offset:2px; border-color:#356f58; }
	.login-card button { width:100%; margin-top:1.2rem; padding:.9rem 1rem; border-radius:11px; background:#285f4c; color:white; font-size:1rem; }
	.back-link { display:block; margin-top:1.2rem; color:#38634f; text-align:center; }
	.login-error { color:#a52f27; background:#fff0ea; border-left:4px solid #b23c2e; padding:.7rem; border-radius:6px; }
	/* Enveloppe type admin dashboard : navigation stable, contenu lisible et responsive. */
	.teacher-shell { min-height:100vh; display:grid; grid-template-columns:248px minmax(0,1fr); background:radial-gradient(circle at 60% -10%,#24356b 0,transparent 32%),#080c1b; color:#eaf1ff; }
	.teacher-sidebar { position:sticky; top:0; height:100vh; box-sizing:border-box; display:flex; flex-direction:column; gap:1rem; padding:1.35rem 1rem; background:linear-gradient(180deg,#101833f2,#0a1023f2); border-right:1px solid #52629455; }
	.sidebar-brand { display:flex; align-items:center; gap:.7rem; color:#f5f8ff; text-decoration:none; padding:.35rem .4rem 1.1rem; border-bottom:1px solid #53628d44; }
	.brand-orb { display:grid; place-items:center; width:38px; height:38px; border-radius:13px; color:#061022; background:linear-gradient(135deg,#70e6ed,#7865fa); box-shadow:0 0 24px #56d7e366; font-weight:900; }
	.sidebar-brand strong,.sidebar-brand small,.sidebar-bottom strong,.sidebar-bottom small { display:block; }
	.sidebar-brand strong { letter-spacing:.14em; font-size:.95rem; }.sidebar-brand small,.sidebar-bottom small { color:#8494b8; font-size:.72rem; margin-top:.15rem; }
	.sidebar-label { margin:1rem .6rem .1rem; color:#6e7fa8!important; font-size:.65rem; font-weight:900; letter-spacing:.12em; }
	.sidebar-nav { display:grid; gap:.35rem; }.sidebar-nav a { display:flex; align-items:center; gap:.7rem; padding:.72rem .75rem; border-radius:10px; color:#9eafd0; text-decoration:none; font-size:.86rem; font-weight:700; transition:background .18s,transform .18s,color .18s; }.sidebar-nav a span { width:1rem; text-align:center; color:#6ed9e6; }.sidebar-nav a:hover { color:white; background:#ffffff0b; transform:translateX(2px); }.sidebar-nav a.active { color:#fff; background:linear-gradient(135deg,#6257dc,#216f9f); box-shadow:0 9px 24px #304da655; }
	.sidebar-bottom { display:flex; align-items:center; gap:.65rem; margin-top:auto; padding:.8rem; border:1px solid #52629455; border-radius:14px; background:#ffffff07; }.nox-mini { display:grid; place-items:center; width:32px; height:32px; border-radius:10px; color:#071125; font-weight:900; background:linear-gradient(135deg,#5ce0e6,#7765fa); }
	.teacher-main { min-width:0; padding:1.25rem clamp(1rem,3vw,2.6rem) 3rem; }.teacher-main .teacher-header { max-width:1480px; margin:0 auto .8rem; padding:.4rem 0 1rem; border-bottom:1px solid #51618c44; }.teacher-main .teacher-header h1 { color:#f7f9ff; margin:.2rem 0; font-size:clamp(1.35rem,2vw,1.9rem); }.teacher-main .teacher-header p { color:#9eafd0; }.teacher-main .teacher-kicker { color:#75ddec!important; }.teacher-main .teacher-header-actions { gap:.5rem; }.live-status { display:inline-flex; align-items:center; gap:.4rem; color:#8de1c2; font-size:.76rem; font-weight:800; }.live-status i { width:7px; height:7px; border-radius:50%; background:#4de0a3; box-shadow:0 0 12px #4de0a3; }.teacher-main .mode-link { color:#dce7ff; background:#151d3b; border-color:#526494; }.teacher-main .logout-button { border:1px solid #526494; border-radius:10px; background:#111932; color:#dce7ff; padding:.55rem .9rem; cursor:pointer; }
	.teacher-main :global(.remote-dashboard) { max-width:1480px; margin:0 auto; border-radius:20px; }
	@media (max-width:900px) { .teacher-shell { grid-template-columns:1fr; }.teacher-sidebar { position:static; height:auto; padding:.75rem 1rem; display:block; }.sidebar-brand { display:inline-flex; border:0; padding-bottom:.65rem; }.sidebar-label { display:none; }.sidebar-nav { display:flex; overflow-x:auto; padding:.15rem 0; }.sidebar-nav a { white-space:nowrap; }.sidebar-bottom { display:none; }.teacher-main { padding:.8rem; }.teacher-main .teacher-header { flex-direction:column; align-items:flex-start; }.teacher-main .teacher-header-actions { justify-content:flex-start; } }
	@media (prefers-reduced-motion: reduce) { .sidebar-nav a { transition:none; } }
	.teacher-header { margin:0; padding:1rem 0 1.4rem; border-bottom:1px solid #cbd8ce; align-items:flex-end; }
	.teacher-header h1 { margin:.25rem 0; color:#173f32; font-size:clamp(2rem,4vw,3.4rem); letter-spacing:-.04em; }
	.teacher-header p { margin:.3rem 0; color:#64766f; }
	.teacher-kicker { color:#2b7158!important; font-size:.75rem; font-weight:800; letter-spacing:.14em; }
	.logout-button { border:1px solid #9eb2a5; border-radius:10px; background:white; color:#315849; cursor:pointer; }
	.secondary-zone { margin:1.2rem 0; border:1px solid #cbd8ce; border-radius:14px; background:white; padding:.8rem 1rem; }
	.secondary-zone summary { cursor:pointer; font-weight:700; color:#49635a; }
	.classes-card { color:#20332e; background:white; border:1px solid #d3ded4; border-radius:18px; box-shadow:0 10px 28px #17362b0d; }
	.classes-card h2 { color:#173f32; }
	.class-list li { background:#f0f5ef; }
	.class-message { color:#8d5e13; }
	.legacy-heading h2 { color:#315f4e; }
	.legacy-heading p { color:#66766f; }
	.dashboard { background:white; color:#20332e; border-color:#d3ded4; box-shadow:none; }
	.dashboard th,.dashboard td { border-color:#dfe7df; }
	.dashboard th { color:#63756e; }
	@media(max-width:600px){.login-container{padding:.75rem}.login-card{padding:1.35rem}.teacher-header{align-items:flex-start}}
</style>
