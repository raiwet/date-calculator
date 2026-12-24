(function () {
	const STORAGE_KEY = 'date-calculator';  // the countdown: { name, date }
	const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
	const $ = id => document.getElementById(id);
	const count = (number, word) => `${number.toLocaleString('en-CA')} ${word}${number === 1 ? '' : 's'}`;
	// "1 year, 2 months, 3 days", leaving out what's zero
	const list = (...parts) => parts.filter(([number]) => number).map(([number, word]) => count(number, word)).join(', ') || '0 days';
	const picked = name => document.querySelector(`[name="${name}"]:checked`).value;
	const weekdayName = date => WEEKDAYS[Days.weekday(date)];
	function today() {
		const now = new Date();
		return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
	}

	// ── Between two dates ────────────────────────
	function showBetween() {
		const from = $('from').value, to = $('to').value, ready = !!(from && to);
		$('between-result').hidden = !ready;
		$('between-status').textContent = ready ? '' : 'Pick both dates.';
		if (!ready) return;
		const span = Days.between(from, to, $('count-first').checked), onlyWeekdays = $('weekdays-only').checked;
		$('between-main').textContent = count(onlyWeekdays ? span.weekdays : span.days, onlyWeekdays ? 'weekday' : 'day');
		$('between-other-label').textContent = onlyWeekdays ? 'Every day' : 'Weekdays';
		$('between-other').textContent = count(onlyWeekdays ? span.days : span.weekdays, onlyWeekdays ? 'day' : 'weekday');
		$('between-weeks').textContent = list([span.weeks, 'week'], [span.weekDays, 'day']);
		$('between-months').textContent = list([span.years, 'year'], [span.months, 'month'], [span.monthDays, 'day']);
		$('between-dates').textContent = span.swapped
			? `${weekdayName(to)} back to ${weekdayName(from)}. The second date is the earlier one.`
			: `${weekdayName(from)} to ${weekdayName(to)}.`;
	}

	// ── A date plus or minus some time ───────────
	function showAdded() {
		const start = $('start').value, typed = $('amount').value.trim(), amount = Number(typed);
		$('added-result').hidden = true;
		if (!start || !typed) { $('added-status').textContent = start ? 'Type how many.' : 'Pick a date to start from.'; return; }
		if (!/^\d{1,7}$/.test(typed)) { $('added-status').textContent = 'Use a whole number, like 90.'; return; }
		const unit = picked('unit'), found = Days.add(start, picked('direction') === 'before' ? -amount : amount, unit);
		if (!found) { $('added-status').textContent = 'That goes past the years a calendar can show.'; return; }
		$('added-status').textContent = '';
		$('added-result').hidden = false;
		$('added-date').textContent = found.date;
		$('added-weekday').textContent = weekdayName(found.date);
		$('added-note').textContent = found.shortened ? `That month has no day ${+start.slice(8)}, so this is its last day.` : '';
		$('added-copy').textContent = 'Copy';
	}

	// ── A countdown ──────────────────────────────
	function showCountdown() {
		const date = $('target').value, name = $('target-name').value.trim();
		$('countdown-result').hidden = !date;
		$('countdown-status').textContent = date ? '' : 'Pick the date to count down to.';
		if (!date) return;
		const now = today(), span = Days.between(now, date);
		$('countdown-name').textContent = name || date;
		$('countdown-main').textContent = date === now ? 'Today' : count(span.days, 'day') + (span.swapped ? ' ago' : ' to go');
		$('countdown-date').textContent = `${weekdayName(date)}, ${date}`;
		$('countdown-more').hidden = date === now;
		$('countdown-weekdays').textContent = count(span.weekdays, 'weekday');
		$('countdown-weeks').textContent = list([span.weeks, 'week'], [span.weekDays, 'day']);
		$('countdown-months').textContent = list([span.years, 'year'], [span.months, 'month'], [span.monthDays, 'day']);
	}
	function keepCountdown() {
		const kept = { v: 1, name: $('target-name').value.trim(), date: $('target').value };
		try {
			if (kept.name || kept.date) localStorage.setItem(STORAGE_KEY, JSON.stringify(kept)); else localStorage.removeItem(STORAGE_KEY);
		} catch (e) {}  // storage turned off: it still counts, it just isn't kept
		showCountdown();
	}

	// ── The page ─────────────────────────────────
	const showView = () => ['between', 'add', 'countdown'].forEach(view => { $('view-' + view).hidden = view !== picked('view'); });
	document.querySelectorAll('[name="view"]').forEach(choice => choice.addEventListener('change', showView));
	for (const [view, show] of [['between', showBetween], ['add', showAdded], ['countdown', keepCountdown]]) $('view-' + view).addEventListener('input', show);
	$('added-copy').addEventListener('click', async () => {
		try {
			await navigator.clipboard.writeText($('added-date').textContent);
			$('added-copy').textContent = 'Copied';
		} catch (e) {
			getSelection().selectAllChildren($('added-date'));
			$('added-copy').textContent = 'Select and copy';
		}
		setTimeout(() => { $('added-copy').textContent = 'Copy'; }, 1500);
	});

	$('from').value = $('start').value = today();
	try {
		const kept = JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
		$('target-name').value = kept.name || '';
		$('target').value = kept.date || '';
	} catch (e) {}
	const showAll = () => { showBetween(); showAdded(); showCountdown(); };
	showView();
	showAll();
	document.addEventListener('visibilitychange', () => { if (!document.hidden) showCountdown(); });  // left open overnight: a day less
})();
