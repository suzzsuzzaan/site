import { useMemo, useState } from 'react'
import { useTransactionsStore } from '../store/useTransactionsStore'
import { CATEGORIES, findCategoryLabel } from '../constants/categories'
import { type Period, endOfPeriod, formatCurrency, startOfPeriod } from '../lib/date'
import { format } from 'date-fns'

function Progress({ value }: { value: number }) {
	const clamped = Math.max(0, Math.min(100, value))
	const isOver = value > 100
	return (
		<div className="h-2 w-full rounded-full bg-black/10 dark:bg-white/10 overflow-hidden">
			<div className={`h-full rounded-full transition-all ${isOver ? 'bg-red-500' : 'bg-primary-500'}`} style={{ width: `${clamped}%` }} />
		</div>
	)
}

export default function Budgets() {
	const { transactions, budgets, setBudget, recurring, addRecurring, removeRecurring } = useTransactionsStore()
	const [period, setPeriod] = useState<Period>('month')

	const [newRec, setNewRec] = useState({ label: '', category: 'subscriptions', amount: 0, type: 'monthly' as 'monthly'|'yearly' })

	const { start, end } = useMemo(() => ({
		start: startOfPeriod(new Date(), period),
		end: endOfPeriod(new Date(), period)
	}), [period])

	const spentByCategory = useMemo(() => {
		const byCat: Record<string, number> = {}
		for (const t of transactions) {
			const d = new Date(t.date + 'T00:00:00')
			if (d >= start && d <= end && t.amount < 0) {
				byCat[t.category] = (byCat[t.category] ?? 0) + Math.abs(t.amount)
			}
		}
		return byCat
	}, [transactions, start, end])

	return (
		<div className="space-y-6">
			<div className="card p-4 flex flex-wrap items-center gap-3">
				<h2 className="font-semibold">Budgets</h2>
				<select value={period} onChange={e => setPeriod(e.target.value as Period)} className="rounded-lg bg-black/5 dark:bg-white/10 px-3 py-2">
					<option value="day">Jour</option>
					<option value="week">Semaine</option>
					<option value="month">Mois</option>
					<option value="year">Année</option>
				</select>
				<span className="ml-auto text-sm text-gray-500">{format(start, 'dd/MM/yyyy')} – {format(end, 'dd/MM/yyyy')}</span>
			</div>

			<div className="card p-4 space-y-4">
				{CATEGORIES.filter(c => c.key !== 'income').map(c => {
					const limit = budgets.find(b => b.category === c.key)?.monthlyLimit ?? 0
					const spent = spentByCategory[c.key] ?? 0
					const percent = limit > 0 ? (spent / limit) * 100 : 0
					return (
						<div key={c.key} className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-center">
							<div className="sm:col-span-1"><span className="badge" style={{ backgroundColor: c.color + '22' }}>{findCategoryLabel(c.key)}</span></div>
							<div className="sm:col-span-2">
								<Progress value={percent} />
								<div className="text-xs text-gray-500 mt-1">{formatCurrency(spent)} / {formatCurrency(limit)} {spent>limit && <span className="text-red-500 font-medium">(dépassé)</span>}</div>
							</div>
							<div className="sm:col-span-1">
								<input
									type="number"
									className="w-full rounded-lg bg-black/5 dark:bg-white/10 px-3 py-2"
									value={limit}
									min={0}
									onChange={e => setBudget(c.key, Number(e.target.value))}
								/>
							</div>
						</div>
					)
				})}
			</div>

			<div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
				<div className="card p-4 space-y-3">
					<h3 className="font-semibold">Dépenses récurrentes</h3>
					<form className="grid grid-cols-1 sm:grid-cols-5 gap-2 items-center" onSubmit={e => { e.preventDefault(); addRecurring({ id: crypto.randomUUID(), ...newRec }); setNewRec({ label: '', category: 'subscriptions', amount: 0, type: 'monthly' }) }}>
						<input value={newRec.label} onChange={e=>setNewRec(prev=>({ ...prev, label: e.target.value }))} placeholder="Libellé" className="rounded-lg bg-black/5 dark:bg-white/10 px-3 py-2 sm:col-span-2" />
						<select value={newRec.category} onChange={e=>setNewRec(prev=>({ ...prev, category: e.target.value }))} className="rounded-lg bg-black/5 dark:bg-white/10 px-3 py-2">
							{CATEGORIES.filter(c=>c.key!=='income').map(c => <option key={c.key} value={c.key}>{c.label}</option>)}
						</select>
						<input type="number" value={newRec.amount} onChange={e=>setNewRec(prev=>({ ...prev, amount: Number(e.target.value) }))} placeholder="Montant (€)" className="rounded-lg bg-black/5 dark:bg-white/10 px-3 py-2" />
						<select value={newRec.type} onChange={e=>setNewRec(prev=>({ ...prev, type: e.target.value as any }))} className="rounded-lg bg-black/5 dark:bg-white/10 px-3 py-2">
							<option value="monthly">Mensuelle</option>
							<option value="yearly">Annuelle</option>
						</select>
						<button className="btn btn-primary">Ajouter</button>
					</form>
					<div className="overflow-auto">
						<table className="w-full text-sm">
							<thead className="bg-black/5 dark:bg-white/10">
								<tr>
									<th className="text-left p-2">Libellé</th>
									<th className="text-left p-2">Catégorie</th>
									<th className="text-right p-2">Montant</th>
									<th className="text-left p-2">Type</th>
									<th></th>
								</tr>
							</thead>
							<tbody>
								{recurring.map(r => (
									<tr key={r.id} className="border-t border-black/5 dark:border-white/5">
										<td className="p-2">{r.label}</td>
										<td className="p-2">{findCategoryLabel(r.category)}</td>
										<td className="p-2 text-right">{formatCurrency(Math.abs(r.amount))}</td>
										<td className="p-2">{r.type === 'monthly' ? 'Mensuelle' : 'Annuelle'}</td>
										<td className="p-2 text-right"><button onClick={()=>removeRecurring(r.id)} className="btn btn-ghost">Supprimer</button></td>
									</tr>
								))}
							</tbody>
						</table>
					</div>
				</div>

				<div className="card p-4 space-y-2">
					<h3 className="font-semibold">Résumé</h3>
					{(() => {
						const revenus = transactions.filter(t => new Date(t.date) >= start && new Date(t.date) <= end && t.amount > 0).reduce((s,t)=>s+t.amount,0)
						const depenses = transactions.filter(t => new Date(t.date) >= start && new Date(t.date) <= end && t.amount < 0).reduce((s,t)=>s+Math.abs(t.amount),0)
						const reste = revenus - depenses
						return (
							<ul className="text-sm space-y-1">
								<li><span className="badge">Revenus</span> <strong>{formatCurrency(revenus)}</strong></li>
								<li><span className="badge">Dépenses</span> <strong>{formatCurrency(depenses)}</strong></li>
								<li><span className="badge">Reste</span> <strong>{formatCurrency(reste)}</strong></li>
							</ul>
						)
					})()}
				</div>
			</div>
		</div>
	)
}