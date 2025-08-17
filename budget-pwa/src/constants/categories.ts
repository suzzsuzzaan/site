export type CategoryKey = string

export const CATEGORIES: { key: CategoryKey; label: string; color: string }[] = [
	{ key: 'income', label: 'Revenu 💼', color: '#10b981' },
	{ key: 'housing', label: 'Logement 🏠', color: '#6366f1' },
	{ key: 'food', label: 'Alimentation 🥗', color: '#f59e0b' },
	{ key: 'transport', label: 'Transport 🚗', color: '#06b6d4' },
	{ key: 'leisure', label: 'Loisirs 🎮', color: '#ef4444' },
	{ key: 'subscriptions', label: 'Abonnements 📺', color: '#8b5cf6' },
	{ key: 'travel', label: 'Voyages ✈️', color: '#f97316' },
	{ key: 'other', label: 'Autre 🧩', color: '#64748b' },
]

export const findCategoryLabel = (key: CategoryKey) => CATEGORIES.find(c => c.key === key)?.label ?? key
export const findCategoryColor = (key: CategoryKey) => CATEGORIES.find(c => c.key === key)?.color ?? '#64748b'