import { useRef } from 'react'
import { useTransactionsStore } from '../store/useTransactionsStore'

export default function SettingsPage() {
	const fileRef = useRef<HTMLInputElement>(null)
	const state = useTransactionsStore()

	function exportJSON() {
		const data = JSON.stringify(state, null, 2)
		const blob = new Blob([data], { type: 'application/json' })
		const url = URL.createObjectURL(blob)
		const a = document.createElement('a')
		a.href = url
		a.download = 'budgeto-data.json'
		a.click()
		URL.revokeObjectURL(url)
	}

	function importJSON(file: File) {
		const reader = new FileReader()
		reader.onload = () => {
			try {
				const parsed = JSON.parse(String(reader.result))
				// très simple: on remplace les slices du store si présentes
				if (parsed.transactions) useTransactionsStore.setState({ transactions: parsed.transactions })
				if (parsed.recurring) useTransactionsStore.setState({ recurring: parsed.recurring })
				if (parsed.budgets) useTransactionsStore.setState({ budgets: parsed.budgets })
				alert('Import réussi ✅')
			} catch {
				alert('Fichier invalide')
			}
		}
		reader.readAsText(file)
	}

	function resetAll() {
		if (confirm('Réinitialiser toutes les données ?')) {
			useTransactionsStore.persist.clearStorage()
			location.reload()
		}
	}

	return (
		<div className="space-y-4">
			<div className="card p-4">
				<h2 className="font-semibold mb-2">Données</h2>
				<div className="flex flex-wrap gap-2">
					<button className="btn btn-primary" onClick={exportJSON}>Exporter JSON</button>
					<button className="btn btn-ghost" onClick={()=>fileRef.current?.click()}>Importer JSON</button>
					<input ref={fileRef} type="file" accept="application/json" className="hidden" onChange={e=>{ const f = e.target.files?.[0]; if (f) importJSON(f) }} />
					<button className="btn btn-ghost" onClick={resetAll}>Réinitialiser</button>
				</div>
			</div>
			<div className="card p-4">
				<p className="text-sm text-gray-500">Budgeto fonctionne en local (PWA). Vos données restent sur votre appareil.</p>
			</div>
		</div>
	)
}