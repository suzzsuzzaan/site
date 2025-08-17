import { useMemo, useState } from 'react'
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, LineChart as RLineChart, Line, XAxis, YAxis, CartesianGrid, BarChart, Bar, Legend } from 'recharts'
import { AlertCircle } from 'lucide-react'
import { useTransactionsStore } from '../store/useTransactionsStore'
import { type Period, endOfPeriod, startOfPeriod, formatCurrency } from '../lib/date'

const COLORS = ['#6366f1', '#f59e0b', '#10b981', '#ef4444', '#06b6d4', '#f97316']

export default function Dashboard() {
	const { transactions, budgets } = useTransactionsStore()
	const [period, setPeriod] = useState<Period>('month')

	const { start, end } = useMemo(() => ({
		start: startOfPeriod(new Date(), period),
		end: endOfPeriod(new Date(), period)
	}), [period])

	const resume = useMemo(() => {
		let revenus = 0
		let depenses = 0
		for (const t of transactions) {
			const d = new Date(t.date + 'T00:00:00')
			if (d >= start && d <= end) {
				if (t.amount > 0) revenus += t.amount
				else depenses += Math.abs(t.amount)
			}
		}
		return { revenus, depenses, reste: revenus - depenses }
	}, [transactions, start, end])

	const anyOver = useMemo(() => {
		const spent: Record<string, number> = {}
		for (const t of transactions) {
			const d = new Date(t.date + 'T00:00:00')
			if (d >= start && d <= end && t.amount < 0) {
				spent[t.category] = (spent[t.category] ?? 0) + Math.abs(t.amount)
			}
		}
		return budgets.some(b => (spent[b.category] ?? 0) > b.monthlyLimit)
	}, [transactions, budgets, start, end])

	// Données de démo pour les graphiques (peuvent être remplacées par des agrégats réels)
	const pieData = useMemo(() => (
		[
			{ name: 'Logement 🏠', value: 850 },
			{ name: 'Alimentation 🥗', value: 320 },
			{ name: 'Transport 🚗', value: 120 },
			{ name: 'Loisirs 🎮', value: 200 },
			{ name: 'Abonnements 📺', value: 45 },
			{ name: 'Voyages ✈️', value: 0 },
		]
	), [])

	const lineData = useMemo(() => (
		[
			{ name: 'Jan', revenus: 2500, depenses: 1800 },
			{ name: 'Fév', revenus: 2500, depenses: 1900 },
			{ name: 'Mar', revenus: 2500, depenses: 1700 },
			{ name: 'Avr', revenus: 2500, depenses: 2100 },
			{ name: 'Mai', revenus: 2500, depenses: 1950 },
			{ name: 'Jun', revenus: 2500, depenses: 2000 },
		]
	), [])

	const barData = useMemo(() => (
		[
			{ name: 'Semaine 1', revenus: 600, depenses: 450 },
			{ name: 'Semaine 2', revenus: 600, depenses: 520 },
			{ name: 'Semaine 3', revenus: 650, depenses: 480 },
			{ name: 'Semaine 4', revenus: 650, depenses: 560 },
		]
	), [])

	return (
		<div className="space-y-6">
			<div className="card p-4 flex flex-wrap items-center gap-3">
				<h2 className="font-semibold">Tableau de bord</h2>
				<select value={period} onChange={e => setPeriod(e.target.value as Period)} className="rounded-lg bg-black/5 dark:bg-white/10 px-3 py-2">
					<option value="day">Jour</option>
					<option value="week">Semaine</option>
					<option value="month">Mois</option>
					<option value="year">Année</option>
				</select>
			</div>

			<section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
				<div className="card p-4">
					<p className="text-sm text-gray-500">Revenus</p>
					<p className="text-2xl font-bold">{formatCurrency(resume.revenus)}</p>
				</div>
				<div className="card p-4">
					<p className="text-sm text-gray-500">Dépenses</p>
					<p className="text-2xl font-bold">{formatCurrency(resume.depenses)}</p>
				</div>
				<div className="card p-4">
					<p className="text-sm text-gray-500">Reste</p>
					<p className="text-2xl font-bold">{formatCurrency(resume.reste)}</p>
				</div>
			</section>

			{anyOver && (
				<div className="card p-4 flex items-center gap-3 border border-red-200/50 dark:border-red-400/20">
					<AlertCircle className="text-red-500" />
					<p className="text-sm"><strong>Alerte</strong>: Au moins un budget est dépassé pour la période.</p>
				</div>
			)}

			<section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
				<div className="card p-4">
					<h2 className="font-semibold mb-2">Répartition des dépenses</h2>
					<div className="h-64">
						<ResponsiveContainer width="100%" height="100%">
							<PieChart>
								<Pie data={pieData} dataKey="value" nameKey="name" outerRadius={100} label>
									{pieData.map((_, index) => (
										<Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
									))}
								</Pie>
								<Tooltip />
							</PieChart>
						</ResponsiveContainer>
					</div>
				</div>
				<div className="card p-4">
					<h2 className="font-semibold mb-2">Évolution mensuelle</h2>
					<div className="h-64">
						<ResponsiveContainer width="100%" height="100%">
							<RLineChart data={lineData}>
								<CartesianGrid strokeDasharray="3 3" />
								<XAxis dataKey="name" />
								<YAxis />
								<Tooltip />
								<Legend />
								<Line type="monotone" dataKey="revenus" stroke="#10b981" strokeWidth={2} />
								<Line type="monotone" dataKey="depenses" stroke="#ef4444" strokeWidth={2} />
							</RLineChart>
						</ResponsiveContainer>
					</div>
				</div>
			</section>

			<section className="card p-4">
				<h2 className="font-semibold mb-2">Vue hebdomadaire</h2>
				<div className="h-64">
					<ResponsiveContainer width="100%" height="100%">
						<BarChart data={barData}>
							<CartesianGrid strokeDasharray="3 3" />
							<XAxis dataKey="name" />
							<YAxis />
							<Tooltip />
							<Legend />
							<Bar dataKey="revenus" fill="#10b981" />
							<Bar dataKey="depenses" fill="#ef4444" />
						</BarChart>
					</ResponsiveContainer>
				</div>
			</section>
		</div>
	)
}