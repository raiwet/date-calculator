// The Date Calculator's tests
import fs from 'node:fs/promises';
import vm from 'node:vm';
import { test, expect, toolTests } from './.site/tests/kit/common.mjs';

toolTests({ name: 'Date Calculator' });

const Days = vm.runInNewContext(`${await fs.readFile('../docs/assets/js/days.js', 'utf8')}; Days`);
const span = (...given) => { const found = Days.between(...given); return [found.days, found.weekdays]; };
const added = (...given) => Days.add(...given)?.date;

test('counts the days between dates', () => {
	expect(span('2026-12-21', '2026-12-25')).toEqual([4, 4]);  // Monday to Friday
	expect(span('2026-12-21', '2026-12-25', true)).toEqual([5, 5]);
	expect(span('2026-12-25', '2026-12-28')).toEqual([3, 1]);  // over a weekend
	expect(span('2026-12-26', '2026-12-27', true)).toEqual([2, 0]);  // only a weekend
	expect(span('2026-12-25', '2026-12-25')).toEqual([0, 0]);
	expect(span('2028-02-28', '2028-03-01')[0]).toBe(2);  // a leap year
	expect(span('2026-03-07', '2026-11-02')[0]).toBe(240);  // clocks change twice
	expect(span('1960-01-01', '1960-12-31', true)).toEqual([366, 261]);  // before 1970
});

test('weekdays match counting them one at a time', () => {
	for (let i = 0; i < 60; i++) {
		const from = Days.add('1969-12-01', i * 11, 'days').date, to = Days.add(from, i, 'days').date;
		let counted = 0;
		for (let day = 1; day <= i; day++) if (![0, 6].includes(Days.weekday(Days.add(from, day, 'days').date))) counted++;
		expect(Days.between(from, to).weekdays, `${from} to ${to}`).toBe(counted);
	}
});

test('breaks a span into years, months and days', () => {
	const parts = (...given) => { const found = Days.between(...given); return [found.years, found.months, found.monthDays]; };
	expect(parts('2025-01-15', '2026-12-25')).toEqual([1, 11, 10]);
	expect(parts('2027-01-31', '2027-02-28')).toEqual([0, 1, 0]);
	expect(parts('2027-01-31', '2027-03-01')).toEqual([0, 1, 1]);
	expect(parts('2026-01-01', '2026-12-31', true)).toEqual([1, 0, 0]);
	expect(Days.between('2026-12-25', '2026-12-21')).toMatchObject({ swapped: true, days: 4 });
});

test('adds and takes away days, weeks and months', () => {
	expect(added('2026-12-23', 90, 'days')).toBe('2027-03-23');
	expect(added('2026-12-23', -2, 'weeks')).toBe('2026-12-09');
	expect(added('2027-01-31', 1, 'months')).toBe('2027-02-28');
	expect(added('2028-01-31', 1, 'months')).toBe('2028-02-29');
	expect(added('2026-03-15', -15, 'months')).toBe('2024-12-15');
	expect(Days.add('2027-01-31', 1, 'months').shortened).toBe(true);
	expect(added('9999-12-31', 1, 'days')).toBeUndefined();
	expect(added('0001-01-01', -1, 'months')).toBeUndefined();
});

test('shows the days between two dates, and only weekdays when asked', async ({ page }) => {
	await page.goto('./');
	await expect(page.locator('#between-status')).toHaveText('Pick both dates.');
	await page.fill('#from', '2026-12-21');
	await page.fill('#to', '2026-12-28');
	await expect(page.locator('#between-main')).toHaveText('7 days');
	await page.check('#weekdays-only');
	await expect(page.locator('#between-main')).toHaveText('5 weekdays');
	await page.fill('#to', '2026-12-22');
	await expect(page.locator('#between-main')).toHaveText('1 weekday');
});

test('shows a date plus or minus some time', async ({ page }) => {
	await page.goto('./');
	await page.click('label:has([value="add"])');
	await page.fill('#start', '2027-01-31');
	await page.fill('#amount', '1');
	await page.click('label:has([value="months"])');
	await expect(page.locator('#added-date')).toHaveText('2027-02-28');
	await expect(page.locator('#added-weekday')).toHaveText('Sunday');
	await expect(page.locator('#added-note')).toContainText('no day 31');
	await page.click('label:has([value="before"])');
	await expect(page.locator('#added-date')).toHaveText('2026-12-31');
	await page.fill('#amount', 'soon');
	await expect(page.locator('#added-result')).toBeHidden();
	await expect(page.locator('#added-status')).toContainText('whole number');
});

test('keeps the countdown, and the tab, for next time', async ({ page }) => {
	await page.clock.setFixedTime(new Date('2026-12-23T21:00:00'));
	await page.goto('./');
	await page.click('label:has([value="countdown"])');
	await page.fill('#target', '2026-12-25');
	await page.fill('#target-name', 'Christmas');
	await expect(page.locator('#countdown-main')).toHaveText('2 days to go');
	await page.reload();
	await expect(page.locator('#view-countdown')).toBeVisible();
	await expect(page.locator('#countdown-name')).toHaveText('Christmas');
	await expect(page.locator('#countdown-main')).toHaveText('2 days to go');
	await page.fill('#target', '2026-12-23');
	await expect(page.locator('#countdown-main')).toHaveText('Today');
	await page.fill('#target', '2026-12-22');
	await expect(page.locator('#countdown-main')).toHaveText('1 day ago');
});

test('on a phone, nothing is wider than the screen', async ({ page }) => {
	await page.setViewportSize({ width: 360, height: 740 });
	await page.goto('./');
	await page.fill('#to', '2099-01-01');
	for (const view of ['between', 'add', 'countdown']) {
		await page.click(`label:has([value="${view}"])`);
		expect(await page.evaluate(() => document.documentElement.scrollWidth), view).toBeLessThanOrEqual(360);
		expect(await page.evaluate(() => [...document.querySelectorAll('.views span')].filter(tab => tab.scrollWidth > tab.clientWidth || tab.clientHeight > 44).length), 'tabs on one line').toBe(0);
	}
});
