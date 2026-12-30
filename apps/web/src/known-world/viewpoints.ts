// What people in one place knew about the rest of the world, at moments documented by surviving
// geographies, travel accounts, maps and expeditions. Each snapshot lasts until the next one.
// "known": described from first-hand reports, trade or rule; "vague": heard of, half-legendary or
// known only by name and rough direction. Everything else is unknown.
// The extents are approximate by nature: they are drawn from the sources listed with each snapshot.

import { FIRST_HUMANS, PRESENT } from '../deep-time/scale';
import { REGION_IDS, type RegionId } from './regions';

export interface Source {
  title: string;
  url: string;
}
export interface Snapshot {
  year: number;
  title: string;
  note: string;
  known: RegionId[];
  vague: RegionId[];
  sources: Source[];
}
export interface Viewpoint {
  id: string;
  name: string;
  home: { name: string; lngLat: [number, number] };
  /** Last year the viewpoint makes sense (the culture or its documentation ends). */
  until: number;
  /** The legend says where people lived instead of what they knew (the Humankind view). */
  settlement?: boolean;
  snapshots: Snapshot[];
}

const wiki = (title: string): Source => ({
  title: `${title} (Wikipedia)`,
  url: `https://en.wikipedia.org/wiki/${encodeURIComponent(title.replaceAll(' ', '_'))}`,
});
const doi = (title: string, id: string): Source => ({ title, url: `https://doi.org/${id}` });

const s = (
  year: number, title: string, note: string, known: RegionId[], vague: RegionId[], sources: Source[],
): Snapshot => ({ year, title, note, known, vague, sources });

// Building blocks reused by several snapshots.
const MED_CORE: RegionId[] = ['mediterranean', 'black_sea', 'balkans', 'anatolia', 'italy', 'levant', 'egypt', 'libya'];
const WEST_EUROPE: RegionId[] = ['iberia', 'gaul', 'italy', 'germania', 'britain', 'ireland', 'north_sea_baltic'];
const NEAR_EAST: RegionId[] = ['levant', 'mesopotamia', 'persia', 'arabia', 'red_sea', 'persian_gulf', 'caspian', 'caucasus'];
const INDIA: RegionId[] = ['indus', 'ganges', 'deccan', 'sri_lanka'];
const CHINA: RegionId[] = ['north_china', 'south_china'];
const AMERICAS_COASTS_1550: RegionId[] = [
  'mesoamerica', 'isthmus', 'caribbean', 'gran_colombia', 'andes', 'chile', 'brazil_east', 'plata',
];

const EUROPE_1550 = s(
  1550, 'After Magellan and the conquistadors',
  'Within sixty years the Portuguese and Spanish crossed every ocean: the Americas from Mexico to the Río de la Plata, the sea route to India, the Moluccas, China and Japan. North America, Australia and the interiors of Africa and Asia stay blank.',
  [
    ...WEST_EUROPE, ...MED_CORE, ...NEAR_EAST, ...INDIA, ...AMERICAS_COASTS_1550, 'scandinavia', 'baltic_east',
    'carpathians', 'pontic_steppe', 'rus', 'maghreb', 'sahara', 'sahel_west', 'guinea_coast', 'congo',
    'swahili_coast', 'zanj_sea', 'horn', 'nubia', 'madagascar', 'iceland', 'canada_east',
    'central_asia', 'se_asia_mainland', 'sumatra_java', 'east_indonesia', 'philippines', 'south_china', 'north_china',
    'japan', 'south_china_sea', 'east_china_sea', 'indonesian_seas', 'arabian_sea', 'bay_of_bengal', 'indian_ocean',
    'atlantic_north', 'atlantic_south',
  ],
  [
    'mexico_north', 'na_east', 'na_west', 'amazon', 'patagonia', 'russia_north', 'kazakh_steppe', 'mongolia', 'tarim',
    'tibet', 'korea', 'borneo', 'new_guinea', 'micronesia', 'pacific_ne', 'pacific_se', 'pacific_nw', 'greenland',
    'great_lakes', 'chad', 'siberia_west', 'manchuria', 'angola', 'southern_africa',
  ],
  [wiki('Magellan expedition'), wiki('Spanish conquest of the Aztec Empire'), wiki('Spanish conquest of the Inca Empire'),
    wiki('Jacques Cartier'), wiki('Francisco de Orellana'), wiki('Portuguese India Armadas'), wiki('Nanban trade')],
);

const EUROPE_1780 = s(
  1780, "After Cook's voyages",
  "James Cook charted eastern Australia, New Zealand, Hawaii and the North Pacific (1768-1779); Bering's expeditions mapped the far north-east of Asia. The interiors of Africa, Australia and western North America, and Antarctica, are still unknown; the Cape Colony (1652) had opened the far south of Africa.",
  [
    ...EUROPE_1550.known, 'mexico_north', 'na_east', 'russia_north', 'siberia_west', 'siberia_east', 'kazakh_steppe',
    'mongolia', 'manchuria', 'korea', 'tarim', 'borneo', 'new_guinea', 'tasmania', 'new_zealand', 'polynesia',
    'hawaii', 'melanesia', 'micronesia', 'pacific_ne', 'pacific_se', 'pacific_nw', 'pacific_sw', 'greenland', 'amazon',
    'patagonia', 'angola', 'southern_africa',
  ],
  ['australia_north', 'australia_south', 'alaska', 'canada_west', 'canada_arctic', 'na_west', 'tibet', 'chad',
    'great_lakes', 'arctic_ocean'],
  [wiki('First voyage of James Cook'), wiki('Third voyage of James Cook'), wiki('Great Northern Expedition'),
    wiki('European exploration of Australia')],
);


// Humankind: where our species lived ("known") and where only other humans did ("vague":
// Neanderthals, Denisovans, Homo erectus, the small humans of Flores and Luzon).
const AFRICA: RegionId[] = [
  'maghreb', 'sahara', 'sahel_west', 'guinea_coast', 'chad', 'congo', 'horn', 'nubia', 'great_lakes', 'swahili_coast',
  'angola', 'southern_africa', 'egypt', 'libya',
];
const ARCHAIC_WEST: RegionId[] = [
  'iberia', 'gaul', 'italy', 'balkans', 'germania', 'carpathians', 'pontic_steppe', 'caucasus', 'anatolia', 'levant',
  'mesopotamia', 'persia', 'central_asia', 'siberia_west',
];
const ARCHAIC_EAST: RegionId[] = [
  'indus', 'ganges', 'deccan', 'north_china', 'south_china', 'se_asia_mainland', 'sumatra_java', 'east_indonesia',
  'philippines', 'tibet',
];
const ago = (years: number) => PRESENT - years;
const H60K: RegionId[] = [
  ...AFRICA, 'levant', 'arabia', 'persia', 'indus', 'ganges', 'deccan', 'sri_lanka', 'se_asia_mainland', 'sumatra_java',
  'borneo', 'east_indonesia', 'south_china', 'new_guinea', 'australia_north', 'red_sea', 'persian_gulf', 'arabian_sea',
  'bay_of_bengal', 'indonesian_seas', 'zanj_sea', 'south_china_sea',
];
const H45K: RegionId[] = [
  ...H60K, 'iberia', 'gaul', 'italy', 'balkans', 'germania', 'carpathians', 'pontic_steppe', 'rus', 'caucasus', 'anatolia',
  'mesopotamia', 'central_asia', 'siberia_west', 'north_china', 'mongolia', 'philippines', 'australia_south', 'britain',
  'mediterranean', 'black_sea', 'caspian', 'east_china_sea',
];
const H30K: RegionId[] = [
  ...H45K, 'japan', 'korea', 'manchuria', 'siberia_east', 'tibet', 'tasmania', 'melanesia', 'russia_north', 'kazakh_steppe', 'tarim',
];
const AMERICAS: RegionId[] = [
  'alaska', 'na_west', 'na_east', 'mexico_north', 'mesoamerica', 'isthmus', 'gran_colombia', 'andes', 'chile', 'amazon',
  'brazil_east', 'plata', 'patagonia',
];
const H15K: RegionId[] = [...H30K, ...AMERICAS];
const H8K: RegionId[] = [...H15K, 'scandinavia', 'ireland', 'baltic_east', 'canada_west', 'canada_east', 'north_sea_baltic'];
const H2500: RegionId[] = [...H8K, 'canada_arctic', 'greenland', 'caribbean'];
const H1000BC: RegionId[] = [...H2500, 'micronesia'];
const H1000: RegionId[] = [...H1000BC, 'madagascar', 'iceland'];
const H1280: RegionId[] = [...H1000, 'polynesia', 'hawaii', 'new_zealand'];

const HUMANKIND: Viewpoint = {
  id: 'humankind',
  name: 'Humankind (where people lived)',
  home: { name: 'Omo Kibish, Ethiopia', lngLat: [35.95, 5.4] },
  until: 3000,
  settlement: true,
  snapshots: [
    s(FIRST_HUMANS, 'The first Homo sapiens',
      'Our species lives only in Africa (Jebel Irhoud in Morocco, Omo Kibish in Ethiopia). Half-fogged: lands of other humans, the Neanderthals in Europe and western Asia, the Denisovans and Homo erectus in Asia, the tiny Homo floresiensis on Flores. No one has yet set foot in Australia or the Americas.',
      AFRICA, [...ARCHAIC_WEST, ...ARCHAIC_EAST],
      [wiki('Jebel Irhoud'), wiki('Omo remains'), wiki('Archaic humans'), wiki('Neanderthal'), wiki('Denisovan')]),
    s(ago(120_000), 'Into the Levant and Arabia',
      'During a wet phase people of our species reach the Levant (Skhul and Qafzeh caves) and a green Arabia, but these early groups leave few descendants.',
      [...AFRICA, 'levant', 'arabia', 'red_sea'], [...ARCHAIC_WEST, ...ARCHAIC_EAST],
      [wiki('Skhul and Qafzeh hominins'), wiki('Early expansions of hominins out of Africa')]),
    s(ago(60_000), 'Out of Africa',
      'Homo sapiens spreads along the coasts of southern Asia and crosses the sea to Sahul (Australia and New Guinea), the first long sea crossing in human history.',
      H60K, ARCHAIC_WEST.filter((r) => !H60K.includes(r)).concat(['north_china', 'tibet', 'philippines']),
      [wiki('Southern dispersal'), wiki('Madjedbebe'), wiki('Prehistory of Australia')]),
    s(ago(45_000), 'Europe and northern Asia',
      'Our species reaches Europe and Siberia (Ust\'-Ishim, 45,000 years ago) and meets the Neanderthals, who disappear within a few thousand years. Denisovans still live in the mountains of Asia.',
      H45K, ['tibet', 'siberia_east', 'japan'],
      [wiki('Early European modern humans'), wiki('Ust\'-Ishim man'), wiki('Neanderthal extinction')]),
    s(ago(30_000), 'The last of the other humans',
      'People live from Tasmania to the Arctic Circle (Yana, 32,000 years ago), in Japan and on the Tibetan plateau. Homo sapiens is now the only human species left. Ice sheets cover northern Europe and North America.',
      H30K, [],
      [wiki('Yana Rhinoceros Horn Site'), wiki('Japanese Paleolithic'), wiki('Last Glacial Maximum')]),
    s(ago(15_000), 'The Americas',
      'People have crossed the land bridge of Beringia and reach the southern tip of South America within a few thousand years: footprints at White Sands are 21,000 to 23,000 years old, Monte Verde in Chile 14,500.',
      H15K, [],
      [wiki('Settlement of the Americas'), wiki('White Sands fossil footprints'), wiki('Monte Verde')]),
    s(-8000, 'After the ice',
      'As the ice sheets melt, people move north into Scandinavia, Ireland and Canada; farming begins in the Fertile Crescent, China and Mexico.',
      H8K, [],
      [wiki('Mesolithic'), wiki('Neolithic Revolution')]),
    s(-2500, 'The Arctic and the Caribbean',
      'Paleo-Inuit hunters spread across the Canadian Arctic to Greenland (Saqqaq culture); canoe people settle the islands of the Caribbean.',
      H2500, [],
      [wiki('Paleo-Eskimo'), wiki('Saqqaq culture'), wiki('Pre-Arawak peoples of the Caribbean')]),
    s(-1000, 'Into the Pacific',
      'Austronesian seafarers settle the Marianas (about 1500 BC) and, as the Lapita people, Vanuatu, Fiji, Tonga and Samoa.',
      H1000BC, [],
      [wiki('Austronesian peoples'), wiki('Lapita culture')]),
    s(1000, 'Madagascar and Iceland',
      'Austronesian sailors from Borneo have settled Madagascar; Norse farmers settle Iceland (874).',
      H1000, [],
      [wiki('Madagascar'), wiki('Settlement of Iceland')]),
    s(1280, 'The last lands',
      'Polynesian navigators reach Hawaii, Rapa Nui and finally Aotearoa (New Zealand), the last large habitable land on Earth to be settled.',
      H1280, [],
      [wiki('Polynesian navigation'), doi('Wilmshurst et al. 2011, High-precision radiocarbon dating shows recent and rapid initial human colonization of East Polynesia, PNAS', '10.1073/pnas.1015876108')]),
    s(1956, 'Antarctica',
      'The first permanent research stations are built in Antarctica for the International Geophysical Year: people now live on every continent, and ships and planes cross every ocean.',
      [...REGION_IDS], [],
      [wiki('Research stations in Antarctica'), wiki('International Geophysical Year')]),
  ],
};

export const VIEWPOINTS: Viewpoint[] = [
  HUMANKIND,
  {
    id: 'greco-roman',
    name: 'Greeks and Romans',
    home: { name: 'Athens / Rome', lngLat: [23.73, 37.98] },
    until: 799,
    snapshots: [
      s(-500, 'Hecataeus of Miletus',
        "Hecataeus' Periodos Ges (around 500 BC) described the world as a disc around the Mediterranean: Europe and Asia, with Libya (Africa) attached. Scylax of Caryanda had just sailed down the Indus for Darius.",
        [...MED_CORE, 'mesopotamia', 'persia', 'caucasus', 'pontic_steppe'],
        ['iberia', 'gaul', 'maghreb', 'nubia', 'arabia', 'red_sea', 'persian_gulf', 'central_asia', 'indus', 'caspian',
          'sahara', 'carpathians', 'britain'],
        [wiki('Hecataeus of Miletus'), wiki('Anaximander'), wiki('Scylax of Caryanda')]),
      s(-430, "Herodotus' Histories",
        'Herodotus travelled from Egypt to the Black Sea. He knew the Caspian is a closed sea, heard of the Garamantes in the Sahara, of Indians beyond Persia and of peoples deep in the steppe, but doubted the tin islands in the far west.',
        [...MED_CORE, 'mesopotamia', 'persia', 'caucasus', 'pontic_steppe', 'red_sea', 'persian_gulf', 'caspian', 'maghreb'],
        ['iberia', 'gaul', 'nubia', 'arabia', 'central_asia', 'kazakh_steppe', 'indus', 'sahara', 'carpathians', 'rus'],
        [wiki('Histories (Herodotus)'), wiki('Herodotus')]),
      s(-300, 'After Alexander and Pytheas',
        "Alexander's army reached the Indus (326 BC) and Nearchus sailed back along the Arabian Sea; Megasthenes described the Ganges kingdom of the Mauryas. Pytheas of Massalia sailed around Britain and heard of Thule in the far north.",
        [...MED_CORE, ...NEAR_EAST, 'pontic_steppe', 'maghreb', 'iberia', 'central_asia', 'indus', 'arabian_sea'],
        ['gaul', 'britain', 'ireland', 'germania', 'scandinavia', 'north_sea_baltic', 'nubia', 'sahara', 'ganges',
          'sri_lanka', 'kazakh_steppe', 'carpathians', 'rus'],
        [wiki('Pytheas'), wiki('Nearchus'), wiki('Megasthenes'), wiki('Eratosthenes')]),
      s(150, "Ptolemy's Geography",
        "Ptolemy's Geography (around 150 AD) gave coordinates for some 8,000 places, from Ireland to Serica (China). The Periplus of the Erythraean Sea describes the monsoon trade to India and down the African coast to Rhapta.",
        [
          ...WEST_EUROPE, ...MED_CORE, ...NEAR_EAST, 'indus', 'ganges', 'deccan', 'sri_lanka', 'carpathians', 'pontic_steppe',
          'maghreb', 'sahara', 'nubia', 'horn', 'swahili_coast', 'zanj_sea', 'central_asia', 'arabian_sea', 'bay_of_bengal',
        ],
        ['scandinavia', 'baltic_east', 'rus', 'kazakh_steppe', 'tarim', 'north_china', 'south_china', 'se_asia_mainland',
          'sumatra_java', 'great_lakes', 'sahel_west', 'iceland'],
        [wiki('Geography (Ptolemy)'), wiki('Periplus of the Erythraean Sea'), wiki('Marinus of Tyre')]),
    ],
  },
  {
    id: 'europe',
    name: 'Western Europe',
    home: { name: 'Paris', lngLat: [2.35, 48.86] },
    until: 3000,
    snapshots: [
      s(800, 'Carolingian Europe',
        "Learning leaned on Isidore of Seville's Etymologiae and its T-O maps. Charlemagne exchanged embassies with Harun al-Rashid in Baghdad; the Irish monk Dicuil (825) wrote of hermits on an island in the far north that must be Iceland.",
        [...WEST_EUROPE, ...MED_CORE, 'carpathians', 'maghreb'],
        ['scandinavia', 'pontic_steppe', 'rus', 'mesopotamia', 'persia', 'arabia', 'red_sea', 'caspian', 'caucasus',
          'indus', 'ganges', 'nubia', 'horn', 'sahara', 'iceland'],
        [wiki('Etymologiae'), wiki('Dicuil'), wiki('Royal Frankish Annals')]),
      s(1000, 'The Norse horizon',
        'Norse sailors linked Europe to Iceland, Greenland and, around 1000, Vinland in North America; Adam of Bremen (around 1075) is the first continental writer to mention Vinland. Pilgrims and the Rus trade routes bound the east.',
        [...WEST_EUROPE, ...MED_CORE, 'carpathians', 'maghreb', 'scandinavia', 'baltic_east', 'rus', 'pontic_steppe',
          'iceland', 'greenland'],
        ['canada_east', 'atlantic_north', 'russia_north', 'mesopotamia', 'persia', 'arabia', 'red_sea', 'caspian',
          'caucasus', 'indus', 'ganges', 'nubia', 'horn', 'sahara'],
        [wiki('Adam of Bremen'), wiki('Norse colonization of North America'),
          doi('Kuitems et al. 2021, Evidence for European presence in the Americas in AD 1021, Nature', '10.1038/s41586-021-03972-8')]),
      s(1300, 'Marco Polo and the Mongol roads',
        "Under the Mongol peace friars and merchants crossed Asia: Carpini (1246) and Rubruck (1254) reached Karakorum, and Marco Polo's book (1298) described Cathay, Cipangu (Japan) and the sea route home by Sumatra and India.",
        [...WEST_EUROPE, ...MED_CORE, ...NEAR_EAST, 'carpathians', 'maghreb', 'scandinavia', 'baltic_east', 'rus',
          'pontic_steppe', 'iceland', 'greenland', 'central_asia', 'kazakh_steppe', 'mongolia', 'tarim', 'north_china',
          'south_china'],
        ['japan', 'se_asia_mainland', 'sumatra_java', 'indus', 'ganges', 'deccan', 'sri_lanka', 'arabian_sea',
          'bay_of_bengal', 'south_china_sea', 'horn', 'swahili_coast', 'madagascar', 'nubia', 'sahara', 'sahel_west',
          'russia_north', 'siberia_west', 'tibet', 'manchuria', 'korea'],
        [wiki('The Travels of Marco Polo'), wiki('William of Rubruck'), wiki('Giovanni da Pian del Carpine'),
          wiki('Hereford Mappa Mundi')]),
      s(1459, 'Fra Mauro and Henry the Navigator',
        "Fra Mauro's world map (1459) combined Polo, Niccolò de' Conti's travels in India and South-East Asia and the newest Portuguese charts of West Africa, down to about Sierra Leone. Contact with Norse Greenland had been lost.",
        [...WEST_EUROPE, ...MED_CORE, ...NEAR_EAST, ...INDIA, 'carpathians', 'maghreb', 'scandinavia', 'baltic_east',
          'rus', 'pontic_steppe', 'iceland', 'central_asia', 'kazakh_steppe', 'mongolia', 'tarim', 'north_china',
          'south_china', 'sahara', 'sahel_west', 'horn', 'nubia', 'arabian_sea'],
        ['guinea_coast', 'atlantic_north', 'greenland', 'japan', 'se_asia_mainland', 'sumatra_java', 'bay_of_bengal',
          'south_china_sea', 'swahili_coast', 'madagascar', 'russia_north', 'siberia_west', 'tibet', 'manchuria', 'korea',
          'chad', 'southern_africa'],
        [wiki('Fra Mauro map'), wiki("Niccolò de' Conti"), wiki('Prince Henry the Navigator')]),
      s(1500, 'Dias, da Gama, Columbus',
        'Dias rounded the Cape of Good Hope (1488), Vasco da Gama reached India by sea (1498), Columbus reached the Caribbean (1492) and the South American mainland (1498), Cabot Newfoundland (1497) and Cabral Brazil (1500).',
        [...WEST_EUROPE, ...MED_CORE, ...NEAR_EAST, ...INDIA, 'carpathians', 'maghreb', 'scandinavia', 'baltic_east',
          'rus', 'pontic_steppe', 'iceland', 'central_asia', 'kazakh_steppe', 'mongolia', 'tarim', 'north_china',
          'south_china', 'sahara', 'sahel_west', 'horn', 'nubia', 'arabian_sea', 'guinea_coast', 'congo',
          'swahili_coast', 'zanj_sea', 'caribbean', 'atlantic_north', 'atlantic_south'],
        ['angola', 'southern_africa', 'canada_east', 'brazil_east', 'gran_colombia', 'isthmus', 'madagascar', 'indian_ocean', 'japan',
          'se_asia_mainland', 'sumatra_java', 'bay_of_bengal', 'south_china_sea', 'greenland', 'russia_north',
          'siberia_west', 'tibet', 'manchuria', 'korea', 'chad'],
        [wiki('Bartolomeu Dias'), wiki('Vasco da Gama'), wiki('Voyages of Christopher Columbus'), wiki('John Cabot'),
          wiki('Pedro Álvares Cabral')]),
      EUROPE_1550,
      s(1650, 'The Dutch, Russians and French',
        'The Dutch charted the west and north coasts of Australia, and Tasman found Tasmania and New Zealand (1642). Russian Cossacks crossed Siberia to the Pacific (1639); Hudson and Champlain pushed into northern North America.',
        [...EUROPE_1550.known, 'mexico_north', 'na_east', 'russia_north', 'siberia_west', 'kazakh_steppe', 'mongolia',
          'tarim', 'borneo', 'greenland', 'micronesia'],
        ['siberia_east', 'manchuria', 'korea', 'tibet', 'australia_north', 'australia_south', 'tasmania', 'new_zealand',
          'new_guinea', 'melanesia', 'polynesia', 'canada_arctic', 'na_west', 'amazon', 'patagonia', 'pacific_ne',
          'pacific_se', 'pacific_nw', 'pacific_sw', 'arctic_ocean', 'great_lakes', 'chad', 'angola', 'southern_africa'],
        [wiki('Abel Tasman'), wiki('Willem Janszoon'), wiki('Russian conquest of Siberia'), wiki('Henry Hudson'),
          wiki('Samuel de Champlain')]),
      EUROPE_1780,
      s(1850, 'Inland exploration',
        'Lewis and Clark crossed North America (1804-1806), Caillié reached Timbuktu (1828), inland Australia was being crossed, and Antarctica was first sighted in 1820. The sources of the Nile, central Africa and the polar regions are still unknown.',
        [...EUROPE_1780.known, 'na_west', 'canada_west', 'alaska', 'australia_south', 'sahara', 'sahel_west'],
        ['australia_north', 'canada_arctic', 'tibet', 'chad', 'great_lakes', 'arctic_ocean', 'antarctica'],
        [wiki('Lewis and Clark Expedition'), wiki('René Caillié'), wiki('Mungo Park (explorer)'),
          wiki('History of Antarctica')]),
      s(1900, 'The scramble for Africa',
        'Speke, Livingstone and Stanley mapped the Great Lakes and the Congo (1858-1877); Barth crossed the Sahel. Only the poles, inner New Guinea and parts of Tibet and Arabia are still blank.',
        [...EUROPE_1780.known, 'na_west', 'canada_west', 'alaska', 'australia_south', 'australia_north', 'sahara',
          'sahel_west', 'chad', 'great_lakes'],
        ['canada_arctic', 'tibet', 'arctic_ocean', 'antarctica'],
        [wiki('Henry Morton Stanley'), wiki('Heinrich Barth'), wiki('John Hanning Speke')]),
      s(1960, 'The whole Earth',
        "Amundsen reached the South Pole (1911); the International Geophysical Year (1957-58) set up permanent stations across Antarctica. With aerial survey the last blank areas disappeared from maps.",
        [...REGION_IDS],
        [],
        [wiki("Amundsen's South Pole expedition"), wiki('International Geophysical Year')]),
    ],
  },
  {
    id: 'china',
    name: 'China',
    home: { name: "Luoyang / Chang'an", lngLat: [108.94, 34.34] },
    until: 3000,
    snapshots: [
      s(-400, 'The Tribute of Yu',
        'The "Tribute of Yu" chapter of the Book of Documents divides the known world into nine provinces from the Yellow River to the Yangtze; the Classic of Mountains and Seas adds strange lands beyond them.',
        ['north_china', 'south_china'],
        ['mongolia', 'manchuria', 'korea', 'tibet', 'tarim', 'se_asia_mainland'],
        [wiki('Tribute of Yu'), wiki('Classic of Mountains and Seas')]),
      s(-200, 'Qin and early Han',
        'The empire reached Nanyue (Guangdong and northern Vietnam) and fought the Xiongnu of the steppe. Stories told of the voyage of Xu Fu to the islands in the eastern sea.',
        ['north_china', 'south_china', 'mongolia', 'korea', 'east_china_sea'],
        ['manchuria', 'tibet', 'tarim', 'se_asia_mainland', 'south_china_sea', 'japan'],
        [wiki('Qin dynasty'), wiki('Nanyue'), wiki('Xu Fu')]),
      s(-100, 'Zhang Qian opens the Western Regions',
        'Zhang Qian travelled to Ferghana and Bactria (139-126 BC) and reported Parthia (Anxi), Mesopotamia (Tiaozhi) and India (Shendu). Han commanderies reached Korea and northern Vietnam; the Book of Han lists a sea route to Huangzhi in South India.',
        [...CHINA, 'mongolia', 'korea', 'manchuria', 'tarim', 'central_asia', 'se_asia_mainland', 'east_china_sea',
          'south_china_sea'],
        ['kazakh_steppe', 'persia', 'mesopotamia', 'indus', 'deccan', 'tibet', 'japan', 'bay_of_bengal'],
        [wiki('Zhang Qian'), wiki('Records of the Grand Historian'), wiki('Four Commanderies of Han')]),
      s(100, 'Gan Ying and Da Qin',
        "Ban Chao's envoy Gan Ying reached the Persian Gulf in 97 AD and heard of Da Qin, the Roman Empire, beyond the sea. The Book of the Later Han records envoys from Japan (57 AD), Java (132 AD) and Rome (166 AD).",
        [...CHINA, 'mongolia', 'korea', 'manchuria', 'tarim', 'central_asia', 'se_asia_mainland', 'east_china_sea',
          'south_china_sea', 'persia', 'mesopotamia', 'persian_gulf', 'indus', 'japan'],
        ['kazakh_steppe', 'ganges', 'deccan', 'tibet', 'levant', 'anatolia', 'mediterranean', 'egypt', 'arabia',
          'sumatra_java', 'bay_of_bengal'],
        [wiki('Gan Ying'), wiki('Book of the Later Han'), wiki('Sino-Roman relations')]),
      s(650, 'Tang and Xuanzang',
        'Xuanzang walked to India and back (629-645) and described 138 countries in his Great Tang Records on the Western Regions. The Tang court received Persians fleeing the Arabs and envoys from Byzantium (Fulin) and the Arabs (Dashi).',
        [...CHINA, ...INDIA, 'mongolia', 'korea', 'manchuria', 'japan', 'tarim', 'central_asia', 'kazakh_steppe', 'tibet',
          'persia', 'mesopotamia', 'se_asia_mainland', 'sumatra_java', 'east_china_sea', 'south_china_sea',
          'indonesian_seas', 'bay_of_bengal'],
        ['arabia', 'levant', 'anatolia', 'mediterranean', 'caspian', 'siberia_west', 'borneo', 'arabian_sea',
          'persian_gulf'],
        [wiki('Xuanzang'), wiki('Great Tang Records on the Western Regions'), wiki('Fulin')]),
      s(1225, 'Zhao Rugua, Description of Barbarian Peoples',
        "Zhao Rugua, a customs inspector in Quanzhou, compiled the Zhu Fan Zhi (1225) from merchants: Arabia, Egypt (Wusili), Zanzibar (Cengba), Somalia and even Sicily appear, most only by hearsay.",
        [...CHINA, ...INDIA, 'mongolia', 'korea', 'manchuria', 'japan', 'tarim', 'central_asia', 'tibet', 'persia',
          'mesopotamia', 'arabia', 'se_asia_mainland', 'sumatra_java', 'borneo', 'philippines', 'east_china_sea',
          'south_china_sea', 'indonesian_seas', 'bay_of_bengal', 'arabian_sea', 'persian_gulf'],
        ['egypt', 'horn', 'swahili_coast', 'maghreb', 'iberia', 'italy', 'levant', 'anatolia', 'mediterranean',
          'east_indonesia', 'kazakh_steppe', 'red_sea'],
        [wiki('Zhao Rugua'), wiki('Zhou Qufei')]),
      s(1430, 'The treasure voyages',
        "Zheng He's seven fleets (1405-1433) sailed to Java, India, Hormuz, Jeddah and the Swahili coast as far as Malindi. Mongol-era maps, preserved in the Korean Kangnido, sketched Europe and Africa as well.",
        [...CHINA, ...INDIA, ...NEAR_EAST, 'mongolia', 'korea', 'manchuria', 'japan', 'tarim', 'central_asia',
          'kazakh_steppe', 'tibet', 'se_asia_mainland', 'sumatra_java', 'borneo', 'philippines', 'east_indonesia', 'horn',
          'swahili_coast', 'zanj_sea', 'east_china_sea', 'south_china_sea', 'indonesian_seas', 'bay_of_bengal',
          'arabian_sea'],
        ['egypt', 'maghreb', 'iberia', 'gaul', 'germania', 'italy', 'balkans', 'anatolia', 'mediterranean', 'sahara',
          'southern_africa', 'madagascar', 'indian_ocean', 'siberia_west', 'pontic_steppe', 'rus'],
        [wiki('Ming treasure voyages'), wiki('Kangnido')]),
      s(1610, "Matteo Ricci's world map",
        "The Jesuit Matteo Ricci's Kunyu Wanguo Quantu (1602) showed Chinese scholars the whole world as Europeans then knew it, the Americas included, though most of it only on paper.",
        [...CHINA, ...INDIA, ...NEAR_EAST, 'mongolia', 'korea', 'manchuria', 'japan', 'tarim', 'central_asia',
          'kazakh_steppe', 'tibet', 'se_asia_mainland', 'sumatra_java', 'borneo', 'philippines', 'east_indonesia',
          'east_china_sea', 'south_china_sea', 'indonesian_seas', 'bay_of_bengal', 'arabian_sea', 'horn', 'swahili_coast',
          'zanj_sea', 'iberia', 'italy', 'mediterranean'],
        [...EUROPE_1550.known, ...EUROPE_1550.vague],
        [wiki('Kunyu Wanguo Quantu'), wiki('Matteo Ricci')]),
      s(1850, 'Wei Yuan and the Opium War',
        'After the First Opium War Wei Yuan compiled the Illustrated Treatise on the Maritime Kingdoms (1843) from Western geographies: the world as known in Europe a generation earlier.',
        // Tibet, Mongolia and Xinjiang were part of the Qing empire itself
        [...EUROPE_1780.known, 'tibet'],
        EUROPE_1780.vague.filter((id) => id !== 'tibet'),
        [wiki('Illustrated Treatise on the Maritime Kingdoms'), wiki('Lin Zexu')]),
      s(1970, 'The whole Earth',
        "By the time China launched its first satellite (Dong Fang Hong I, 1970) the whole Earth, Antarctica included, had been mapped and was taught in Chinese schools.",
        [...REGION_IDS],
        [],
        [wiki('Dong Fang Hong I'), wiki('International Geophysical Year')]),
    ],
  },
  {
    id: 'islamic',
    name: 'Islamic world',
    home: { name: 'Baghdad', lngLat: [44.36, 33.31] },
    until: 1700,
    snapshots: [
      s(850, 'The House of Wisdom',
        "Al-Khwarizmi's Picture of the Earth (833) revised Ptolemy; Ibn Khordadbeh's Book of Roads and Kingdoms (around 870) lists routes to China and mentions al-Sila (Korea); merchants such as Sulaiman (851) sailed to Guangzhou.",
        [...MED_CORE, ...NEAR_EAST, ...INDIA, 'maghreb', 'iberia', 'central_asia', 'sahara', 'nubia', 'horn',
          'swahili_coast', 'zanj_sea', 'arabian_sea', 'bay_of_bengal', 'sumatra_java', 'south_china_sea', 'south_china',
          'indonesian_seas'],
        ['kazakh_steppe', 'tarim', 'tibet', 'north_china', 'korea', 'se_asia_mainland', 'pontic_steppe', 'rus', 'gaul',
          'germania', 'sahel_west', 'madagascar'],
        [wiki('Al-Khwarizmi'), wiki('Ibn Khordadbeh'), wiki('Sulaiman al-Tajir')]),
      s(1154, 'Al-Idrisi and al-Biruni',
        "Al-Biruni's book on India (1030) and al-Idrisi's world map made in Palermo (1154) covered Europe up to Scandinavia, the Sahel kingdom of Ghana and the lands to China.",
        [...WEST_EUROPE, ...MED_CORE, ...NEAR_EAST, ...INDIA, 'maghreb', 'central_asia', 'kazakh_steppe', 'tarim',
          'sahara', 'sahel_west', 'nubia', 'horn', 'swahili_coast', 'zanj_sea', 'arabian_sea', 'bay_of_bengal',
          'sumatra_java', 'south_china_sea', 'south_china', 'indonesian_seas', 'carpathians', 'pontic_steppe', 'rus'],
        ['scandinavia', 'baltic_east', 'tibet', 'north_china', 'korea', 'se_asia_mainland', 'chad', 'madagascar',
          'mongolia', 'russia_north'],
        [wiki('Tabula Rogeriana'), wiki('Muhammad al-Idrisi'), wiki('Al-Biruni')]),
      s(1350, 'Ibn Battuta',
        "Ibn Battuta's travels (1325-1354) took him from Tangier to Mali, the Swahili coast down to Kilwa, the Golden Horde, India, the Maldives, Sumatra and China.",
        [...WEST_EUROPE, ...MED_CORE, ...NEAR_EAST, ...INDIA, 'maghreb', 'central_asia', 'kazakh_steppe', 'tarim',
          'sahara', 'sahel_west', 'nubia', 'horn', 'swahili_coast', 'zanj_sea', 'arabian_sea', 'bay_of_bengal',
          'sumatra_java', 'se_asia_mainland', 'south_china_sea', 'south_china', 'north_china', 'indonesian_seas',
          'carpathians', 'pontic_steppe', 'rus', 'mongolia'],
        ['scandinavia', 'baltic_east', 'tibet', 'korea', 'japan', 'chad', 'madagascar', 'russia_north', 'siberia_west',
          'guinea_coast'],
        [wiki('Ibn Battuta'), wiki('Rihla')]),
      s(1520, 'Piri Reis',
        "The Ottoman admiral Piri Reis drew his world map in 1513 using a lost chart of Columbus, showing the Caribbean and the coast of Brazil; his Kitab-ı Bahriye is a sailing guide to the whole Mediterranean.",
        [...WEST_EUROPE, ...MED_CORE, ...NEAR_EAST, ...INDIA, 'maghreb', 'central_asia', 'kazakh_steppe', 'tarim',
          'sahara', 'sahel_west', 'nubia', 'horn', 'swahili_coast', 'zanj_sea', 'arabian_sea', 'bay_of_bengal',
          'sumatra_java', 'se_asia_mainland', 'south_china_sea', 'south_china', 'north_china', 'indonesian_seas',
          'carpathians', 'pontic_steppe', 'rus', 'mongolia', 'scandinavia', 'baltic_east', 'guinea_coast',
          'atlantic_north'],
        ['caribbean', 'brazil_east', 'atlantic_south', 'southern_africa', 'congo', 'angola', 'madagascar', 'tibet',
          'korea', 'japan', 'russia_north', 'siberia_west'],
        [wiki('Piri Reis map'), wiki('Kitab-ı Bahriye')]),
    ],
  },
  {
    id: 'india',
    name: 'India',
    home: { name: 'Pataliputra', lngLat: [85.14, 25.6] },
    until: 1500,
    snapshots: [
      s(-250, 'The Mauryan Empire',
        "Ashoka's Rock Edict XIII names five Greek kings, from Antiochus in Syria to Magas in Cyrene, to whom he sent envoys; his son Mahinda carried Buddhism to Sri Lanka. Suvarnabhumi, the Land of Gold, lay to the east.",
        [...INDIA, 'central_asia', 'persia', 'arabian_sea', 'bay_of_bengal'],
        ['mesopotamia', 'levant', 'egypt', 'libya', 'balkans', 'anatolia', 'mediterranean', 'tibet', 'se_asia_mainland',
          'arabia', 'persian_gulf'],
        [wiki('Edicts of Ashoka'), wiki('Mahinda (Buddhist monk)'), wiki('Suvarnabhumi')]),
      s(150, 'Monsoon trade with Rome',
        'Roman ships came every year with the monsoon to Muziris and Arikamedu; the Milinda Panha lists ports from Alexandria to China. Indian merchants and priests carried their culture to Funan and the islands of South-East Asia.',
        [...INDIA, 'central_asia', 'persia', 'arabian_sea', 'bay_of_bengal', 'tarim', 'arabia', 'red_sea', 'persian_gulf',
          'mesopotamia', 'egypt', 'se_asia_mainland'],
        ['levant', 'mediterranean', 'italy', 'anatolia', 'north_china', 'south_china', 'sumatra_java', 'horn',
          'swahili_coast', 'tibet', 'indonesian_seas'],
        [wiki('Muziris papyrus'), wiki('Milinda Panha'), wiki('Indo-Roman trade relations')]),
      s(1030, 'The Chola navy',
        'Rajendra Chola sent a fleet against Srivijaya in Sumatra and the Malay peninsula (1025) and embassies to Song China (1015, 1033); Tamil merchant guilds traded from Arabia to Guangzhou.',
        [...INDIA, 'central_asia', 'persia', 'arabian_sea', 'bay_of_bengal', 'arabia', 'red_sea', 'persian_gulf',
          'mesopotamia', 'se_asia_mainland', 'sumatra_java', 'indonesian_seas', 'south_china_sea', 'south_china'],
        ['north_china', 'tibet', 'egypt', 'horn', 'swahili_coast', 'mediterranean', 'borneo', 'tarim', 'east_indonesia'],
        [wiki('Chola invasion of Srivijaya'), wiki('Rajendra I'), wiki('Ainnurruvar')]),
    ],
  },
  {
    id: 'norse',
    name: 'Norse',
    home: { name: 'Norway', lngLat: [10.4, 63.43] },
    until: 1300,
    snapshots: [
      s(1000, 'The Viking Age',
        'Norse ships sailed from Vinland in North America to Constantinople (Miklagard) and down the Volga toward the Caspian and Baghdad (Serkland). Ohthere told King Alfred of his voyage to the White Sea around 890.',
        ['scandinavia', 'baltic_east', 'north_sea_baltic', 'britain', 'ireland', 'iceland', 'greenland', 'gaul', 'germania',
          'rus', 'russia_north', 'pontic_steppe', 'black_sea', 'balkans'],
        ['canada_east', 'canada_arctic', 'atlantic_north', 'anatolia', 'italy', 'iberia', 'mediterranean', 'caspian',
          'persia', 'mesopotamia', 'levant', 'carpathians', 'kazakh_steppe'],
        [wiki('Saga of the Greenlanders'), wiki('Ohthere of Hålogaland'), wiki('Varangians'),
          wiki('Ingvar the Far-Travelled')]),
    ],
  },
  {
    id: 'korea',
    name: 'Joseon Korea',
    home: { name: 'Hanseong (Seoul)', lngLat: [126.98, 37.57] },
    until: 1600,
    snapshots: [
      s(1402, 'The Kangnido map',
        'The Kangnido (1402), made in Seoul from Chinese maps of the Mongol era, is the oldest East Asian map to show Europe and a recognisable Africa with its southern tip; Japan and Korea are drawn large and in detail.',
        ['korea', 'japan', 'north_china', 'south_china', 'manchuria', 'mongolia', 'east_china_sea'],
        ['tarim', 'central_asia', 'tibet', 'indus', 'ganges', 'deccan', 'se_asia_mainland', 'sumatra_java', 'arabia',
          'persia', 'mesopotamia', 'levant', 'egypt', 'maghreb', 'iberia', 'gaul', 'germania', 'italy', 'balkans',
          'anatolia', 'mediterranean', 'southern_africa', 'sahara', 'swahili_coast', 'horn', 'pontic_steppe', 'rus',
          'kazakh_steppe', 'south_china_sea'],
        [wiki('Kangnido')]),
    ],
  },
  {
    id: 'mali',
    name: 'Mali Empire',
    home: { name: 'Niani', lngLat: [-8.38, 11.38] },
    until: 1600,
    snapshots: [
      s(1330, 'After Mansa Musa\'s pilgrimage',
        "Mansa Musa's pilgrimage to Mecca (1324) went through Cairo; al-Umari recorded that an earlier king had sent a fleet into the Atlantic that never came back. Caravans linked Mali to the Maghreb and Egypt.",
        ['sahel_west', 'sahara', 'maghreb', 'egypt', 'arabia', 'red_sea', 'libya'],
        ['guinea_coast', 'chad', 'nubia', 'levant', 'mesopotamia', 'iberia', 'mediterranean', 'atlantic_north'],
        [wiki('Mansa Musa'), wiki('Ibn Fadlallah al-Umari'), wiki('Abu Bakr II')]),
    ],
  },
  {
    id: 'aztec',
    name: 'Aztecs',
    home: { name: 'Tenochtitlan', lngLat: [-99.13, 19.43] },
    until: 1521,
    snapshots: [
      s(1500, 'The Triple Alliance',
        'The Codex Mendoza lists tribute from the Gulf coast to Xoconochco on the Pacific; pochteca merchants traded with the Maya. Turquoise came from the Pueblo lands far to the north, and the Mexica told of Aztlán, their homeland in the north.',
        ['mesoamerica'],
        ['mexico_north', 'na_west', 'isthmus'],
        [wiki('Codex Mendoza'), wiki('Pochteca'), wiki('Aztlán')]),
    ],
  },
  {
    id: 'inca',
    name: 'Incas',
    home: { name: 'Cusco', lngLat: [-71.97, -13.53] },
    until: 1533,
    snapshots: [
      s(1520, 'Tawantinsuyu',
        'The Inca road system ran from southern Colombia to the Maule river in Chile. The Antisuyu quarter faced the Amazon forests the Incas never conquered; Sarmiento de Gamboa later wrote of a voyage by Túpac Yupanqui to islands in the Pacific.',
        ['andes', 'chile'],
        ['gran_colombia', 'amazon', 'plata', 'pacific_se'],
        [wiki('Inca Empire'), wiki('Inca road system'), wiki('Pedro Sarmiento de Gamboa')]),
    ],
  },
  {
    id: 'polynesia',
    name: 'Polynesians',
    home: { name: 'Raiatea', lngLat: [-151.44, -16.83] },
    until: 1800,
    snapshots: [
      s(1300, 'Voyaging navigators',
        'By about 1300 Polynesian navigators had settled Hawaii, Rapa Nui and Aotearoa (New Zealand). Sweet potato and genetic evidence show contact with South America around 1200. Tupaia\'s chart (1769) still named some 70 islands.',
        ['polynesia', 'hawaii', 'new_zealand'],
        ['melanesia', 'andes', 'pacific_se'],
        [wiki('Polynesian navigation'), wiki('Tupaia'),
          doi('Ioannidis et al. 2020, Native American gene flow into Polynesia predating Easter Island settlement, Nature', '10.1038/s41586-020-2487-2'),
          doi('Wilmshurst et al. 2011, High-precision radiocarbon dating shows recent and rapid initial human colonization of East Polynesia, PNAS', '10.1073/pnas.1015876108')]),
    ],
  },
];

/** The snapshot in force in `year`: the latest one that started by then, else the first. */
export function snapshotAt(view: Viewpoint, year: number): { snapshot: Snapshot; inRange: boolean } {
  const first = view.snapshots[0];
  let snapshot = first;
  for (const sn of view.snapshots) if (sn.year <= year) snapshot = sn;
  return { snapshot, inRange: year >= first.year && year <= view.until };
}

const EARTH_KM = 6371;
function distanceKm(lng: number, lat: number, [lng2, lat2]: [number, number]): number {
  const rad = Math.PI / 180;
  const dLat = (lat2 - lat) * rad;
  const dLng = (lng2 - lng) * rad;
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat * rad) * Math.cos(lat2 * rad) * Math.sin(dLng / 2) ** 2;
  return 2 * EARTH_KM * Math.asin(Math.min(1, Math.sqrt(a)));
}

/** A viewpoint with no record for the year counts as this much farther away. */
export const OUT_OF_RANGE_KM = 2000;

/**
 * The people whose world a click on the map shows: the closest home, preferring those with a record
 * for the year (a click on Greece in 1500 means Western Europe, a click on China in 450 BC still China).
 */
export function pickViewpoint(lng: number, lat: number, year: number, views: Viewpoint[] = VIEWPOINTS): Viewpoint {
  const score = (v: Viewpoint) =>
    distanceKm(lng, lat, v.home.lngLat) + (snapshotAt(v, year).inRange ? 0 : OUT_OF_RANGE_KM);
  return views.reduce((best, v) => (score(v) < score(best) ? v : best));
}
