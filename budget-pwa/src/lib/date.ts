import { endOfDay, endOfMonth, endOfWeek, endOfYear, format, startOfDay, startOfMonth, startOfWeek, startOfYear } from 'date-fns'
import { fr } from 'date-fns/locale'

export type Period = 'day' | 'week' | 'month' | 'year'

export function startOfPeriod(date: Date, period: Period) {
	switch (period) {
		case 'day': return startOfDay(date)
		case 'week': return startOfWeek(date, { weekStartsOn: 1 })
		case 'month': return startOfMonth(date)
		case 'year': return startOfYear(date)
	}
}

export function endOfPeriod(date: Date, period: Period) {
	switch (period) {
		case 'day': return endOfDay(date)
		case 'week': return endOfWeek(date, { weekStartsOn: 1 })
		case 'month': return endOfMonth(date)
		case 'year': return endOfYear(date)
	}
}

export function isWithin(dateISO: string, start: Date, end: Date) {
	const d = new Date(dateISO + 'T00:00:00')
	return d >= start && d <= end
}

export function formatMonthDay(dateISO: string) {
	return format(new Date(dateISO + 'T00:00:00'), 'dd MMM', { locale: fr })
}

export function formatCurrency(amount: number) {
	return new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(amount)
}