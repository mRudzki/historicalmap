// The space map: what lies around the Earth, from the Moon to the edge of the observable
// universe, with when each thing formed and when people first saw it ("seen") and understood it
// ("known"). Distances are real; directions of the planets are arbitrary, those of the stars and
// galaxies are their galactic longitudes, so the view is the universe flattened into the plane of
// the Milky Way, seen from above, with the galactic centre to the left of the Sun.

import { BIG_BANG, FIRST_HUMANS } from '../deep-time/scale';
import { ago, wiki, type Source } from '../deep-time/events';

export const KM = 1e3;
export const AU = 1.495978707e11;
export const LY = 9.4607e15;
const MA = 1e6;
const GA = 1e9;

export type Kind =
  | 'star' | 'planet' | 'moon' | 'dwarf' | 'probe' | 'belt' | 'nebula' | 'galaxy' | 'black-hole'
  | 'group' | 'cluster' | 'supercluster' | 'wall' | 'horizon';

export interface SpaceObject {
  id: string;
  name: string;
  kind: Kind;
  /** Position in metres, the Sun at the origin. */
  pos: [number, number];
  /** Physical radius (bodies, galaxies, groups, horizons) in metres. */
  radius: number;
  /** Belts: inner radius. */
  inner?: number;
  /** Bodies that orbit another one: its id (the orbit is drawn). */
  orbits?: string;
  color: string;
  /** Stars: surface temperature (K), for a true blackbody colour, and luminosity (Suns). */
  temperature?: number;
  luminosity?: number;
  /** Year it formed (it is not drawn before, in Year mode). */
  formed: number;
  /** First seen, not yet understood (a light in the sky, a smudge): drawn half-fogged in Known world. */
  seen?: number;
  /** Understood for what it is. Undefined: only inferred so far. */
  known?: number;
  description: string;
  /** How and when people found out. */
  discovery: string;
  sources: Source[];
}

const deg = Math.PI / 180;
/** In the Solar System: distance in AU, angle in degrees (arbitrary, to spread the planets). */
const solar = (au: number, angle: number): [number, number] => [au * AU * Math.cos(angle * deg), au * AU * Math.sin(angle * deg)];
/** Beyond: distance in light-years and galactic longitude; the galactic centre (l = 0) is to the left. */
export const galactic = (ly: number, l: number): [number, number] => [
  ly * LY * Math.cos(Math.PI + l * deg), ly * LY * Math.sin(Math.PI + l * deg),
];

const EARTH_POS = solar(1, 0);
const add = (a: [number, number], b: [number, number]): [number, number] => [a[0] + b[0], a[1] + b[1]];
const GALACTIC_CENTRE = galactic(26_000, 0);
const ANDROMEDA = galactic(2_500_000, 121.2);
/** The Local Group's centre of mass lies between the Milky Way and Andromeda, nearer the heavier Andromeda. */
export const LOCAL_GROUP_CENTRE: [number, number] = [
  GALACTIC_CENTRE[0] + 0.55 * (ANDROMEDA[0] - GALACTIC_CENTRE[0]),
  GALACTIC_CENTRE[1] + 0.55 * (ANDROMEDA[1] - GALACTIC_CENTRE[1]),
];
export { EARTH_POS, GALACTIC_CENTRE };

const SOLAR_SYSTEM = ago(4.568 * GA);
/** Everyone could see it with the naked eye. */
const ALWAYS = FIRST_HUMANS;

export const OBJECTS: SpaceObject[] = [
  {
    id: 'sun', name: 'Sun', kind: 'star', pos: [0, 0], radius: 696_000 * KM, color: '#ffd76a', temperature: 5772, luminosity: 1, formed: SOLAR_SYSTEM,
    known: ALWAYS,
    description: 'Our star: a ball of hot hydrogen and helium 109 times as wide as the Earth, holding 99.8% of the mass of the Solar System. It shines by fusing hydrogen into helium in its core.',
    discovery: 'Always known. That it is a star like the others, only much closer, was argued by Anaxagoras and Giordano Bruno and settled when stellar distances were measured in 1838.',
    sources: [wiki('Sun')],
  },
  {
    id: 'mercury', name: 'Mercury', kind: 'planet', pos: solar(0.387, 200), radius: 2_440 * KM, orbits: 'sun', color: '#b5aca1',
    formed: SOLAR_SYSTEM, known: ALWAYS,
    description: 'The smallest planet and the closest to the Sun: a cratered rock where a year lasts 88 days and the days are scorching and the nights freezing.',
    discovery: 'A naked-eye "wandering star" (planet), recorded by the Babylonians by the 14th century BC.',
    sources: [wiki('Mercury (planet)')],
  },
  {
    id: 'venus', name: 'Venus', kind: 'planet', pos: solar(0.723, 125), radius: 6_052 * KM, orbits: 'sun', color: '#e8cf8e',
    formed: SOLAR_SYSTEM, known: ALWAYS,
    description: 'Almost the Earth\'s twin in size, but wrapped in clouds of sulphuric acid over a crushing carbon-dioxide atmosphere: the hottest planet, at 465 °C.',
    discovery: 'The morning and evening star, the brightest planet. The Venus tablet of Ammisaduqa (Babylon) and the Maya Dresden Codex tracked its cycle; Galileo saw its phases in 1610.',
    sources: [wiki('Venus'), wiki('Venus tablet of Ammisaduqa')],
  },
  {
    id: 'earth', name: 'Earth', kind: 'planet', pos: EARTH_POS, radius: 6_371 * KM, orbits: 'sun', color: '#4a90d9',
    formed: ago(4.54 * GA), known: ALWAYS,
    description: 'Home: the only place known to hold life. It is 12,742 km across and goes round the Sun once a year at an average 150 million km.',
    discovery: 'Greek thinkers knew it was a sphere by the 4th century BC; Eratosthenes measured its size around 240 BC; Copernicus (1543) put it among the planets circling the Sun.',
    sources: [wiki('Earth'), wiki('Eratosthenes')],
  },
  {
    id: 'moon', name: 'Moon', kind: 'moon', pos: add(EARTH_POS, [0, 384_400 * KM]), radius: 1_737 * KM, orbits: 'earth', color: '#cfcfcf',
    formed: ago(4.51 * GA), known: ALWAYS,
    description: 'The Earth\'s only natural satellite, 384,400 km away and a quarter of the Earth\'s width. Its pull raises the tides. Twelve people walked on it between 1969 and 1972.',
    discovery: 'Always known. Aristarchus estimated its distance around 270 BC; Galileo saw its mountains and craters in 1609.',
    sources: [wiki('Moon')],
  },
  {
    id: 'mars', name: 'Mars', kind: 'planet', pos: solar(1.524, 55), radius: 3_390 * KM, orbits: 'sun', color: '#d0603a',
    formed: SOLAR_SYSTEM, known: ALWAYS,
    description: 'The red planet: a cold desert with the largest volcano (Olympus Mons) and canyon (Valles Marineris) in the Solar System. Rovers have explored it since 1997.',
    discovery: 'A naked-eye planet. Kepler worked out from Tycho Brahe\'s observations of Mars that planets move on ellipses (1609).',
    sources: [wiki('Mars'), wiki('Astronomia nova')],
  },
  {
    id: 'ceres', name: 'Ceres', kind: 'dwarf', pos: solar(2.77, 300), radius: 470 * KM, orbits: 'sun', color: '#9c9688',
    formed: SOLAR_SYSTEM, known: 1801,
    description: 'The largest body in the asteroid belt, 940 km across: a dwarf planet with salty bright spots, visited by the Dawn probe in 2015.',
    discovery: 'Found by Giuseppe Piazzi in Palermo on 1 January 1801, the first asteroid ever seen.',
    sources: [wiki('Ceres (dwarf planet)')],
  },
  {
    id: 'asteroid-belt', name: 'Asteroid belt', kind: 'belt', pos: [0, 0], inner: 2.2 * AU, radius: 3.3 * AU, color: '#8d8677',
    formed: SOLAR_SYSTEM, seen: 1801, known: 1850,
    description: 'Millions of rocks between Mars and Jupiter, left over from the birth of the planets; all together they weigh less than 3% of the Moon.',
    discovery: 'After Ceres (1801), Pallas, Juno and Vesta were found by 1807; by 1850 there were dozens, and it was clear there is a whole belt.',
    sources: [wiki('Asteroid belt')],
  },
  {
    id: 'jupiter', name: 'Jupiter', kind: 'planet', pos: solar(5.203, 160), radius: 69_911 * KM, orbits: 'sun', color: '#d8b48a',
    formed: SOLAR_SYSTEM, known: ALWAYS,
    description: 'The giant: more than twice the mass of all the other planets together, a ball of hydrogen and helium with a storm, the Great Red Spot, wider than the Earth. It has 95 known moons.',
    discovery: 'A naked-eye planet. Galileo saw its four largest moons in January 1610, proof that not everything circles the Earth.',
    sources: [wiki('Jupiter'), wiki('Galilean moons')],
  },
  {
    id: 'saturn', name: 'Saturn', kind: 'planet', pos: solar(9.537, 250), radius: 58_232 * KM, orbits: 'sun', color: '#e3cf98',
    formed: SOLAR_SYSTEM, known: ALWAYS,
    description: 'The ringed planet, so light it would float in water. Its rings are ice, mostly less than a kilometre thick; its moon Titan has lakes of methane.',
    discovery: 'The farthest naked-eye planet, the edge of the ancient cosmos. Huygens recognised its rings and found Titan in 1655.',
    sources: [wiki('Saturn'), wiki('Christiaan Huygens')],
  },
  {
    id: 'uranus', name: 'Uranus', kind: 'planet', pos: solar(19.19, 320), radius: 25_362 * KM, orbits: 'sun', color: '#9fd9dd',
    formed: SOLAR_SYSTEM, seen: 1690, known: 1781,
    description: 'An ice giant tipped on its side, so each pole has 42 years of daylight and then 42 years of night.',
    discovery: 'John Flamsteed catalogued it as a star in 1690. William Herschel saw it was a disc on 13 March 1781: the first planet discovered, doubling the size of the known Solar System.',
    sources: [wiki('Uranus'), wiki('William Herschel')],
  },
  {
    id: 'neptune', name: 'Neptune', kind: 'planet', pos: solar(30.07, 30), radius: 24_622 * KM, orbits: 'sun', color: '#4f73e0',
    formed: SOLAR_SYSTEM, seen: 1612, known: 1846,
    description: 'The farthest planet, a deep-blue ice giant with the fastest winds in the Solar System, 2,000 km/h.',
    discovery: 'Galileo drew it as a star in 1612. Urbain Le Verrier predicted where it must be from the wobbles of Uranus, and Johann Galle found it there on 23 September 1846.',
    sources: [wiki('Neptune'), wiki('Discovery of Neptune')],
  },
  {
    id: 'pluto', name: 'Pluto', kind: 'dwarf', pos: solar(39.5, 100), radius: 1_188 * KM, orbits: 'sun', color: '#c9b39b',
    formed: SOLAR_SYSTEM, known: 1930,
    description: 'A dwarf planet of ice and rock with a heart-shaped nitrogen glacier, photographed by New Horizons in 2015.',
    discovery: 'Found by Clyde Tombaugh at Lowell Observatory in 1930 and counted as the ninth planet until 2006.',
    sources: [wiki('Pluto')],
  },
  {
    id: 'kuiper-belt', name: 'Kuiper belt', kind: 'belt', pos: [0, 0], inner: 30 * AU, radius: 50 * AU, color: '#7f8fa6',
    formed: SOLAR_SYSTEM, seen: 1943, known: 1992,
    description: 'A wide ring of icy bodies beyond Neptune, Pluto among them: frozen leftovers of the planets\' birth and the source of many comets.',
    discovery: 'Proposed by Kenneth Edgeworth (1943) and Gerard Kuiper (1951); its first member after Pluto, 1992 QB1, was found by David Jewitt and Jane Luu in 1992.',
    sources: [wiki('Kuiper belt')],
  },
  {
    id: 'voyager-1', name: 'Voyager 1', kind: 'probe', pos: solar(165, 15), radius: 2, color: '#ffffff',
    formed: 1977, known: 1977,
    description: 'The farthest object ever made by people, launched on 5 September 1977. It flew past Jupiter (1979) and Saturn\'s moon Titan (1980); in 1990 it turned round and photographed the Earth as a "pale blue dot", and in 2012 it crossed the heliopause into interstellar space. It carries the Golden Record, a gold-plated disc of greetings in 55 languages, music and sounds of the Earth, for anyone who might find it.',
    discovery: 'Built and launched by NASA. It still radios home; its signal, at the speed of light, takes almost a day to reach the Earth. Watch it fly: move the slider from 1977.',
    sources: [wiki('Voyager 1'), wiki('Voyager Golden Record'), wiki('Pale Blue Dot')],
  },
  {
    id: 'voyager-2', name: 'Voyager 2', kind: 'probe', pos: solar(140, 300), radius: 2, color: '#ffffff',
    formed: 1977, known: 1977,
    description: 'Launched on 20 August 1977, two weeks before its twin. It is the only spacecraft ever to visit Uranus (1986) and Neptune (1989), on a "grand tour" made possible by a line-up of the outer planets that comes once every 175 years. It left the heliosphere in 2018 and also carries a Golden Record.',
    discovery: 'Built and launched by NASA; still in contact through the Deep Space Network antenna in Canberra.',
    sources: [wiki('Voyager 2'), wiki('Grand Tour program')],
  },
  {
    id: 'oort-cloud', name: 'Oort cloud', kind: 'belt', pos: [0, 0], inner: 2_000 * AU, radius: 100_000 * AU, color: '#6c7a96',
    formed: SOLAR_SYSTEM, seen: 1950,
    description: 'A vast shell of perhaps trillions of icy bodies, reaching a third of the way to the nearest star: the edge of the Sun\'s pull and the home of long-period comets.',
    discovery: 'Inferred by Jan Oort in 1950 from the orbits of comets; no object in it has ever been seen there directly.',
    sources: [wiki('Oort cloud')],
  },
  {
    id: 'proxima', name: 'Proxima Centauri', kind: 'star', pos: galactic(4.24, 313.9), radius: 107_000 * KM, color: '#ff8a5c', temperature: 3042, luminosity: 0.0017,
    formed: ago(4.85 * GA), known: 1915,
    description: 'The nearest star to the Sun, a small red dwarf 4.24 light-years away, with at least one planet, Proxima b, in its habitable zone (2016).',
    discovery: 'Too faint to see with the naked eye; found by Robert Innes in Johannesburg in 1915.',
    sources: [wiki('Proxima Centauri')],
  },
  {
    id: 'alpha-centauri', name: 'Alpha Centauri', kind: 'star', pos: galactic(4.37, 315.7), radius: 850_000 * KM, color: '#fff0c8', temperature: 5790, luminosity: 2.1,
    formed: ago(5.3 * GA), seen: ALWAYS, known: 1839,
    description: 'The nearest naked-eye star, in fact two Sun-like stars orbiting each other, 4.37 light-years away. Its light left it more than four years ago.',
    discovery: 'A bright star of the southern sky; Thomas Henderson measured its distance from the Cape in 1832–33 and published in 1839.',
    sources: [wiki('Alpha Centauri')],
  },
  {
    id: 'barnard', name: "Barnard's Star", kind: 'star', pos: galactic(5.96, 31), radius: 136_000 * KM, color: '#ff7a50', temperature: 3134, luminosity: 0.0035,
    formed: ago(10 * GA), known: 1916,
    description: 'An old red dwarf, the second-nearest star system. It moves across our sky faster than any other star.',
    discovery: 'Its fast motion was noticed by E. E. Barnard in 1916.',
    sources: [wiki("Barnard's Star")],
  },
  {
    id: 'sirius', name: 'Sirius', kind: 'star', pos: galactic(8.6, 227.2), radius: 1_190_000 * KM, color: '#cfe0ff', temperature: 9940, luminosity: 25,
    formed: ago(230 * MA), seen: ALWAYS, known: 1844,
    description: 'The brightest star in the night sky: a hot white star twice the Sun\'s mass with a white-dwarf companion, 8.6 light-years away.',
    discovery: 'Its dawn rising marked the Nile flood in ancient Egypt. Bessel deduced its unseen companion from its wobble in 1844; Alvan Clark saw it in 1862.',
    sources: [wiki('Sirius')],
  },
  {
    id: '61-cygni', name: '61 Cygni', kind: 'star', pos: galactic(11.4, 82.3), radius: 460_000 * KM, color: '#ffb36b', temperature: 4526, luminosity: 0.24,
    formed: ago(6.1 * GA), seen: ALWAYS, known: 1838,
    description: 'A pair of orange dwarfs 11.4 light-years away, just visible to the naked eye.',
    discovery: 'The first star whose distance was measured: Friedrich Bessel, 1838. For the first time people knew how far away the stars really are.',
    sources: [wiki('61 Cygni'), wiki('Stellar parallax')],
  },
  {
    id: 'vega', name: 'Vega', kind: 'star', pos: galactic(25, 67.4), radius: 1_650_000 * KM, color: '#d8e6ff', temperature: 9602, luminosity: 40,
    formed: ago(455 * MA), seen: ALWAYS, known: 1837,
    description: 'A bright blue-white star 25 light-years away, spinning so fast it bulges at its equator. In 12,000 years it will be the pole star.',
    discovery: 'Friedrich Struve first estimated its distance in 1837; in 1850 it was the first star to be photographed.',
    sources: [wiki('Vega')],
  },
  {
    id: 'trappist-1', name: 'TRAPPIST-1', kind: 'star', pos: galactic(40.7, 69.7), radius: 83_000 * KM, color: '#ff6a4a', temperature: 2566, luminosity: 0.00055,
    formed: ago(7.6 * GA), known: 2017,
    description: 'A cool red dwarf, barely bigger than Jupiter, with seven Earth-sized planets, three of them in its habitable zone.',
    discovery: 'Its planets were found by the TRAPPIST telescope and the Spitzer space telescope in 2016–2017.',
    sources: [wiki('TRAPPIST-1')],
  },
  {
    id: '51-pegasi', name: '51 Pegasi', kind: 'star', pos: galactic(50.6, 90.1), radius: 800_000 * KM, color: '#fff0c0', temperature: 5768, luminosity: 1.36,
    formed: ago(5 * GA), seen: ALWAYS, known: 1995,
    description: 'A Sun-like star 50 light-years away, orbited every four days by a hot Jupiter, 51 Pegasi b.',
    discovery: 'Michel Mayor and Didier Queloz found its planet in 1995, the first around a Sun-like star (Nobel Prize 2019). More than 5,000 exoplanets are known now.',
    sources: [wiki('51 Pegasi b'), wiki('Exoplanet')],
  },
  {
    id: 'betelgeuse', name: 'Betelgeuse', kind: 'star', pos: galactic(550, 199.8), radius: 640 * 696_000 * KM, color: '#ff7a3a', temperature: 3600, luminosity: 100000,
    formed: ago(10 * MA), seen: ALWAYS, known: 1920,
    description: 'A red supergiant in Orion about 550 light-years away; put in place of the Sun it would reach past Jupiter. It will explode as a supernova within 100,000 years.',
    discovery: 'The shoulder of Orion in every culture\'s sky; in 1920 it became the first star other than the Sun whose size was measured (Michelson and Pease).',
    sources: [wiki('Betelgeuse')],
  },
  {
    id: 'orion-nebula', name: 'Orion Nebula', kind: 'nebula', pos: galactic(1_344, 209), radius: 12 * LY, color: '#e58bc4',
    formed: ago(3 * MA), seen: ALWAYS, known: 1864,
    description: 'The nearest large stellar nursery: a glowing cloud of gas where thousands of new stars are being born, 1,344 light-years away.',
    discovery: 'A fuzzy star in Orion\'s sword to the naked eye; Peiresc saw it was a cloud in 1610, and in 1864 William Huggins\' spectroscope showed it is glowing gas, not stars.',
    sources: [wiki('Orion Nebula')],
  },
  {
    id: 'milky-way', name: 'Milky Way', kind: 'galaxy', pos: GALACTIC_CENTRE, radius: 50_000 * LY, color: '#f3e7c8',
    formed: ago(13.5 * GA), seen: ALWAYS, known: 1918,
    description: 'Our galaxy: a barred spiral of some 100 to 400 billion stars, about 100,000 light-years across. The Sun is in a minor arm, 26,000 light-years from the centre, and goes round once every 230 million years.',
    discovery: 'A band of light across the night sky. Galileo saw in 1610 that it is countless stars; William Herschel mapped its flattened shape (1785); Harlow Shapley showed in 1918 that the Sun is far from its centre.',
    sources: [wiki('Milky Way'), wiki('Harlow Shapley')],
  },
  {
    id: 'sgr-a', name: 'Sagittarius A*', kind: 'black-hole', pos: GALACTIC_CENTRE, radius: 1.2e10, color: '#ffb000',
    formed: ago(13.5 * GA), known: 1974,
    description: 'The supermassive black hole at the centre of the Milky Way, four million times the mass of the Sun.',
    discovery: 'Found as a radio source by Balick and Brown in 1974; the orbits of stars around it proved it is a black hole (Nobel Prize 2020), and the Event Horizon Telescope photographed its shadow in 2022.',
    sources: [wiki('Sagittarius A*')],
  },
  {
    id: 'lmc', name: 'Large Magellanic Cloud', kind: 'galaxy', pos: galactic(160_000, 280.5), radius: 16_000 * LY, color: '#e6e0d2',
    formed: ago(13 * GA), seen: ALWAYS, known: 1913,
    description: 'A satellite galaxy of the Milky Way, 160,000 light-years away, with its own stellar nurseries; Supernova 1987A exploded in it.',
    discovery: 'Seen by every people of the southern hemisphere; al-Sufi described it in 964 and Magellan\'s crew in 1519. Its distance was first measured by Ejnar Hertzsprung in 1913, from Henrietta Leavitt\'s variable stars.',
    sources: [wiki('Large Magellanic Cloud'), wiki('Henrietta Swan Leavitt')],
  },
  {
    id: 'smc', name: 'Small Magellanic Cloud', kind: 'galaxy', pos: galactic(200_000, 302.8), radius: 9_500 * LY, color: '#e6e0d2',
    formed: ago(13 * GA), seen: ALWAYS, known: 1913,
    description: 'A dwarf galaxy 200,000 light-years away, slowly torn apart by the Milky Way and its larger neighbour.',
    discovery: 'Henrietta Leavitt found in its stars (1908–1912) the rule that lets astronomers measure distances to galaxies.',
    sources: [wiki('Small Magellanic Cloud')],
  },
  {
    id: 'andromeda', name: 'Andromeda Galaxy', kind: 'galaxy', pos: ANDROMEDA, radius: 76_000 * LY, color: '#efe3cc',
    formed: ago(10 * GA), seen: 964, known: 1924,
    description: 'The nearest large galaxy, 2.5 million light-years away, with about a trillion stars. It is falling towards the Milky Way and will merge with it in about 4.5 billion years.',
    discovery: 'Described as a "little cloud" by the Persian astronomer al-Sufi in 964. In 1924 Edwin Hubble found Cepheid stars in it and showed it is a galaxy far outside our own: the universe was suddenly vastly bigger.',
    sources: [wiki('Andromeda Galaxy'), wiki('Great Debate (astronomy)')],
  },
  {
    id: 'triangulum', name: 'Triangulum Galaxy', kind: 'galaxy', pos: galactic(2_730_000, 133.6), radius: 30_000 * LY, color: '#e2dccd',
    formed: ago(10 * GA), seen: 1654, known: 1926,
    description: 'The third-largest galaxy of the Local Group, 2.7 million light-years away: the most distant object some people can see with the naked eye.',
    discovery: 'Noted by Giovanni Battista Hodierna before 1654 and by Messier in 1764 (M33); Hubble measured its distance in 1926.',
    sources: [wiki('Triangulum Galaxy')],
  },
  {
    id: 'local-group', name: 'Local Group', kind: 'group', pos: LOCAL_GROUP_CENTRE, radius: 5_000_000 * LY, color: '#9fb4d6',
    formed: ago(10 * GA), known: 1936,
    description: 'Our group of galaxies, held together by gravity: the Milky Way, Andromeda, Triangulum and more than 100 dwarf galaxies, about 10 million light-years across.',
    discovery: 'Named by Edwin Hubble in The Realm of the Nebulae (1936).',
    sources: [wiki('Local Group')],
  },
  {
    id: 'virgo-cluster', name: 'Virgo Cluster', kind: 'cluster', pos: galactic(54_000_000, 283.8), radius: 7_000_000 * LY, color: '#9fb4d6',
    formed: ago(8 * GA), seen: 1781, known: 1931,
    description: 'The nearest big cluster of galaxies, 54 million light-years away: some 1,300 to 2,000 galaxies around the giant elliptical M87, whose black hole was the first ever photographed (2019).',
    discovery: 'Charles Messier and Pierre Méchain noticed the crowd of nebulae in Virgo in 1781; Hubble and Humason measured how fast they recede in 1931.',
    sources: [wiki('Virgo Cluster'), wiki('Messier 87')],
  },
  {
    id: 'laniakea', name: 'Laniakea Supercluster', kind: 'supercluster', pos: galactic(250_000_000, 307), radius: 260_000_000 * LY, color: '#8fa7cf',
    formed: ago(8 * GA), seen: 1953, known: 2014,
    description: '"Immense heaven" in Hawaiian: the supercluster we live in, some 100,000 galaxies flowing towards the Great Attractor, 520 million light-years across.',
    discovery: 'Gérard de Vaucouleurs described a Local Supercluster in 1953; R. Brent Tully and colleagues mapped Laniakea from the motions of 8,000 galaxies in 2014.',
    sources: [wiki('Laniakea Supercluster'), doi('Tully et al. 2014, The Laniakea supercluster of galaxies, Nature', '10.1038/nature13674')],
  },
  {
    id: 'shapley', name: 'Shapley Supercluster', kind: 'supercluster', pos: galactic(650_000_000, 312), radius: 200_000_000 * LY, color: '#8fa7cf',
    formed: ago(8 * GA), seen: 1930, known: 1989,
    description: 'The largest concentration of galaxies near us, 650 million light-years away; its pull helps drag the Local Group across space at 600 km/s.',
    discovery: 'Harlow Shapley noticed a dense cloud of galaxies there in 1930; Somak Raychaudhury showed it is a supercluster in 1989.',
    sources: [wiki('Shapley Supercluster')],
  },
  {
    id: 'sloan-wall', name: 'Sloan Great Wall', kind: 'wall', pos: galactic(1_000_000_000, 285), radius: 685_000_000 * LY, color: '#8fa7cf',
    formed: ago(8 * GA), known: 2003,
    description: 'A sheet of galaxies some 1.4 billion light-years long, one of the largest structures in the cosmic web.',
    discovery: 'Found in the Sloan Digital Sky Survey by J. Richard Gott and Mario Jurić in 2003.',
    sources: [wiki('Sloan Great Wall')],
  },
  {
    id: 'jades-z14', name: 'JADES-GS-z14-0', kind: 'galaxy', pos: galactic(33_800_000_000, 223.6), radius: 1_600 * LY, color: '#ffc58a',
    formed: BIG_BANG + 290 * MA, known: 2024,
    description: 'The most distant galaxy confirmed so far: we see it as it was 290 million years after the Big Bang. Today it would be some 34 billion light-years away.',
    discovery: 'Found by the James Webb Space Telescope (JADES survey) and confirmed in 2024.',
    sources: [wiki('JADES-GS-z14-0')],
  },
  {
    id: 'cmb', name: 'Cosmic microwave background', kind: 'horizon', pos: EARTH_POS, radius: 45_700_000_000 * LY, color: '#ff9f6a',
    formed: BIG_BANG + 380_000, seen: 1948, known: 1965,
    description: 'The oldest light: the glow of the whole universe 380,000 years after the Big Bang, when it became transparent. It comes from every direction, from a shell now about 45.7 billion light-years away.',
    discovery: 'Predicted by Ralph Alpher and Robert Herman in 1948; picked up by chance by Arno Penzias and Robert Wilson\'s radio antenna in 1965, the proof of the Big Bang.',
    sources: [wiki('Cosmic microwave background'), wiki('Discovery of cosmic microwave background radiation')],
  },
  {
    id: 'observable-universe', name: 'Edge of the observable universe', kind: 'horizon', pos: EARTH_POS, radius: 46_500_000_000 * LY, color: '#c9a5ff',
    formed: BIG_BANG, seen: 1917, known: 1929,
    description: 'As far as light could have travelled to us since the Big Bang, stretched by the expansion of space: a sphere about 93 billion light-years across, centred on us. The universe goes on beyond it; we just cannot see that far.',
    discovery: 'Einstein\'s general relativity (1915–17) allowed a universe that changes; Edwin Hubble\'s discovery that galaxies recede (1929) showed that it expands and has a horizon.',
    sources: [wiki('Observable universe'), wiki("Hubble's law")],
  },
];

function doi(title: string, id: string): Source {
  return { title, url: `https://doi.org/${id}` };
}

export const byId = new Map(OBJECTS.map((o) => [o.id, o]));

export type Status = 'known' | 'vague' | 'unknown';
export function statusAt(o: SpaceObject, year: number): Status {
  if (o.known !== undefined && year >= o.known) return 'known';
  if (o.seen !== undefined && year >= o.seen) return 'vague';
  return 'unknown';
}

/** The scales of the space map, smallest first, with what the viewer is looking at. */
export interface Level {
  /** Shown while the view is narrower than this (metres). */
  until: number;
  title: string;
  description: string;
}
export const LEVELS: Level[] = [
  { until: 3e9, title: 'The Earth and the Moon', description: 'The Moon circles the Earth at 384,400 km, about 30 Earths away. Light takes 1.3 seconds to cross the gap.' },
  { until: 2e13, title: 'The Solar System', description: 'The Sun and its eight planets: four small rocky ones close in, the asteroid belt, then four giants. Light from the Sun takes 8 minutes to reach the Earth and 4 hours to reach Neptune.' },
  { until: 3e16, title: 'The edge of the Solar System', description: 'Beyond Neptune lies the icy Kuiper belt and, much farther, the Oort cloud of comets. Voyager 1, the farthest probe, has gone 165 times the Earth–Sun distance in almost 50 years.' },
  { until: 3e19, title: 'The Sun\'s neighbours', description: 'The nearest stars are light-years apart: Alpha Centauri is 4.4 light-years away, a distance Voyager 1 would cover in 75,000 years. Most of them are small red dwarfs, too faint to see with the naked eye.' },
  { until: 3e21, title: 'The Milky Way', description: 'Our galaxy, seen from above: a spiral of hundreds of billions of stars around a central black hole. The Sun is in a minor arm, about halfway out.' },
  { until: 1e24, title: 'The Local Group', description: 'The Milky Way and Andromeda, the two big galaxies of the Local Group, with dozens of dwarf galaxies around them.' },
  { until: 2e25, title: 'Superclusters', description: 'Groups and clusters of galaxies gather into superclusters. Ours, Laniakea, holds about 100,000 galaxies, all flowing towards the Great Attractor.' },
  { until: Infinity, title: 'The observable universe', description: 'Galaxies line up in filaments and walls around huge empty voids: the cosmic web. Beyond the last galaxies lies the glow of the Big Bang itself; everything we will ever see lies inside this sphere.' },
];
export function levelAt(width: number): Level {
  return LEVELS.find((l) => width < l.until) ?? LEVELS[LEVELS.length - 1];
}

/** Human-readable distance, for the panel and the scale bar. */
export function formatDistance(m: number): string {
  const fmt = (n: number) => (n >= 100 ? Math.round(n).toLocaleString('en-US') : String(Number(n.toPrecision(2))));
  if (m < 1e9) return `${fmt(m / KM)} km`;
  if (m < 0.05 * LY) return `${fmt(m / AU)} AU`;
  if (m < 1e3 * LY) return `${fmt(m / LY)} light-years`;
  if (m < 1e6 * LY) return `${fmt(m / LY / 1e3)} thousand light-years`;
  if (m < 1e9 * LY) return `${fmt(m / LY / 1e6)} million light-years`;
  return `${fmt(m / LY / 1e9)} billion light-years`;
}
