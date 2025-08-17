import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { CATEGORIES, type CategoryKey } from '../constants/categories'
import { formatISO, startOfMonth, subDays } from 'date-fns'

export type Transaction = {
	id: string
	label: string
	category: CategoryKey
	amount: number // positif = revenu, negatif = depense
	date: string // YYYY-MM-DD
}

export type RecurringItem = {
	id: string
	label: string
	category: CategoryKey
	amount: number
	type: 'monthly' | 'yearly'
}

export type Budget = {
	category: CategoryKey
	monthlyLimit: number
}

type StoreState = {
	transactions: Transaction[]
	recurring: RecurringItem[]
	budgets: Budget[]
	addTransaction: (t: Transaction) => void
	removeTransaction: (id: string) => void
	setBudget: (category: CategoryKey, monthlyLimit: number) => void
	addRecurring: (r: RecurringItem) => void
	removeRecurring: (id: string) => void
}

const demoTransactions: Transaction[] = [
	{ id: crypto.randomUUID(), label: 'Salaire 💼', category: 'income', amount: 2500, date: formatISO(startOfMonth(new Date()), { representation: 'date' }) },
	{ id: crypto.randomUUID(), label: 'Loyer 🏠', category: 'housing', amount: -850, date: formatISO(startOfMonth(new Date()), { representation: 'date' }) },
	{ id: crypto.randomUUID(), label: 'Courses 🥗', category: 'food', amount: -72.44, date: formatISO(subDays(new Date(), 2), { representation: 'date' }) },
	{ id: crypto.randomUUID(), label: 'Essence 🚗', category: 'transport', amount: -48.2, date: formatISO(subDays(new Date(), 4), { representation: 'date' }) },
	{ id: crypto.randomUUID(), label: 'Netflix 📺', category: 'subscriptions', amount: -17.99, date: formatISO(subDays(new Date(), 10), { representation: 'date' }) },
]

const demoBudgets: Budget[] = CATEGORIES.filter(c => c.key !== 'income').map(c => ({ category: c.key, monthlyLimit: 300 }))

export const useTransactionsStore = create<StoreState>()(persist((set) => ({
	transactions: demoTransactions,
	recurring: [
		{ id: crypto.randomUUID(), label: 'Spotify', category: 'subscriptions', amount: -9.99, type: 'monthly' },
	],
	budgets: demoBudgets,
	addTransaction: (t) => set(state => ({ transactions: [t, ...state.transactions] })),
	removeTransaction: (id) => set(state => ({ transactions: state.transactions.filter(t => t.id !== id) })),
	setBudget: (category, monthlyLimit) => set(state => ({
		budgets: state.budgets.some(b => b.category === category)
			? state.budgets.map(b => b.category === category ? { ...b, monthlyLimit } : b)
			: [...state.budgets, { category, monthlyLimit }]
	})),
	addRecurring: (r) => set(state => ({ recurring: [r, ...state.recurring] })),
	removeRecurring: (id) => set(state => ({ recurring: state.recurring.filter(r => r.id !== id) })),
}), { name: 'budgeto-store' }))