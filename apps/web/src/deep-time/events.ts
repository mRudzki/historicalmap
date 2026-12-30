// What happened before the borders data starts: from the Big Bang to the first cities, plus the
// milestones of the space age. Dates are the usual textbook values (rounded; many are debated)
// and every event links to a source. "earth" events with a place get a marker on the map.

import { BIG_BANG, PRESENT } from './scale';

export interface Source {
  title: string;
  url: string;
}
export interface DeepEvent {
  year: number;
  title: string;
  note: string;
  scope: 'earth' | 'cosmos';
  lngLat?: [number, number];
  sources: Source[];
}

export const wiki = (title: string): Source => ({
  title: `${title} (Wikipedia)`,
  url: `https://en.wikipedia.org/wiki/${encodeURIComponent(title.replaceAll(' ', '_'))}`,
});

/** A year given as "years ago". */
export const ago = (years: number): number => PRESENT - years;
const bc = (years: number): number => -years;
const MA = 1e6;
const GA = 1e9;

const e = (
  year: number, scope: DeepEvent['scope'], title: string, note: string, sources: Source[], lngLat?: [number, number],
): DeepEvent => ({ year, scope, title, note, sources, ...(lngLat ? { lngLat } : {}) });

export const EVENTS: DeepEvent[] = [
  e(BIG_BANG, 'cosmos', 'The Big Bang',
    'The universe begins hot and dense and starts to expand. Within minutes the first nuclei of hydrogen and helium form.',
    [wiki('Big Bang'), wiki('Big Bang nucleosynthesis')]),
  e(BIG_BANG + 380_000, 'cosmos', 'The universe becomes transparent',
    'Electrons and nuclei combine into atoms and light travels freely for the first time. That light is the cosmic microwave background we still see today.',
    [wiki('Recombination (cosmology)'), wiki('Cosmic microwave background')]),
  e(BIG_BANG + 150 * MA, 'cosmos', 'The first stars',
    'The cosmic dark ages end as gas clouds collapse into the first, huge stars, which forge the first heavy elements.',
    [wiki('Stellar population'), wiki('Chronology of the universe')]),
  e(BIG_BANG + 290 * MA, 'cosmos', 'The oldest galaxy seen so far',
    'The James Webb Space Telescope has seen the galaxy JADES-GS-z14-0 as it was some 290 million years after the Big Bang.',
    [wiki('JADES-GS-z14-0')]),
  e(ago(13.5 * GA), 'cosmos', 'The Milky Way begins to form',
    'The oldest stars of our galaxy, in its halo, are about 13.5 billion years old.',
    [wiki('Milky Way')]),
  e(ago(10 * GA), 'cosmos', 'The Milky Way swallows Gaia-Enceladus',
    'A dwarf galaxy collides with the young Milky Way; its stars still move through the halo on telltale orbits.',
    [wiki('Gaia Sausage')]),
  e(ago(4.568 * GA), 'cosmos', 'The Sun and the planets form',
    'A cloud of gas and dust collapses into the Sun; the rest of the disc clumps into planets, moons and asteroids.',
    [wiki('Formation and evolution of the Solar System')]),
  e(ago(4.54 * GA), 'earth', 'The Earth forms',
    'The Earth grows from colliding planetesimals into a molten planet. The geologic time scale begins: the Hadean eon.',
    [wiki('Age of Earth'), wiki('Hadean')]),
  e(ago(4.51 * GA), 'cosmos', 'The Moon forms',
    'A Mars-sized body, Theia, strikes the young Earth; the debris thrown into orbit gathers into the Moon.',
    [wiki('Giant-impact hypothesis')]),
  e(ago(4.4 * GA), 'earth', 'The oldest crystals',
    'Zircon crystals from the Jack Hills of Western Australia are 4.4 billion years old: oceans may already have existed.',
    [wiki('Jack Hills')], [116.6, -26.1]),
  e(ago(3.7 * GA), 'earth', 'The first traces of life',
    'Rocks at Isua in Greenland hold chemical traces of life; fossil microbial mats (stromatolites) in the Pilbara are 3.48 billion years old.',
    [wiki('Earliest known life forms'), wiki('Stromatolite')], [119.5, -21.2]),
  e(ago(2.4 * GA), 'earth', 'The Great Oxidation Event',
    'Photosynthesising cyanobacteria fill the air with oxygen, rusting the oceans and changing the planet for good.',
    [wiki('Great Oxidation Event')]),
  e(ago(720 * MA), 'earth', 'Snowball Earth',
    'Ice sheets reach the equator, perhaps covering almost the whole planet, twice in the Cryogenian period (720 to 635 million years ago).',
    [wiki('Snowball Earth'), wiki('Cryogenian')]),
  e(ago(575 * MA), 'earth', 'The first large animals',
    'The soft-bodied Ediacaran creatures, such as Charnia, live on the sea floor. They are found at Mistaken Point in Newfoundland and in the Ediacara Hills of Australia.',
    [wiki('Ediacaran biota'), wiki('Mistaken Point Ecological Reserve')], [-53.2, 46.6]),
  e(ago(538.8 * MA), 'earth', 'The Cambrian explosion',
    'Within some 20 million years most groups of animals appear, with shells, eyes and legs. The Burgess Shale in Canada preserves them in detail.',
    [wiki('Cambrian explosion'), wiki('Burgess Shale')], [-116.47, 51.43]),
  e(ago(470 * MA), 'earth', 'Plants move onto land',
    'The first land plants, related to liverworts, start to cover the bare continents.',
    [wiki('Evolutionary history of plants')]),
  e(ago(445 * MA), 'earth', 'The first mass extinction',
    'A short ice age at the end of the Ordovician wipes out some 85% of the species of the seas.',
    [wiki('Late Ordovician mass extinction')]),
  e(ago(375 * MA), 'earth', 'Fish with legs',
    'Tiktaalik, found on Ellesmere Island in the Canadian Arctic, is halfway between fish and four-legged animals.',
    [wiki('Tiktaalik')], [-89.5, 78.4]),
  e(ago(335 * MA), 'earth', 'Pangaea',
    'The continents gather into one supercontinent, Pangaea, surrounded by a single ocean, Panthalassa.',
    [wiki('Pangaea')]),
  e(ago(252 * MA), 'earth', 'The Great Dying',
    'Vast eruptions of the Siberian Traps heat the planet and acidify the oceans: about 90% of all species die out, the worst extinction ever.',
    [wiki('Permian–Triassic extinction event'), wiki('Siberian Traps')], [100, 65]),
  e(ago(231 * MA), 'earth', 'The first dinosaurs',
    'Some of the oldest known dinosaurs, such as Eoraptor and Herrerasaurus, are found at Ischigualasto in Argentina.',
    [wiki('Dinosaur'), wiki('Ischigualasto Formation')], [-67.9, -30.1]),
  e(ago(201 * MA), 'earth', 'Pangaea breaks up',
    'Lava floods along a rift between Africa and the Americas; the Atlantic Ocean begins to open and the dinosaurs take over.',
    [wiki('Triassic–Jurassic extinction event'), wiki('Central Atlantic magmatic province')], [-30, 25]),
  e(ago(150 * MA), 'earth', 'The first birds',
    'Archaeopteryx, a feathered dinosaur from the lagoons of Solnhofen in Bavaria, is the classic link between dinosaurs and birds.',
    [wiki('Archaeopteryx'), wiki('Solnhofen Limestone')], [11, 48.9]),
  e(ago(130 * MA), 'earth', 'Flowers',
    'The first flowering plants appear; within 30 million years they spread across the world.',
    [wiki('Flowering plant')]),
  e(ago(66 * MA), 'earth', 'The asteroid that ended the dinosaurs',
    'A 10 km asteroid strikes Chicxulub on the Yucatán peninsula. Three quarters of all species die out, among them every dinosaur except the birds.',
    [wiki('Chicxulub crater'), wiki('Cretaceous–Paleogene extinction event')], [-89.5, 21.3]),
  e(ago(56 * MA), 'earth', 'A hothouse world',
    'At the Paleocene–Eocene boundary a burst of carbon warms the Earth by 5 to 8 °C; there are palm trees in the Arctic.',
    [wiki('Paleocene–Eocene Thermal Maximum')]),
  e(ago(50 * MA), 'earth', 'India hits Asia',
    'The Indian plate collides with Asia and begins to push up the Himalayas and the Tibetan plateau.',
    [wiki('Himalayas'), wiki('Indian plate')], [86.9, 28]),
  e(ago(34 * MA), 'earth', 'Ice on Antarctica',
    'As the Earth cools, a permanent ice sheet starts to grow over Antarctica.',
    [wiki('Antarctic ice sheet')], [0, -80]),
  e(ago(7 * MA), 'earth', 'The first hominins?',
    'Sahelanthropus tchadensis, from the Djurab desert in Chad, may be one of the first apes on the human side of the split from chimpanzees.',
    [wiki('Sahelanthropus')], [18.9, 16]),
  e(ago(5.33 * MA), 'earth', 'The Mediterranean refills',
    'The Atlantic breaks through at Gibraltar and refills the dried-out Mediterranean basin, perhaps within a few years.',
    [wiki('Zanclean flood')], [-5.6, 36]),
  e(ago(3.3 * MA), 'earth', 'The oldest stone tools',
    'Stone tools from Lomekwi, by Lake Turkana in Kenya, are older than the genus Homo.',
    [wiki('Lomekwi')], [35.9, 3.9]),
  e(ago(3.2 * MA), 'earth', 'Lucy',
    'A skeleton of Australopithecus afarensis found at Hadar in Ethiopia shows that our ancestors walked upright long before their brains grew.',
    [wiki('Lucy (Australopithecus)')], [40.6, 11.1]),
  e(ago(2.58 * MA), 'earth', 'The ice ages begin',
    'The Quaternary period: ice sheets advance and retreat over the northern continents dozens of times.',
    [wiki('Quaternary glaciation')]),
  e(ago(1.8 * MA), 'earth', 'Out of Africa, the first time',
    'Homo erectus spreads from Africa into Eurasia: early humans lived at Dmanisi in Georgia 1.8 million years ago.',
    [wiki('Homo erectus'), wiki('Dmanisi skulls')], [44.33, 41.33]),
  e(ago(1 * MA), 'earth', 'Fire',
    'Burnt bones and plant ash in Wonderwerk Cave in South Africa are the oldest firm evidence of controlled fire.',
    [wiki('Control of fire by early humans'), wiki('Wonderwerk Cave')], [23.6, -27.8]),
  e(ago(300_000), 'earth', 'The first Homo sapiens',
    'The oldest fossils of our own species, from Jebel Irhoud in Morocco, are about 300,000 years old.',
    [wiki('Jebel Irhoud')], [-8.87, 31.85]),
  e(ago(100_000), 'earth', 'The first art',
    'People in Blombos Cave on the South African coast mix ochre paint in shells and engrave abstract patterns.',
    [wiki('Blombos Cave')], [21.2, -34.4]),
  e(ago(65_000), 'earth', 'Out of Africa',
    'Homo sapiens spreads out of Africa, probably across the Bab-el-Mandeb strait and along the coasts of Asia. Outside Africa, everyone alive today descends from these people.',
    [wiki('Recent African origin of modern humans'), wiki('Southern dispersal')], [43.4, 12.6]),
  e(ago(60_000), 'earth', 'People reach Australia',
    'People cross the sea to Sahul (Australia and New Guinea). Madjedbebe in Arnhem Land may have been lived in some 65,000 years ago.',
    [wiki('Prehistory of Australia'), wiki('Madjedbebe')], [132.9, -12.5]),
  e(ago(51_200), 'earth', 'The oldest painting',
    'A painted scene of people and a pig in Leang Karampuang cave on Sulawesi is at least 51,200 years old.',
    [wiki('Leang Karampuang')], [119.6, -4.9]),
  e(ago(45_000), 'earth', 'Homo sapiens in Europe',
    'Our species reaches Europe (Bacho Kiro cave, Bulgaria) and shares it with the Neanderthals for a few thousand years.',
    [wiki('Early European modern humans'), wiki('Bacho Kiro cave')], [25.43, 42.95]),
  e(ago(40_000), 'earth', 'The last Neanderthals',
    'The Neanderthals die out, leaving about 2% of their DNA in everyone with ancestors outside Africa.',
    [wiki('Neanderthal extinction')], [-5.35, 36.13]),
  e(ago(36_000), 'earth', 'Chauvet Cave',
    'Painters in southern France draw lions, horses and rhinoceroses deep inside Chauvet Cave.',
    [wiki('Chauvet Cave')], [4.42, 44.39]),
  e(ago(21_000), 'earth', 'The Last Glacial Maximum',
    'Ice sheets reach their greatest extent; the sea is 120 m lower, joining Siberia to Alaska and Britain to Europe.',
    [wiki('Last Glacial Maximum'), wiki('Beringia')], [-168, 65.5]),
  e(ago(22_000), 'earth', 'People in the Americas',
    'Human footprints at White Sands in New Mexico are 21,000 to 23,000 years old; Monte Verde in Chile was lived in 14,500 years ago.',
    [wiki('White Sands fossil footprints'), wiki('Monte Verde')], [-106.3, 32.8]),
  e(ago(11_700), 'earth', 'The Holocene',
    'The last ice age ends. The climate warms and stays unusually stable, the era in which all of civilisation grows.',
    [wiki('Holocene')]),
  e(bc(9500), 'earth', 'Göbekli Tepe',
    'Hunter-gatherers raise rings of carved stone pillars on a hill in south-eastern Turkey, thousands of years before Stonehenge.',
    [wiki('Göbekli Tepe')], [38.92, 37.22]),
  e(bc(9000), 'earth', 'Farming begins',
    'Wheat, barley, lentils, sheep and goats are domesticated in the Fertile Crescent; rice and millet follow in China, maize in Mexico.',
    [wiki('Neolithic Revolution'), wiki('Fertile Crescent')], [40, 36.5]),
  e(bc(7400), 'earth', 'Çatalhöyük',
    'One of the first towns: thousands of people live in houses packed so tightly that they enter through the roofs.',
    [wiki('Çatalhöyük')], [32.83, 37.67]),
  e(bc(7000), 'earth', 'Rice and millet in China',
    'Villages such as Jiahu by the Yellow River grow rice, brew the oldest known fermented drink and carve bone flutes.',
    [wiki('Jiahu')], [113.67, 33.6]),
  e(bc(6200), 'earth', 'Doggerland drowns',
    'Rising seas and the Storegga tsunami flood the last of the land between Britain and the continent.',
    [wiki('Doggerland')], [3, 54.5]),
  e(bc(4500), 'earth', 'The oldest gold',
    'A chieftain at Varna on the Black Sea is buried with the oldest worked gold yet found.',
    [wiki('Varna Necropolis')], [27.9, 43.2]),
  e(bc(3500), 'earth', 'Cities and the wheel',
    'Uruk in Mesopotamia grows into a city of tens of thousands; wheeled carts appear from Mesopotamia to Europe.',
    [wiki('Uruk'), wiki('Wheel')], [45.64, 31.32]),
  e(bc(3200), 'earth', 'Writing',
    'Scribes at Uruk keep accounts on clay tablets; hieroglyphs appear in Egypt. Prehistory ends where writing begins.',
    [wiki('History of writing'), wiki('Cuneiform')], [45.64, 31.32]),
  e(bc(3000), 'earth', 'Stonehenge',
    'The first ditch and bank of Stonehenge are dug; the great sarsen stones go up around 2500 BC.',
    [wiki('Stonehenge')], [-1.83, 51.18]),
  e(bc(2560), 'earth', 'The Great Pyramid',
    'The pyramid of Khufu at Giza is finished; it stays the tallest building in the world for almost 4,000 years.',
    [wiki('Great Pyramid of Giza')], [31.13, 29.98]),
  e(bc(1600), 'earth', 'Seafarers of the Pacific',
    'Austronesian sailors set out from Taiwan and the Philippines; the Lapita people reach Fiji, Tonga and Samoa by 900 BC.',
    [wiki('Austronesian expansion'), wiki('Lapita culture')], [166, -15]),
  // The space age
  e(1957, 'cosmos', 'Sputnik', 'The Soviet Union launches the first artificial satellite.', [wiki('Sputnik 1')]),
  e(1961, 'cosmos', 'The first person in space', 'Yuri Gagarin orbits the Earth once in Vostok 1.', [wiki('Vostok 1')]),
  e(1969, 'cosmos', 'People on the Moon', 'Neil Armstrong and Buzz Aldrin of Apollo 11 walk on the Moon.', [wiki('Apollo 11')]),
  e(1977, 'cosmos', 'Voyager', 'Voyager 1 and 2 set off for the outer planets; in 2012 Voyager 1 becomes the first probe to leave the heliosphere.', [wiki('Voyager 1')]),
  e(1990, 'cosmos', 'The Hubble Space Telescope', 'Hubble is launched; its deep fields reveal thousands of galaxies in a speck of sky.', [wiki('Hubble Space Telescope')]),
  e(2021, 'cosmos', 'The James Webb Space Telescope', 'Webb is launched to see the first galaxies in infrared light.', [wiki('James Webb Space Telescope')]),
];
EVENTS.sort((a, b) => a.year - b.year);

/** Geologic time (eons, eras, periods, epochs) and, before the Earth, the eras of the universe. */
export interface Period {
  from: number;
  name: string;
  /** coarser units first: eon, era, period, epoch */
  rank: number;
}
const p = (from: number, rank: number, name: string): Period => ({ from, rank, name });
// International Commission on Stratigraphy chart (v2024/12); the eras of the universe are the usual cosmology ones.
export const PERIODS: Period[] = [
  p(BIG_BANG, 0, 'The early universe'),
  p(BIG_BANG + 380_000, 0, 'The cosmic dark ages'),
  p(BIG_BANG + 150 * MA, 0, 'Cosmic dawn: the first stars and galaxies'),
  p(BIG_BANG + 1 * GA, 0, 'The age of galaxies'),
  p(ago(4.568 * GA), 0, 'The birth of the Solar System'),
  p(ago(4.54 * GA), 0, 'Hadean eon'),
  p(ago(4.031 * GA), 0, 'Archean eon'),
  p(ago(2.5 * GA), 0, 'Proterozoic eon'),
  p(ago(538.8 * MA), 0, 'Phanerozoic eon'),
  p(ago(538.8 * MA), 1, 'Paleozoic era'),
  p(ago(538.8 * MA), 2, 'Cambrian period'),
  p(ago(485.4 * MA), 2, 'Ordovician period'),
  p(ago(443.8 * MA), 2, 'Silurian period'),
  p(ago(419.2 * MA), 2, 'Devonian period'),
  p(ago(358.9 * MA), 2, 'Carboniferous period'),
  p(ago(298.9 * MA), 2, 'Permian period'),
  p(ago(251.9 * MA), 1, 'Mesozoic era'),
  p(ago(251.9 * MA), 2, 'Triassic period'),
  p(ago(201.4 * MA), 2, 'Jurassic period'),
  p(ago(145 * MA), 2, 'Cretaceous period'),
  p(ago(66 * MA), 1, 'Cenozoic era'),
  p(ago(66 * MA), 2, 'Paleogene period'),
  p(ago(23.03 * MA), 2, 'Neogene period'),
  p(ago(2.58 * MA), 2, 'Quaternary period'),
  p(ago(2.58 * MA), 3, 'Pleistocene epoch'),
  p(ago(11_700), 3, 'Holocene epoch'),
];

/** The units in force in `year`, coarsest first ("Phanerozoic eon · Cenozoic era · ..."). */
export function periodsAt(year: number): string[] {
  const current = new Map<number, Period>();
  for (const period of PERIODS) {
    if (period.from > year) break;
    current.set(period.rank, period);
    for (const rank of [...current.keys()]) if (rank > period.rank) current.delete(rank);
  }
  return [...current.values()].sort((a, b) => a.rank - b.rank).map((x) => x.name);
}

/** Distance between two years on the log scale of "years ago" (0 = same moment). */
function logDistance(a: number, b: number): number {
  return Math.abs(Math.log(Math.max(1, PRESENT - a + 50)) - Math.log(Math.max(1, PRESENT - b + 50)));
}

/**
 * The events to show for `year`: the `count` nearest on the log scale (so a few years apart
 * matters in the Neolithic, a few million in the Jurassic), in time order, and the one closest
 * to the year.
 */
export function eventsNear(
  year: number, count = 5, scope?: DeepEvent['scope'], events: DeepEvent[] = EVENTS,
): { events: DeepEvent[]; current: DeepEvent | undefined } {
  const pool = scope ? events.filter((x) => x.scope === scope) : events;
  const near = [...pool].sort((a, b) => logDistance(a.year, year) - logDistance(b.year, year)).slice(0, count);
  const current = near[0];
  near.sort((a, b) => a.year - b.year);
  return { events: near, current };
}
