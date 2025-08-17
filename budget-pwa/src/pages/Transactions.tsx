import { useMemo, useState } from 'react'
import { useTransactionsStore } from '../store/useTransactionsStore'
import { Save, FileDown, Search } from 'lucide-react'
import { saveAs } from 'file-saver'
import jsPDF from 'jspdf'
import 'jspdf-autotable'
import { CATEGORIES, findCategoryLabel } from '../constants/categories'
import { formatCurrency, startOfPeriod, endOfPeriod, type Period } from '../lib/date'

export default function Transactions() {
	const { transactions, addTransaction } = useTransactionsStore()
	const [q, setQ] = useState('')
	const [cat, setCat] = useState<string>('')
	const [period, setPeriod] = useState<Period>('month')

	const filtered = useMemo(() => {
		const start = startOfPeriod(new Date(), period)
		const end = endOfPeriod(new Date(), period)
		return transactions.filter(t => {
			const matchesText = !q || t.label.toLowerCase().includes(q.toLowerCase())
			const matchesCat = !cat || t.category === cat
			const d = new Date(t.date + 'T00:00:00')
			const inPeriod = d >= start && d <= end
			return matchesText && matchesCat && inPeriod
		})
	}, [transactions, q, cat, period])

	function exportCSV() {
		const header = 'date,label,category,amount\n'
		const rows = filtered.map(t => `${t.date},${t.label},${t.category},${t.amount}`).join('\n')
		const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8' })
		saveAs(blob, 'transactions.csv')
	}

	function exportPDF() {
		const doc = new jsPDF()
		doc.text('Transactions', 14, 16)
		;(doc as any).autoTable({
			head: [['Date', 'Libellé', 'Catégorie', 'Montant (€)']],
			body: filtered.map(t => [t.date, t.label, findCategoryLabel(t.category), t.amount.toFixed(2)]),
			startY: 22
		})
		doc.save('transactions.pdf')
	}

	function onQuickAdd() {
		const amount = Math.round((Math.random() * 100 + 5) * 100) / 100
		addTransaction({ id: crypto.randomUUID(), label: 'Achat café ☕', category: 'leisure', amount: -amount, date: new Date().toISOString().slice(0,10) })
	}

	return (
		<div className="space-y-4">
			<div className="card p-3 flex flex-wrap items-center gap-2">
				<div className="relative flex-1 min-w-48">
					<input value={q} onChange={e => setQ(e.target.value)} placeholder="Rechercher…" className="w-full rounded-lg bg-black/5 dark:bg-white/10 px-10 py-2 outline-none" />
					<Search className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
				</div>
				<select value={cat} onChange={e => setCat(e.target.value)} className="rounded-lg bg-black/5 dark:bg-white/10 px-3 py-2">
					<option value="">Toutes catégories</option>
					{CATEGORIES.map(c => <option key={c.key} value={c.key}>{c.label}</option>)}
				</select>
				<select value={period} onChange={e => setPeriod(e.target.value as Period)} className="rounded-lg bg-black/5 dark:bg-white/10 px-3 py-2">
					<option value="day">Jour</option>
					<option value="week">Semaine</option>
					<option value="month">Mois</option>
					<option value="year">Année</option>
				</select>
				<div className="ml-auto flex items-center gap-2">
					<button onClick={exportCSV} className="btn btn-ghost"><Save className="h-4 w-4" />CSV</button>
					<button onClick={exportPDF} className="btn btn-ghost"><FileDown className="h-4 w-4" />PDF</button>
					<button onClick={onQuickAdd} className="btn btn-primary">Ajouter rapide</button>
				</div>
			</div>

			<AddTransactionForm onSubmit={addTransaction} />

			<div className="card overflow-hidden">
				<table className="w-full text-sm">
					<thead className="bg-black/5 dark:bg-white/10">
						<tr>
							<th className="text-left p-3">Date</th>
							<th className="text-left p-3">Libellé</th>
							<th className="text-left p-3">Catégorie</th>
							<th className="text-right p-3">Montant</th>
						</tr>
					</thead>
					<tbody>
						{filtered.map(t => (
							<tr key={t.id} className="border-t border-black/5 dark:border-white/5">
								<td className="p-3 whitespace-nowrap">{t.date}</td>
								<td className="p-3">{t.label}</td>
								<td className="p-3">{findCategoryLabel(t.category)}</td>
								<td className={`p-3 text-right font-medium ${t.amount<0? 'text-red-500':'text-green-500'}`}>{formatCurrency(t.amount)}</td>
							</tr>
						))}
					</tbody>
				</table>
			</div>
		</div>
	)
}

function AddTransactionForm({ onSubmit }: { onSubmit: (t: { id: string; label: string; category: string; amount: number; date: string }) => void }) {
	const [type, setType] = useState<'income'|'expense'>('expense')
	const [label, setLabel] = useState('')
	const [category, setCategory] = useState<string>('food')
	const [amount, setAmount] = useState<number>(0)
	const [date, setDate] = useState<string>(new Date().toISOString().slice(0,10))

	function submit(e: React.FormEvent) {
		e.preventDefault()
		if (!label || !amount) return
		const cat = type === 'income' ? 'income' : category
		const signed = type === 'income' ? Math.abs(amount) : -Math.abs(amount)
		onSubmit({ id: crypto.randomUUID(), label, category: cat, amount: signed, date })
		setLabel('')
		setAmount(0)
	}

	return (
		<form onSubmit={submit} className="card p-3 grid grid-cols-2 md:grid-cols-6 gap-2 items-center">
			<select value={type} onChange={e=>setType(e.target.value as any)} className="rounded-lg bg-black/5 dark:bg-white/10 px-3 py-2">
				<option value="expense">Dépense</option>
				<option value="income">Revenu</option>
			</select>
			<input value={label} onChange={e=>setLabel(e.target.value)} placeholder="Libellé" className="rounded-lg bg-black/5 dark:bg-white/10 px-3 py-2 col-span-1 md:col-span-2" />
			{type === 'expense' ? (
				<select value={category} onChange={e=>setCategory(e.target.value)} className="rounded-lg bg-black/5 dark:bg:white/10 px-3 py-2">
					{CATEGORIES.filter(c=>c.key!=='income').map(c => <option key={c.key} value={c.key}>{c.label}</option>)}
				</select>
			) : (
				<select disabled className="rounded-lg bg-black/5 dark:bg-white/10 px-3 py-2 opacity-60">
					<option>Revenu 💼</option>
				</select>
			)}
			<input type="number" step="0.01" min="0" value={amount} onChange={e=>setAmount(Number(e.target.value))} placeholder="Montant (€)" className="rounded-lg bg-black/5 dark:bg-white/10 px-3 py-2" />
			<input type="date" value={date} onChange={e=>setDate(e.target.value)} className="rounded-lg bg-black/5 dark:bg-white/10 px-3 py-2" />
			<button className="btn btn-primary">Ajouter</button>
		</form>
	)
}