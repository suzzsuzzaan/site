import { lazy, Suspense, useEffect, useState } from 'react'
import { BrowserRouter, NavLink, Route, Routes } from 'react-router-dom'
import { Moon, Sun, PieChart, LineChart, Wallet, Settings, Plus, Search } from 'lucide-react'
import './index.css'

const Dashboard = lazy(() => import('./pages/Dashboard'))
const Transactions = lazy(() => import('./pages/Transactions'))
const Budgets = lazy(() => import('./pages/Budgets'))
const SettingsPage = lazy(() => import('./pages/SettingsPage'))

function useDarkMode() {
	const [isDark, setIsDark] = useState<boolean>(() => {
		if (typeof window === 'undefined') return false
		return localStorage.getItem('theme') === 'dark' || (
			!localStorage.getItem('theme') && window.matchMedia('(prefers-color-scheme: dark)').matches
		)
	})
	useEffect(() => {
		const root = document.documentElement
		if (isDark) {
			root.classList.add('dark')
			localStorage.setItem('theme', 'dark')
		} else {
			root.classList.remove('dark')
			localStorage.setItem('theme', 'light')
		}
	}, [isDark])
	return { isDark, setIsDark }
}

function AppShell() {
	const { isDark, setIsDark } = useDarkMode()

	return (
		<div className="h-full grid grid-rows-[auto,1fr,auto] bg-gradient-to-b from-primary-50 to-white dark:from-gray-900 dark:to-gray-950">
			<header className="container-px py-4 flex items-center justify-between">
				<div className="flex items-center gap-2">
					<span className="text-2xl">💸</span>
					<h1 className="text-xl font-bold tracking-tight">Budgeto</h1>
				</div>
				<div className="flex items-center gap-2">
					<button aria-label="Recherche" className="btn btn-ghost">
						<Search className="h-5 w-5" />
					</button>
					<button aria-label="Basculer thème" onClick={() => setIsDark(!isDark)} className="btn btn-ghost">
						{isDark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
					</button>
				</div>
			</header>

			<main className="container-px pb-20">
				<Suspense fallback={<div className="text-center py-10">Chargement…</div>}>
					<Routes>
						<Route path="/" element={<Dashboard />} />
						<Route path="/transactions" element={<Transactions />} />
						<Route path="/budgets" element={<Budgets />} />
						<Route path="/settings" element={<SettingsPage />} />
					</Routes>
				</Suspense>
			</main>

			<nav className="fixed bottom-3 left-1/2 -translate-x-1/2 z-50">
				<div className="card flex items-center gap-3 px-4 py-2">
					<TabLink to="/" icon={<PieChart className="h-5 w-5" />} label="Tableau" />
					<TabLink to="/transactions" icon={<Wallet className="h-5 w-5" />} label="Mouvements" />
					<QuickAddButton />
					<TabLink to="/budgets" icon={<LineChart className="h-5 w-5" />} label="Budgets" />
					<TabLink to="/settings" icon={<Settings className="h-5 w-5" />} label="Réglages" />
				</div>
			</nav>
		</div>
	)
}

function TabLink({ to, icon, label }: { to: string; icon: React.ReactNode; label: string }) {
	return (
		<NavLink
			to={to}
			className={({ isActive }) => `flex items-center gap-1 px-3 py-2 rounded-lg text-sm transition-colors ${isActive ? 'text-primary-600 bg-primary-600/10' : 'text-gray-500 hover:text-gray-900 dark:hover:text-gray-100'}`}
			end
		>
			<span>{icon}</span>
			<span className="hidden sm:block">{label}</span>
		</NavLink>
	)
}

function QuickAddButton() {
	return (
		<button className="btn btn-primary rounded-full h-12 w-12 p-0 flex items-center justify-center" aria-label="Ajouter">
			<Plus className="h-6 w-6" />
		</button>
	)
}

export default function App() {
	return (
		<BrowserRouter>
			<AppShell />
		</BrowserRouter>
	)
}
