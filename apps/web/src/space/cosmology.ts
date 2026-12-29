// What people knew about the universe: the best knowledge anywhere on Earth at each moment.
// Each snapshot lasts until the next one; which objects were known comes from objects.ts.

import { FIRST_HUMANS } from '../deep-time/scale';
import { wiki, type Source } from '../deep-time/events';

export interface CosmicSnapshot {
  year: number;
  title: string;
  note: string;
  sources: Source[];
}

const c = (year: number, title: string, note: string, sources: Source[]): CosmicSnapshot => ({ year, title, note, sources });

export const COSMOLOGY: CosmicSnapshot[] = [
  c(FIRST_HUMANS, 'Lights in the sky',
    'Everything known is what the naked eye shows: the Sun, the Moon, the stars, the band of the Milky Way and five "wandering stars" that move against the others. Hunters and later farmers read the seasons from them.',
    [wiki('Archaeoastronomy'), wiki('Prehistoric astronomy')]),
  c(-1600, 'Babylonian astronomy',
    'Babylonian scribes record the risings of Venus (the Venus tablet of Ammisaduqa) and later predict eclipses and the motions of the planets with arithmetic, but say little about what the sky is made of.',
    [wiki('Babylonian astronomy'), wiki('MUL.APIN')]),
  c(-500, 'A round Earth among spheres',
    'Greek philosophers picture a spherical Earth at the centre of nested crystal spheres carrying the Moon, Sun and planets, with the fixed stars on the outermost sphere. Chinese astronomers already keep careful records of comets and "guest stars".',
    [wiki('Celestial spheres'), wiki('Chinese astronomy')]),
  c(-270, 'The size of the world',
    'Aristarchus of Samos measures the Moon and Sun as far larger than thought and suggests the Earth goes round the Sun; few agree. Eratosthenes measures the Earth\'s circumference to within a few percent (around 240 BC).',
    [wiki('Aristarchus of Samos'), wiki('Eratosthenes')]),
  c(150, "Ptolemy's Almagest",
    'Ptolemy\'s Almagest sets out the geocentric system that will rule for 1,400 years: the planets on circles upon circles around a still Earth, the sphere of stars just beyond Saturn.',
    [wiki('Almagest'), wiki('Geocentric model')]),
  c(499, 'Aryabhata',
    'In India Aryabhata teaches that the Earth turns on its axis every day and explains eclipses by the shadows of the Earth and the Moon.',
    [wiki('Aryabhata')]),
  c(964, 'The Book of Fixed Stars',
    'In Persia al-Sufi catalogues the stars and describes two "clouds" no one had written of before: the Andromeda Galaxy and the Large Magellanic Cloud. In 1054 Chinese astronomers record the supernova that made the Crab Nebula.',
    [wiki('Book of Fixed Stars'), wiki('SN 1054')]),
  c(1543, 'Copernicus',
    'Nicolaus Copernicus puts the Sun at the centre, with the Earth one planet among six. Tycho Brahe\'s comets (1577) shatter the crystal spheres.',
    [wiki('De revolutionibus orbium coelestium'), wiki('Tycho Brahe')]),
  c(1610, 'The telescope',
    'Galileo sees mountains on the Moon, moons around Jupiter, the phases of Venus and that the Milky Way is countless stars. Kepler shows the planets move on ellipses (1609).',
    [wiki('Sidereus Nuncius'), wiki("Kepler's laws of planetary motion")]),
  c(1687, 'Gravity',
    'Isaac Newton\'s Principia explains the planets, the Moon and the tides with one law of gravity. Ole Rømer finds that light has a speed (1676).',
    [wiki('Philosophiæ Naturalis Principia Mathematica'), wiki("Rømer's determination of the speed of light")]),
  c(1781, 'A bigger Solar System',
    'William Herschel discovers Uranus and maps the Milky Way as a flat disc of stars (1785). Messier lists the nebulae; Kant had guessed (1755) that some might be other "island universes".',
    [wiki('William Herschel'), wiki('Messier object')]),
  c(1838, 'The distance to the stars',
    'Friedrich Bessel measures the parallax of 61 Cygni: the stars are suns, light-years away. Neptune is found where mathematics predicted it (1846); spectroscopy reveals what stars are made of (1860s).',
    [wiki('Stellar parallax'), wiki('Discovery of Neptune'), wiki('Astronomical spectroscopy')]),
  c(1918, 'The Sun is not at the centre',
    'Harlow Shapley shows from globular clusters that the Sun lies far from the centre of a much larger Milky Way. Whether the spiral nebulae are other galaxies is still debated (the Great Debate, 1920).',
    [wiki('Harlow Shapley'), wiki('Great Debate (astronomy)')]),
  c(1924, 'Other galaxies',
    'Edwin Hubble measures the distance to Andromeda: it is a galaxy of its own, far outside the Milky Way. The universe is suddenly made of galaxies.',
    [wiki('Andromeda Galaxy'), wiki('Edwin Hubble')]),
  c(1929, 'The expanding universe',
    'Hubble finds that the farther a galaxy is, the faster it recedes; Georges Lemaître had already proposed (1927–31) that the universe began from a "primeval atom". Pluto is found in 1930.',
    [wiki("Hubble's law"), wiki('Georges Lemaître')]),
  c(1965, 'The Big Bang',
    'Penzias and Wilson pick up the cosmic microwave background, the glow of the young universe: the Big Bang is confirmed. Quasars (1963) and pulsars (1967) follow.',
    [wiki('Discovery of cosmic microwave background radiation'), wiki('Quasar')]),
  c(1986, 'The cosmic web',
    'Redshift surveys show that galaxies lie on walls and filaments around huge voids. Dark matter, proposed by Zwicky (1933), is confirmed by Vera Rubin\'s galaxy rotation curves (1970s).',
    [wiki('Observable universe'), wiki('CfA2 Great Wall'), wiki('Dark matter')]),
  c(1992, 'New worlds',
    'The Kuiper belt is found (1992), then the first planet around a Sun-like star (51 Pegasi b, 1995). In 1998 two teams find that the expansion of the universe is speeding up: dark energy.',
    [wiki('Kuiper belt'), wiki('Exoplanet'), wiki('Accelerating expansion of the universe')]),
  c(2014, 'Our place mapped',
    'Laniakea, our supercluster, is mapped (2014); gravitational waves from merging black holes are detected (2015); the Event Horizon Telescope photographs black holes (2019, 2022); the James Webb telescope sees galaxies from 300 million years after the Big Bang.',
    [wiki('Laniakea Supercluster'), wiki('First observation of gravitational waves'), wiki('Event Horizon Telescope')]),
];

export function cosmologyAt(year: number): CosmicSnapshot | undefined {
  let found: CosmicSnapshot | undefined;
  for (const snapshot of COSMOLOGY) if (snapshot.year <= year) found = snapshot;
  return found;
}
