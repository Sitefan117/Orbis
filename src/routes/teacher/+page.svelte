<script lang="ts">
	import { languageState } from '$lib/fractionstower2/persistence/LanguageManager';
	import { SaveManager, type SaveData } from '$lib/fractionstower2/persistence/SaveManager';

	let isAuthenticated = $state(false);
	let password = $state('');
	let students = $state<SaveData[]>([]);
	
	const TEACHER_PASSWORD = 'admin';

	function login() {
		if (password === TEACHER_PASSWORD) {
			isAuthenticated = true;
		} else {
			alert(languageState.current === 'fr-FR' ? "Mot de passe incorrect." : "Неверный пароль.");
		}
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

	function getExportRows() {
		const isFrench = languageState.current === 'fr-FR';
		return {
			headers: [
				isFrench ? 'Élève' : 'Ученик',
				isFrench ? 'Étage' : 'Этаж',
				isFrench ? 'Bosses vaincus' : 'Побежденные боссы',
				isFrench ? 'Accès ascenseur' : 'Доступ к лифту',
				isFrench ? 'Statut' : 'Статус'
			],
			rows: students.map((student) => {
				const status = student.defeatedBosses.length === 8
					? (isFrench ? 'Terminé' : 'Завершено')
					: student.defeatedBosses.length === 0
						? (isFrench ? 'Débutant' : 'Новичок')
						: (isFrench ? 'En cours' : 'В процессе');

				return [
					student.studentId,
					student.player.currentFloorId.replace('floor-', isFrench ? 'Étage ' : 'Этаж '),
					`${student.defeatedBosses.length} / 8`,
					student.hasElevatorAccess ? (isFrench ? 'Oui' : 'Да') : (isFrench ? 'Non' : 'Нет'),
					status
				];
			})
		};
	}

	function escapeCsvCell(value: string) {
		return `"${value.replaceAll('"', '""')}"`;
	}

	/** Exporte le tableau courant dans un format compatible Excel et LibreOffice. */
	function exportToCsv() {
		if (students.length === 0) {
			alert(languageState.current === 'fr-FR' ? "Aucune donnée à exporter." : "Нет данных для экспорта.");
			return;
		}

		const { headers, rows } = getExportRows();
		const csvContent = '\uFEFF' + [
			headers.map(escapeCsvCell).join(';'),
			...rows.map((row) => row.map(escapeCsvCell).join(';'))
		].join('\r\n');

		const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
		const url = URL.createObjectURL(blob);
		
		const link = document.createElement('a');
		link.href = url;
		link.download = `rapport_fractions_${new Date().toISOString().slice(0, 10)}.csv`;
		link.click();
		setTimeout(() => URL.revokeObjectURL(url), 0);
	}

	function escapeHtml(value: string) {
		return value.replace(/[&<>"']/g, (character) => ({
			'&': '&amp;',
			'<': '&lt;',
			'>': '&gt;',
			'"': '&quot;',
			"'": '&#039;'
		}[character] ?? character));
	}

	/** Ouvre une version imprimable du tableau afin de choisir « Enregistrer en PDF ». */
	function exportToPdf() {
		if (students.length === 0) {
			alert(languageState.current === 'fr-FR' ? "Aucune donnée à exporter." : "Нет данных для экспорта.");
			return;
		}

		const printWindow = window.open('', '_blank', 'width=900,height=700');
		if (!printWindow) {
			alert(languageState.current === 'fr-FR'
				? "La fenêtre d'export est bloquée. Autorisez les fenêtres contextuelles puis réessayez."
				: "Всплывающее окно заблокировано. Разрешите его и повторите попытку.");
			return;
		}
		printWindow.opener = null;

		const isFrench = languageState.current === 'fr-FR';
		const { headers, rows } = getExportRows();
		const tableHead = headers.map((header) => `<th>${escapeHtml(header)}</th>`).join('');
		const tableBody = rows.map((row) => `<tr>${row.map((cell) => `<td>${escapeHtml(cell)}</td>`).join('')}</tr>`).join('');
		const title = isFrench ? 'Rapport de progression des élèves' : 'Отчет о прогрессе учеников';
		const generatedAt = new Intl.DateTimeFormat(isFrench ? 'fr-FR' : 'ru-RU', {
			dateStyle: 'long',
			timeStyle: 'short'
		}).format(new Date());

		printWindow.document.write(`<!doctype html><html lang="${isFrench ? 'fr' : 'ru'}"><head><meta charset="utf-8"><title>${escapeHtml(title)}</title><style>
			@page { size: A4 landscape; margin: 14mm; }
			body { color: #172033; font-family: Arial, sans-serif; margin: 0; }
			h1 { font-size: 22px; margin: 0 0 6px; }
			p { color: #5d6b82; font-size: 12px; margin: 0 0 18px; }
			table { border-collapse: collapse; width: 100%; font-size: 12px; }
			th, td { border: 1px solid #cbd5e1; padding: 8px 10px; text-align: left; }
			th { background: #e8eef8; color: #263b78; }
			tr:nth-child(even) { background: #f8fafc; }
		</style></head><body><h1>${escapeHtml(title)}</h1><p>${escapeHtml(generatedAt)}</p><table><thead><tr>${tableHead}</tr></thead><tbody>${tableBody}</tbody></table></body></html>`);
		printWindow.document.close();
		printWindow.addEventListener('load', () => {
			printWindow.focus();
			printWindow.print();
			printWindow.close();
		}, { once: true });
	}
</script>

{#if !isAuthenticated}
	<div class="login-container">
		<div class="login-card">
			<h1>{languageState.current === 'fr-FR' ? 'Espace Enseignant' : 'Пространство учителя'}</h1>
			<p>{languageState.current === 'fr-FR' ? 'Veuillez entrer le mot de passe pour accéder au tableau de bord.' : 'Пожалуйста, введите пароль для доступа к панели управления.'}</p>
			<input type="password" bind:value={password} placeholder="Mot de passe..." />
			<button onclick={login}>{languageState.current === 'fr-FR' ? 'Se connecter' : 'Войти'}</button>
		</div>
	</div>
{:else}
	<div class="teacher-container">
		<header>
			<h1>{languageState.current === 'fr-FR' ? 'Tableau de Bord des Élèves' : 'Панель управления учениками'}</h1>
			<div class="actions">
				<label class="import-btn">
					{languageState.current === 'fr-FR' ? '📂 Importer' : '📂 Импортировать'}
					<input type="file" multiple accept=".fracsave" onchange={handleFileUpload} />
				</label>
				<button class="csv-btn" onclick={exportToCsv}>
					{languageState.current === 'fr-FR' ? '📊 Export CSV' : '📊 Экспорт CSV'}
				</button>
				<button class="pdf-btn" onclick={exportToPdf}>
					{languageState.current === 'fr-FR' ? '📄 Export PDF' : '📄 Экспорт PDF'}
				</button>
				<button class="clear-btn" onclick={clearStudents}>
					{languageState.current === 'fr-FR' ? '🗑️ Effacer' : '🗑️ Очистить'}
				</button>
			</div>
		</header>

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
	</div>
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

	.teacher-container {
		padding: 2rem;
		max-width: 1200px;
		margin: auto;
	}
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
	.import-btn, .clear-btn, .csv-btn, .pdf-btn {
		padding: 10px 20px;
		border-radius: 8px;
		cursor: pointer;
		font-weight: bold;
		font-size: 0.9rem;
		border: none;
	}
	.import-btn { background: #1976d2; color: white; }
	.csv-btn { background: #2e7d32; color: white; }
	.pdf-btn { background: #7c3aed; color: white; }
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
</style>
