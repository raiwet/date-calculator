// ═════════════════════════════════════════════
// The counting. Nothing in this part touches the page.
// Dates are text, yyyy-mm-dd. A day is a whole number here (days since 1970-01-01),
// so clocks going forward or back can't make a day too long or too short.
// ═════════════════════════════════════════════
const Days = (function () {
	const DAY = 86400000;
	const pad = (number, length = 2) => String(number).padStart(length, '0');

	function toNumber(date) {
		const [, year, month, day] = date.match(/^(\d{4})-(\d{2})-(\d{2})$/).map(Number);
		return new Date(0).setUTCFullYear(year, month - 1, day) / DAY;  // not Date.UTC, which reads the year 26 as 1926
	}
	function toDate(number) {
		const d = new Date(number * DAY);
		return `${pad(d.getUTCFullYear(), 4)}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;
	}
	const weekday = date => new Date(toNumber(date) * DAY).getUTCDay();  // 0 is Sunday

	const addDays = (date, days) => toDate(toNumber(date) + days);
	// The same day of another month, or that month's last day if it's shorter (January 31 and a month is February 28)
	function addMonths(date, months) {
		const [year, month, day] = date.split('-').map(Number), total = year * 12 + month - 1 + months;
		const newYear = Math.floor(total / 12), newMonth = total - newYear * 12;
		const last = new Date(new Date(0).setUTCFullYear(newYear, newMonth + 1, 0)).getUTCDate();
		return `${pad(newYear, 4)}-${pad(newMonth + 1)}-${pad(Math.min(day, last))}`;
	}

	// { date, shortened: the month was too short for that day }, or null if it's outside the years 1 to 9999
	function add(date, amount, unit) {
		const number = toNumber(date), days = unit === 'weeks' ? amount * 7 : amount;
		if (unit === 'months') {
			const year = Math.floor((+date.slice(0, 4) * 12 + +date.slice(5, 7) - 1 + amount) / 12);
			if (year < 1 || year > 9999) return null;
			const found = addMonths(date, amount);
			return { date: found, shortened: found.slice(8) !== date.slice(8) };
		}
		if (number + days < toNumber('0001-01-01') || number + days > toNumber('9999-12-31')) return null;
		return { date: toDate(number + days), shortened: false };
	}

	// Mondays to Fridays among the days after the first number, up to and including the last
	function weekdays(first, last) {
		// Up to and including this day, counted from Sunday 1969-12-28
		const upTo = number => { const since = number + 4, weeks = Math.floor(since / 7); return weeks * 5 + Math.min(since - weeks * 7, 5); };
		return upTo(last) - upTo(first);
	}

	// How far apart two dates are. The first day isn't counted unless countFirst says so.
	function between(from, to, countFirst = false) {
		const swapped = from > to;
		if (swapped) [from, to] = [to, from];
		const end = toNumber(to), start = toNumber(from) - (countFirst ? 1 : 0), days = end - start;
		// Whole months first, then the days left over
		const begin = toDate(start);
		let months = (+to.slice(0, 4) - +begin.slice(0, 4)) * 12 + +to.slice(5, 7) - +begin.slice(5, 7);
		if (addMonths(begin, months) > to) months--;
		return {
			swapped, days,
			weekdays: weekdays(start, end),
			weeks: Math.floor(days / 7), weekDays: days % 7,
			years: Math.floor(months / 12), months: months % 12, monthDays: end - toNumber(addMonths(begin, months)),
		};
	}

	return { add, between, weekday };
})();
