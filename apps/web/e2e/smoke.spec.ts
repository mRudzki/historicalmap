import { expect, test } from '@playwright/test';

const thisYear = String(new Date().getFullYear());
const setYear = async (page: import('@playwright/test').Page, y: string) => {
  await page.locator('#year-input').fill(y);
  await page.locator('#year-input').press('Enter');
  await expect(page.locator('#year-label')).toHaveText(y);
};

test('click shows the polity, the year input changes the year', async ({ page }) => {
  await page.goto('/?lat=45&lng=2&zoom=5');
  await expect(page.locator('#year-label')).toHaveText(thisYear);

  // Tiles must actually render (a dead worker still lets the API-backed panel work)
  await page.waitForFunction(
    () => (window as any).__map.queryRenderedFeatures({ layers: ['fallback-fill', 'polity-fill'] }).length > 0,
  );

  const canvas = page.locator('#map canvas');
  const box = (await canvas.boundingBox())!;
  const center = { x: box.width / 2, y: box.height / 2 };

  // now: lon 2 is inside Kingdom B (HB, open-ended, lon 0..8)
  await canvas.click({ position: center });
  await expect(page.locator('#panel')).toContainText('Kingdom B');

  // 1000: lon 2 is inside Kingdom A only
  await setYear(page, '1000');
  await canvas.click({ position: center });
  await expect(page.locator('#panel')).toContainText('Kingdom A');
});

test('shows a message instead of a blank page when the API is down', async ({ page }) => {
  await page.route('**/range', (route) => route.abort());
  await page.goto('/');
  await expect(page.locator('#year-label')).toContainText('Could not reach the server');
});

test('recovers by itself when the API comes back after a failed start', async ({ page }) => {
  let calls = 0;
  await page.route('**/range', (route) => (calls++ < 2 ? route.abort() : route.continue()));
  await page.goto('/');
  await expect(page.locator('#year-label')).toContainText('Could not reach the server');
  await expect(page.locator('#year-label')).toHaveText(thisYear, { timeout: 20000 });
  await page.waitForFunction(() => (window as any).__map);
});

test('HB border lines are drawn below the opaque OHM fill', async ({ page }) => {
  await page.goto('/');
  await page.waitForFunction(() => (window as any).__map?.getStyle().layers.length);
  const order: string[] = await page.evaluate(() =>
    (window as any).__map.getStyle().layers.map((l: { id: string }) => l.id),
  );
  const at = (id: string) => order.indexOf(id);
  expect(at('fallback-fill')).toBeLessThan(at('fallback-line-precise'));
  expect(at('fallback-line-precise')).toBeLessThan(at('polity-fill'));
  expect(at('fallback-line-approx')).toBeLessThan(at('polity-fill'));
  expect(at('polity-fill')).toBeLessThan(at('polities-line-precise'));
});

test('the Regions checkbox works in pin mode too', async ({ page }) => {
  await page.goto('/?lat=44&lng=2&zoom=5');
  await page.getByRole('button', { name: 'Pin' }).click();
  await expect(page.locator('#regions')).toBeVisible();

  const canvas = page.locator('#map canvas');
  const box = (await canvas.boundingBox())!;
  await canvas.click({ position: { x: box.width / 2, y: box.height / 2 } });
  await expect(page.locator('#panel')).toContainText('Realm X');
  await expect(page.locator('#panel')).not.toContainText('Region R');

  await page.locator('#regions').check(); // refetches the history of the pinned place
  await expect(page.locator('#panel')).toContainText('Region R');
  await page.locator('#regions').uncheck();
  await expect(page.locator('#panel')).not.toContainText('Region R');
});

test('pin mode: coordinates can be typed, and clicking the map fills them in', async ({ page }) => {
  await page.goto('/?lat=44&lng=2&zoom=3');
  await expect(page.locator('#coords')).toBeHidden();
  await page.getByRole('button', { name: 'Pin' }).click();
  await expect(page.locator('#coords')).toBeVisible();

  const input = page.locator('#coords-input');
  await input.fill('44, 2');
  await input.press('Enter');
  await expect(page.locator('.maplibregl-marker')).toBeVisible();
  await expect(page.locator('#panel')).toContainText('Realm X');
  await expect(page.locator('#coords-error')).toBeHidden();

  await input.fill('not coordinates');
  await input.press('Enter');
  await expect(page.locator('#coords-error')).toContainText('Enter coordinates like');
  await expect(page.locator('#panel')).toContainText('Realm X'); // nothing changed

  // the map was flown to the place; a click next to the pin writes that position into the field
  await expect.poll(() => page.evaluate(() => (window as any).__map.getZoom())).toBeGreaterThanOrEqual(5);
  await page.waitForTimeout(1500);
  const canvas = page.locator('#map canvas');
  const box = (await canvas.boundingBox())!;
  await canvas.click({ position: { x: box.width / 2 + 40, y: box.height / 2 } }); // the pin itself covers the centre
  await expect(input).toHaveValue(/^4[34]\.\d{4}, [1-4]\.\d{4}$/);
  await expect(page.locator('#coords-error')).toBeHidden();
});

test('pin mode: rewind steps back through what a place belonged to, loading it page by page', async ({ page }) => {
  const historyCalls: string[] = [];
  page.on('request', (r) => {
    if (new URL(r.url()).pathname.endsWith('/history')) historyCalls.push(new URL(r.url()).search);
  });

  await page.goto('/?lat=44&lng=2&zoom=5');
  await page.getByRole('button', { name: 'Pin' }).click();
  await page.locator('#coords-input').fill('44, 2');
  await page.locator('#coords-input').press('Enter');

  const current = page.locator('#rewind-current');
  const position = page.locator('#rewind-position');
  // newest period first
  await expect(current).toContainText('Kingdom B');
  await expect(position).toHaveText('1 / 4');

  // paging: a small first page, the rest is fetched in the background
  await expect.poll(() => historyCalls.length).toBeGreaterThanOrEqual(2);
  expect(historyCalls[0]).toMatch(/limit=3/);
  expect(historyCalls[0]).toMatch(/offset=0/);
  expect(historyCalls[1]).toMatch(/offset=3/);

  const older = page.getByRole('button', { name: 'Older period' });
  const newer = page.getByRole('button', { name: 'Newer period' });
  await expect(newer).toBeDisabled();

  await older.click();
  await expect(current).toContainText('Kingdom A');
  await expect(current).toContainText('1081');
  await expect(position).toHaveText('2 / 4');
  // the map follows: tiles are requested for a year inside that period
  await expect
    .poll(() => page.evaluate(() => (window as any).__map.getSource('polities').tiles[0]))
    .toMatch(/year=1081/);
  // the current period gets a high-contrast outline (the synced background has the same colour) in the rewind view only
  await expect
    .poll(() => page.evaluate(() => (window as any).__map.getLayoutProperty('history-current', 'visibility')))
    .toBe('visible');
  // the contour of the current period is drawn
  await page.waitForFunction(
    () => (window as any).__map.queryRenderedFeatures({ layers: ['history-line'] }).length > 0,
  );

  await older.click();
  await expect(current).toContainText('Realm X');
  await older.click();
  await expect(current).toContainText('Kingdom A');
  await expect(current).toContainText('1000');
  await expect(position).toHaveText('4 / 4');
  await expect(older).toBeDisabled();

  await newer.click();
  await expect(current).toContainText('Realm X');

  // clicking an entry of the list jumps to it
  await page.locator('#rewind-list li', { hasText: 'Kingdom B' }).click();
  await expect(position).toHaveText('1 / 4');

  // "All" shows every polity at once, the old way; back to rewind afterwards
  await page.getByRole('button', { name: 'All' }).click();
  await expect(page.locator('#panel')).toContainText('Kingdom A');
  await expect(page.locator('#rewind-current')).toHaveCount(0);
  await expect
    .poll(() => page.evaluate(() => (window as any).__map.getLayoutProperty('history-current', 'visibility')))
    .toBe('none');
  await page.getByRole('button', { name: 'Rewind' }).click();
  await expect(current).toContainText('Kingdom B');
});

test('pin mode: play steps back automatically and pause stops it', async ({ page }) => {
  await page.goto('/?lat=44&lng=2&zoom=5');
  await page.getByRole('button', { name: 'Pin' }).click();
  await page.locator('#coords-input').fill('44, 2');
  await page.locator('#coords-input').press('Enter');
  await expect(page.locator('#rewind-current')).toContainText('Kingdom B');

  await page.getByRole('button', { name: 'Play' }).click();
  await expect(page.locator('#rewind-position')).not.toHaveText('1 / 4', { timeout: 8000 });
  await page.getByRole('button', { name: 'Pause' }).click();
  const frozen = await page.locator('#rewind-position').innerText();
  await page.waitForTimeout(2500);
  await expect(page.locator('#rewind-position')).toHaveText(frozen);
});

test('pin mode drops a pin and outlines every polity that ever held the place', async ({ page }) => {
  await page.goto('/?lat=45&lng=7&zoom=5');
  await page.waitForFunction(
    () => (window as any).__map.queryRenderedFeatures({ layers: ['fallback-fill', 'polity-fill'] }).length > 0,
  );
  await page.getByRole('button', { name: 'Pin' }).click();
  await expect(page.locator('#slider')).toBeHidden();

  const canvas = page.locator('#map canvas');
  const box = (await canvas.boundingBox())!;
  await canvas.click({ position: { x: box.width / 2, y: box.height / 2 } });

  await expect(page.locator('.maplibregl-marker')).toBeVisible();
  await page.waitForFunction(
    () => (window as any).__map.queryRenderedFeatures({ layers: ['history-line'] }).length > 0,
  );
  await expect(page.locator('#panel')).toContainText('Kingdom A');
  await expect(page.locator('#panel')).toContainText('Kingdom B');

  await page.getByRole('button', { name: 'Year' }).click();
  await expect(page.locator('.maplibregl-marker')).toHaveCount(0);
  await expect(page.locator('#slider')).toBeVisible();
});

test('OHM data wins, HB fills gaps and is marked approximate, regions are optional', async ({ page }) => {
  await page.goto('/?lat=44&lng=2&zoom=5');
  const canvas = page.locator('#map canvas');
  const box = (await canvas.boundingBox())!;
  const center = { x: box.width / 2, y: box.height / 2 };

  await setYear(page, '1060');
  await canvas.click({ position: center });
  await expect(page.locator('#panel')).toContainText('Realm X');
  await expect(page.locator('#panel')).not.toContainText('Region R');

  await page.locator('#regions').check();
  await canvas.click({ position: center });
  await expect(page.locator('#panel')).toContainText('Region R');

  await setYear(page, '1090');
  await canvas.click({ position: center });
  await expect(page.locator('#panel')).toContainText('Kingdom A');
  await expect(page.locator('#panel')).toContainText('(approximate)');
});

test('typing an invalid year keeps the map working', async ({ page }) => {
  await page.goto('/');
  await page.locator('#year-input').fill('99999');
  await page.locator('#year-input').press('Enter');
  await expect(page.locator('#year-label')).toHaveText(thisYear);
  await page.locator('#year-input').fill(''); // a number input cannot hold letters; empty is the invalid case
  await page.locator('#year-input').press('Enter');
  await expect(page.locator('#year-label')).toHaveText(thisYear);
  await expect(page.locator('#map canvas')).toBeVisible();
});

test('the about page is linked from the map and crawlable', async ({ page }) => {
  await page.goto('/');
  // the map page carries a heading and structured data for search engines
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('World history map: historical borders by year');
  const appLd = JSON.parse((await page.locator('script[type="application/ld+json"]').textContent())!);
  expect(appLd['@graph'].map((n: { '@type': string }) => n['@type'])).toContain('WebApplication');
  await page.getByRole('link', { name: 'About', exact: true }).click();
  await expect(page).toHaveURL(/\/about$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('About HistoryMaps: the history of the world in maps');
  await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href', 'https://historymaps.world/about');
  await expect(page.locator('meta[name=description]')).toHaveAttribute('content', /historical borders/);
  await expect(page.locator('main')).toContainText('OpenHistoricalMap');
});

test('legal pages are linked from the map and identify the operator', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('link', { name: 'GitHub' })).toHaveAttribute(
    'href',
    'https://github.com/mRudzki/historicalmap',
  );

  await expect(page.getByRole('link', { name: 'About the author' })).toHaveAttribute('href', '/legal.html#about');

  await page.getByRole('link', { name: 'Privacy policy' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Privacy Policy');
  const main = page.locator('main');
  await expect(main).toContainText('Michał Rudzki');
  await expect(main).toContainText('ul. Henryka Sienkiewicza 49, 42-600 Tarnowskie Góry, Poland');
  await expect(main).toContainText('6452571170');
  await expect(main).toContainText('does not use cookies');
  await expect(main).toContainText('does not show advertising');
  await expect(main).not.toContainText('If advertising or analytics are added');

  await page.getByRole('link', { name: 'Legal notice' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Legal Notice');
  await expect(main).toContainText('ul. Henryka Sienkiewicza 49, 42-600 Tarnowskie Góry, Poland');
  await expect(main).toContainText('GPL-3.0');
  await expect(main).toContainText('OpenHistoricalMap');
  await expect(main).toContainText('CC0');
  await expect(main).toContainText('free of charge');
  await expect(main).toContainText('no advertising');
  await expect(main).toContainText('Natural Earth');

  // about the author: hobby project, personal profiles and the business site for doctors
  const about = page.locator('#about');
  await expect(about).toContainText('hobby project');
  await expect(about.getByRole('link', { name: 'GitHub' })).toHaveAttribute('href', 'https://github.com/mRudzki');
  await expect(about.getByRole('link', { name: 'LinkedIn' })).toHaveAttribute('href', /^https:\/\/www\.linkedin\.com\/in\//);
  await expect(about.getByRole('link', { name: 'mediqcare.pl' })).toHaveAttribute('href', 'https://mediqcare.pl');
  await expect(about).toContainText('doctors');
  await expect(main).toContainText('Historical Basemaps');

  await page.getByRole('link', { name: 'Back to the map' }).click();
  await expect(page.locator('#map')).toBeVisible();
});

test('known world: fogs what a people did not know, by year, with sources', async ({ page }) => {
  await page.goto('/?lat=35&lng=60&zoom=2');
  await page.locator('#mode-known').click();
  // the default year (today) would show a fully known world: the mode starts in 1500
  await expect(page.locator('#year-label')).toHaveText('1500');
  await expect(page.locator('#panel h2')).toHaveText('The known world in 1500');
  await expect(page.locator('#known-snapshot')).toContainText('Dias, da Gama, Columbus');
  await expect(page.locator('#panel .known-sources a').first()).toHaveAttribute('href', /^https:\/\//);
  const fog = () => page.evaluate(() => (window as any).__map.querySourceFeatures('known-world').length);
  await expect.poll(fog).toBeGreaterThan(0);

  // the slider reaches back before the borders data starts, to the first people
  await expect(page.locator('#year-input')).toHaveAttribute('min', '-298000');
  await page.locator('#known-viewpoint').selectOption('china');
  await page.locator('#year-input').fill('-100');
  await page.locator('#year-input').press('Enter');
  await expect(page.locator('#known-snapshot')).toContainText('Zhang Qian');

  // a click picks the people living closest to the place (Rome, in antiquity)
  await page.goto('/?mode=known&year=150&lat=41.9&lng=12.5&zoom=4');
  await expect(page.locator('#panel h2')).toHaveText('The known world in 150');
  const canvas = page.locator('#map canvas');
  const box = (await canvas.boundingBox())!;
  await canvas.click({ position: { x: box.width / 2, y: box.height / 2 } });
  await expect(page.locator('#known-viewpoint')).toHaveValue('greco-roman');
  await expect(page.locator('#known-snapshot')).toContainText("Ptolemy's Geography");

  // back in year mode the slider starts where the borders data does again
  await page.locator('#mode-year').click();
  await expect(page.locator('#year-input')).not.toHaveAttribute('min', '-298000');
  // 150 is before the fixtures' borders data: Year mode keeps the year and shows deep time instead
  await expect(page.locator('#year-label')).toHaveText('150');
  await expect(page.locator('#panel')).toContainText('There are no borders on the map before');
  await page.locator('#year-input').fill('1060');
  await page.locator('#year-input').press('Enter');
  await expect(page.locator('#panel')).toBeHidden();
});

test('deep time: before the borders data the map shows what happened, with sources', async ({ page }) => {
  await page.goto('/?lat=21&lng=-89&zoom=3');
  await page.waitForFunction(() => (window as any).__map.isStyleLoaded());
  // the year slider reaches back to the Big Bang
  await expect(page.locator('#year-input')).toHaveAttribute('min', '-13786998000');
  await page.locator('#year-input').fill('-66000000');
  await page.locator('#year-input').press('Enter');
  await expect(page.locator('#year-label')).toHaveText('66 million years ago');
  await expect(page.locator('#panel')).toContainText('Cretaceous period');
  await expect(page.locator('#panel .deep-events li.current')).toContainText('Chicxulub');
  await expect(page.locator('.deep-marker.current')).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute('data-era', 'prehistory');
  const visibility = () => page.evaluate(() => (window as any).__map.getLayoutProperty('polity-fill', 'visibility'));
  await expect.poll(visibility).toBe('none');
  // back in history the borders return and the deep-time panel goes away
  await page.locator('#year-input').fill('1500');
  await page.locator('#year-input').press('Enter');
  await expect.poll(visibility).toBe('visible');
  await expect(page.locator('.deep-marker')).toHaveCount(0);
  await expect(page.locator('#panel')).toBeHidden();
});

test('space: zooming out leads from the globe to the planets, each with a description', async ({ page }) => {
  await page.goto('/?lat=45&lng=12&zoom=1');
  await page.waitForFunction(() => (window as any).__map.isStyleLoaded());
  await page.getByRole('button', { name: 'Zoom out to space' }).click();
  await expect(page.locator('#space')).toBeVisible();
  await expect(page.locator('#map')).toBeHidden();
  await expect(page.locator('#panel h2').first()).toHaveText('The Solar System');
  await page.locator('.space-visible button', { hasText: 'Jupiter' }).click();
  await expect(page.locator('#space-object')).toContainText('Galileo');
  await page.locator('.space-close').click();
  await expect(page.locator('#space-object')).toHaveCount(0);

  // dragging moves the view; the recentre button glides back
  const centre = () => page.evaluate(() => (window as any).__space.pan[0]);
  const box = (await page.locator('#space').boundingBox())!;
  await page.mouse.move(box.width * 0.7, box.height * 0.5);
  await page.mouse.down();
  await page.mouse.move(box.width * 0.5, box.height * 0.5, { steps: 5 });
  await page.mouse.up();
  await expect.poll(centre).not.toBe(0);
  await page.getByRole('button', { name: 'Recentre' }).click();
  await expect.poll(centre).toBe(0);

  // Easter egg: the Voyagers fly out from 1977
  await page.locator('#year-input').fill('1980');
  await page.locator('#year-input').press('Enter');
  // clicking Jupiter flew close to it: zoom back out to Saturn, where Voyager 1 is in 1980
  await page.evaluate(() => (window as any).__space.zoomToWidth(8e12));
  await expect(page.locator('.space-visible button', { hasText: 'Voyager 1' })).toBeVisible();
  await page.locator('.space-visible button', { hasText: 'Voyager 1' }).click();
  await expect(page.locator('#space-object')).toContainText('Golden Record');
  await page.locator('.space-close').click();
  await setYear(page, thisYear); // back to today: Known world then starts in 1500
  await page.getByRole('button', { name: 'Recentre' }).click();

  // Known world in space: in 1500 the planets beyond Saturn and the galaxies were not known
  await page.locator('#mode-known').click();
  await expect(page.locator('#panel')).toContainText('What people knew about the universe in 1500');
  await expect(page.locator('#known-snapshot')).toContainText('al-Sufi');
  await expect(page.locator('.space-visible button', { hasText: 'Uranus' })).toHaveCount(0);
  await page.locator('#year-input').fill('1800');
  await page.locator('#year-input').press('Enter');
  await page.locator('#year-input').blur();
  await page.evaluate(() => (window as any).__space.zoomToWidth(2e12));
  await page.keyboard.press('-'); // zoom out to the outer planets
  await page.keyboard.press('-');
  await expect(page.locator('.space-visible button', { hasText: 'Uranus' })).toBeVisible();
  // Galileo drew Neptune as a star in 1612; it was recognised as a planet only in 1846
  await expect(page.locator('.space-visible button', { hasText: 'Neptune' })).toHaveText('Neptune ?');

  await page.getByRole('button', { name: 'Back to Earth' }).click();
  await expect(page.locator('#space')).toBeHidden();
  await expect(page.locator('#map')).toBeVisible();
});

test('space: before the Earth formed, Year mode shows the universe', async ({ page }) => {
  await page.goto('/?year=-10000000000');
  await expect(page.locator('#year-label')).toHaveText('10 billion years ago');
  await expect(page.locator('#space')).toBeVisible();
  await expect(page.locator('#panel')).toContainText('The universe: 10 billion years ago');
  await expect(page.locator('#panel')).toContainText('Gaia-Enceladus');
});
