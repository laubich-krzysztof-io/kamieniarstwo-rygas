export type StoneOriginCategory = 'rygas' | 'precious';
export type RockType = 'Granit / Dioryt' | 'Kwarcyt' | 'Marmur' | 'Onyks / Labradoryt';
export type TransportMode = 'sea' | 'rail';

export interface StoneOrigin {
  id: string;
  name: string;
  country: string;
  countryIso: string; // ISO 3166-1 numeric (matching world-atlas countries-110m.json)
  region: string;
  coordinates: [number, number]; // [lng, lat]
  category: StoneOriginCategory;
  rockType: RockType;
  rarityLabel: string;
  priceTier: string;
  description: string;
  highlights: string[];
  swatchStyle: string;
  image?: string;
  graniteId?: string;
  routeId: string;
  transitTime: string;
  transportBadge: string;
  distanceKm: number;
}

export interface LogisticsHub {
  id: string;
  name: string;
  country: string;
  type: 'seaport' | 'railhub';
  coordinates: [number, number];
  role: string;
  details: string;
  volumeNote: string;
}

export interface TradeRoute {
  id: string;
  name: string;
  mode: TransportMode;
  fromLabel: string;
  toLabel: string;
  waypoints: [number, number][]; // [lng, lat]
  transitDays: string;
  containerSpec: string;
  customsNote: string;
  description: string;
  hubs: string[];
  stoneIds: string[];
}

export interface ExportLeader {
  id: string;
  country: string;
  countryIso: string;
  specialty: string;
  shareLabel: string;
  strengthPercent: number;
  flagshipStones: string;
  role: string;
}

export const WORKSHOP_ORIGIN = {
  id: 'pasiecznik',
  name: 'Kamieniarstwo Marcin Rygas',
  location: 'Pasiecznik 2 · Dolny Śląsk, Polska',
  coordinates: [15.58, 50.98] as [number, number],
  description:
    'Własna pracownia obróbki kamienia naturalnego działająca od 2004 roku. Tutaj trafiają wyselekcjonowane płyty z Polski, Skandynawii, Indii i Afryki.',
};

export const STONE_ORIGINS: StoneOrigin[] = [
  // === KAMIENIE Z OFERTY KAMIENIARSTWO MARCIN RYGAS (6) ===
  {
    id: 'strzegom',
    name: 'Granit Strzegom',
    country: 'Polska',
    countryIso: '616',
    region: 'Dolny Śląsk · Masyw Strzegom-Sobótka',
    coordinates: [16.35, 50.96],
    category: 'rygas',
    rockType: 'Granit / Dioryt',
    rarityLabel: 'Złoże lokalne · Wzornik Rygas',
    priceTier: 'Klasa I · Bazowa',
    description:
      'Jeden z najbardziej rozpoznawalnych granitów Europy Środkowej. Jasnoszary, średnioziarnisty, o wysokiej odporności na mróz i ścieranie.',
    highlights: ['Niska nasiąkliwość', 'Wysoka mrozoodporność', 'Lokalny surowiec z Dolnego Śląska'],
    swatchStyle:
      'radial-gradient(circle at 30% 30%, #e4e1da 0%, #cfcbc3 55%, #b9b5ac 100%)',
    image: '/images/granit-strzegom.jpg',
    graniteId: 'strzegom',
    routeId: 'rail-med-eu',
    transitTime: '1 dzień (transport lokalny)',
    transportBadge: 'Dolny Śląsk · 65 km',
    distanceKm: 65,
  },
  {
    id: 'szwed',
    name: 'Granit Szwed',
    country: 'Szwecja',
    countryIso: '752',
    region: 'Småland / Blekinge · Tarcza Bałtycka',
    coordinates: [15.1, 56.25],
    category: 'rygas',
    rockType: 'Granit / Dioryt',
    rarityLabel: 'Skandynawski premium · Wzornik Rygas',
    priceTier: 'Klasa III · Premium',
    description:
      'Głęboko czarny dioryt skandynawski o bardzo drobnej, zwartej strukturze. Uznawany za wzorzec trwałości w wymagającym klimacie.',
    highlights: ['Ekstremalna gęstość', 'Lustrzany czarny poler', 'Odporność na cykl zamarzania'],
    swatchStyle: 'linear-gradient(145deg, #1d1e20 0%, #0f1011 60%, #252629 100%)',
    image: '/images/granit-szwed.jpg',
    graniteId: 'szwed',
    routeId: 'sea-scandinavia',
    transitTime: '3–5 dni (Bałtyk → Gdynia)',
    transportBadge: 'Prom / Kontener + ląd',
    distanceKm: 640,
  },
  {
    id: 'kashmir-white',
    name: 'Kashmir White',
    country: 'Indie',
    countryIso: '356',
    region: 'Tamil Nadu · Okolice Madurai',
    coordinates: [78.12, 9.92],
    category: 'rygas',
    rockType: 'Granit / Dioryt',
    rarityLabel: 'Import z Indii · Wzornik Rygas',
    priceTier: 'Klasa II · Średnia',
    description:
      'Szlachetny jasny granit o kremowo-srebrzystym tle z mineralnymi akcentami w odcieniach szarości i głębokiego burgundu.',
    highlights: ['Delikatne użylenie', 'Szlachetny połysk', 'Ceniony na blaty i wnętrza'],
    swatchStyle: 'linear-gradient(125deg, #ebe8e1 0%, #d8d3ca 50%, #e6e1d9 100%)',
    image: '/images/granit-kashmir-white.jpg',
    graniteId: 'kashmir-white',
    routeId: 'sea-india-eu',
    transitTime: '28–36 dni (Suez → Gdańsk / Rotterdam)',
    transportBadge: "Kontenerowiec 20'DC",
    distanceKm: 7350,
  },
  {
    id: 'orion-multicolor',
    name: 'Orion Multicolor',
    country: 'Indie',
    countryIso: '356',
    region: 'Karnataka / Andhra Pradesh',
    coordinates: [77.5, 13.8],
    category: 'rygas',
    rockType: 'Granit / Dioryt',
    rarityLabel: 'Import z Indii · Wzornik Rygas',
    priceTier: 'Klasa II · Średnia',
    description:
      'Dynamiczny kamień o falującym rysunku łączącym grafit, ciepły brąz i odcienie czerwieni. Każda płyta ma niepowtarzalny układ warstw.',
    highlights: ['Falujący rysunek warstw', 'Wysoka twardość', 'Wyrazisty charakter'],
    swatchStyle:
      'linear-gradient(135deg, #8a5848 0%, #484240 48%, #9e8259 80%, #2a282a 100%)',
    image: '/images/granit-orion-multicolor.jpg',
    graniteId: 'orion-multicolor',
    routeId: 'sea-india-eu',
    transitTime: '28–36 dni (Suez → Gdańsk / Rotterdam)',
    transportBadge: "Kontenerowiec 20'DC",
    distanceKm: 7020,
  },
  {
    id: 'impala',
    name: 'Granit Impala',
    country: 'RPA',
    countryIso: '710',
    region: 'Rustenburg · Kompleks Bushveld',
    coordinates: [27.24, -25.67],
    category: 'rygas',
    rockType: 'Granit / Dioryt',
    rarityLabel: 'Import z RPA · Wzornik Rygas',
    priceTier: 'Klasa II · Średnia',
    description:
      'Ciemnoszary, drobnoziarnisty granit (gabro) o bardzo równomiernej strukturze. Odporny na zarysowania i intensywne użytkowanie.',
    highlights: ['Zwarta struktura', 'Uniwersalny grafitowy ton', 'Odporność na zarysowania'],
    swatchStyle: 'linear-gradient(145deg, #525356 0%, #3a3b3d 55%, #494a4d 100%)',
    image: '/images/granit-impala.jpg',
    graniteId: 'impala',
    routeId: 'sea-africa-eu',
    transitTime: '30–38 dni (Durban → Antwerpia / Gdańsk)',
    transportBadge: "Kontenerowiec 20'DC",
    distanceKm: 8590,
  },
  {
    id: 'nero-zimbabwe',
    name: 'Nero Zimbabwe',
    country: 'Zimbabwe',
    countryIso: '716',
    region: 'Mutoko · Północno-wschodnie Zimbabwe',
    coordinates: [32.22, -17.4],
    category: 'rygas',
    rockType: 'Granit / Dioryt',
    rarityLabel: 'Import z Afryki · Wzornik Rygas',
    priceTier: 'Klasa III · Premium',
    description:
      'Architektoniczna, jednolita czerń z subtelnym kwarcowym połyskiem. Doskonale prezentuje się zarówno w polerze, jak i w satynie.',
    highlights: ['Jednolita głęboka czerń', 'Dostępny w macie i polerze', 'Minimalistyczna bryła'],
    swatchStyle: 'linear-gradient(160deg, #1b1b1c 0%, #0d0d0e 65%, #222224 100%)',
    image: '/images/granit-nero-zimbabwe.jpg',
    graniteId: 'nero-zimbabwe',
    routeId: 'sea-africa-eu',
    transitTime: '32–40 dni (Beira / Durban → Rotterdam / Gdańsk)',
    transportBadge: "Kontenerowiec 20'DC",
    distanceKm: 7740,
  },

  // === NAJCENNIEJSZE KAMIENIE ŚWIATA (10) ===
  {
    id: 'calacatta-gold',
    name: 'Calacatta Gold & Statuario',
    country: 'Włochy',
    countryIso: '380',
    region: 'Carrara · Alpy Apuańskie',
    coordinates: [10.1, 44.08],
    category: 'precious',
    rockType: 'Marmur',
    rarityLabel: 'Najcenniejsze złoża świata',
    priceTier: 'Ultra-Luxury · Selekcja blokowa',
    description:
      'Ikony klasycznego luksusu z historycznych kamieniołomów w Toskanii. Krystalicznie białe tło przecięte wyrazistymi złotymi i szarymi żyłami.',
    highlights: ['Możliwość bookmatchingu', 'Najwyższy prestiż architektoniczny', 'Ograniczona podaż czystych bloków'],
    swatchStyle:
      'linear-gradient(125deg, #fcfaf5 0%, #f1ece1 42%, #c9ab78 46%, #f9f6ef 52%, #9a968e 78%, #faf8f3 100%)',
    image: '/images/world-calacatta-gold.webp',
    routeId: 'rail-med-eu',
    transitTime: '3–5 dni (kolej intermodalna / Brenner)',
    transportBadge: 'Marina di Carrara → Kolej UE',
    distanceKm: 870,
  },
  {
    id: 'portoro',
    name: 'Marmur Portoro',
    country: 'Włochy',
    countryIso: '380',
    region: 'Portovenere · Zatoka La Spezia',
    coordinates: [9.83, 44.05],
    category: 'precious',
    rockType: 'Marmur',
    rarityLabel: 'Rzadkie złoże historyczne',
    priceTier: 'Ultra-Luxury · Kolekcjonerski',
    description:
      'Jeden z najdroższych czarnych marmurów świata o głębokim atramentowym tle i intensywnych, miodowo-złotych żyłach kalcytu.',
    highlights: ['Ściśle ograniczony obszar wydobycia', 'Dramatyczny złoty rysunek', 'Wnętrza pałacowe i jachty'],
    swatchStyle:
      'linear-gradient(130deg, #141415 0%, #1d1c1a 38%, #cfa04c 42%, #111112 49%, #b88738 74%, #151516 100%)',
    image: '/images/world-portoro.webp',
    routeId: 'rail-med-eu',
    transitTime: '3–5 dni (kolej intermodalna / Brenner)',
    transportBadge: 'La Spezia / Carrara → Kolej UE',
    distanceKm: 885,
  },
  {
    id: 'patagonia-quartzite',
    name: 'Patagonia Quartzite',
    country: 'Brazylia',
    countryIso: '076',
    region: 'Espírito Santo / Bahia',
    coordinates: [-40.5, -18.5],
    category: 'precious',
    rockType: 'Kwarcyt',
    rarityLabel: 'Najcenniejsze złoża świata',
    priceTier: 'Ultra-Luxury · Podświetlany',
    description:
      'Naturalny kwarcyt o strukturze przypominającej obraz malarski — przeplatające się przezierne kryształy kwarcu, beż, złoto i czarne łuski biotytu.',
    highlights: ['Przezierny — efekt podświetlenia LED', 'Twardszy od granitu', 'Unikatowe slaby wielkoformatowe'],
    swatchStyle:
      'linear-gradient(135deg, #efe8da 0%, #c8b698 30%, #2f2b27 52%, #e6dcc8 72%, #9d7e54 100%)',
    image: '/images/world-patagonia-quartzite.webp',
    routeId: 'sea-brazil-eu',
    transitTime: '22–28 dni (Vitória → Carrara / Rotterdam)',
    transportBadge: "Kontenerowiec 20'DC",
    distanceKm: 9380,
  },
  {
    id: 'azul-bahia',
    name: 'Azul Bahia (Blue Bahia)',
    country: 'Brazylia',
    countryIso: '076',
    region: 'Itaju do Colônia · Stan Bahia',
    coordinates: [-39.72, -15.14],
    category: 'precious',
    rockType: 'Granit / Dioryt',
    rarityLabel: 'Najcenniejszy „granit” świata',
    priceTier: 'Ultra-Luxury · Egzotyczny',
    description:
      'Słynny błękitny kamień z Brazylii (geologicznie sodalit/syenit), osiągający najwyższe ceny wśród granitów dzięki intensywnej oceanicznej barwie.',
    highlights: ['Naturalny błękit sodalitowy', 'Bardzo rzadkie złoże', 'Wyjątkowa głębia po wypolerowaniu'],
    swatchStyle:
      'linear-gradient(140deg, #1c4e7a 0%, #3a7ab0 45%, #e6e4de 58%, #15395b 100%)',
    image: '/images/world-azul-bahia.webp',
    routeId: 'sea-brazil-eu',
    transitTime: '22–28 dni (Salvador → Carrara / Rotterdam)',
    transportBadge: "Kontenerowiec 20'DC",
    distanceKm: 9040,
  },
  {
    id: 'azul-macaubas',
    name: 'Azul Macaubas',
    country: 'Brazylia',
    countryIso: '076',
    region: 'Macaúbas · Stan Bahia',
    coordinates: [-42.7, -13.02],
    category: 'precious',
    rockType: 'Kwarcyt',
    rarityLabel: 'Rzadki kwarcyt błękitny',
    priceTier: 'Ultra-Luxury · Egzotyczny',
    description:
      'Ekskluzywny brazylijski kwarcyt o chłodnych, błękitno-lodowych pasmach powstałych dzięki domieszkom dumortierytu.',
    highlights: ['Wysoka twardość i odporność', 'Rzadki niebieski odcień kwarcytu', 'Wrażliwa logistyka blokowa'],
    swatchStyle:
      'linear-gradient(120deg, #d8e4ec 0%, #5c89ad 45%, #eef3f6 70%, #3c6587 100%)',
    image: '/images/world-azul-macaubas.webp',
    routeId: 'sea-brazil-eu',
    transitTime: '22–28 dni (Vitória → Carrara / Rotterdam)',
    transportBadge: "Kontenerowiec 20'DC",
    distanceKm: 9090,
  },
  {
    id: 'lemurian-blue',
    name: 'Labradoryt Lemurian Blue',
    country: 'Madagaskar',
    countryIso: '450',
    region: 'Południowy Madagaskar · Rejon Bekily',
    coordinates: [45.32, -24.22],
    category: 'precious',
    rockType: 'Onyks / Labradoryt',
    rarityLabel: 'Kamień o charakterze półszlachetnym',
    priceTier: 'Ultra-Luxury · Opalizujący',
    description:
      'Ciemny anortozyt wypełniony kryształami labradorytu, które pod wpływem światła mienią się intensywnym błękitem, turkusem i szmaragdem.',
    highlights: ['Zjawisko labradoryzacji (iryzacji)', 'Półszlachetne inkluzje mineralne', 'Trudna dostępność dużych slabów'],
    swatchStyle:
      'linear-gradient(135deg, #1a2126 0%, #1c5b6e 40%, #2d8793 52%, #181c20 80%, #326e68 100%)',
    image: '/images/world-lemurian-blue.webp',
    routeId: 'sea-africa-eu',
    transitTime: '32–42 dni (Toamasina → Antwerpia / Carrara)',
    transportBadge: "Kontenerowiec 20'DC",
    distanceKm: 8820,
  },
  {
    id: 'blue-pearl',
    name: 'Blue Pearl & Emerald Pearl',
    country: 'Norwegia',
    countryIso: '578',
    region: 'Larvik · Fiord Oslo',
    coordinates: [10.03, 59.05],
    category: 'precious',
    rockType: 'Granit / Dioryt',
    rarityLabel: 'Unikat skandynawski',
    priceTier: 'Premium / Luxury',
    description:
      'Słynne norweskie larwikity o dużych, perłowo połyskujących kryształach skaleni w odcieniach stalowego błękitu i głębokiej zieleni.',
    highlights: ['Perłowy refleks kryształów', 'Eksport na cały świat', 'Wysoka odporność na warunki zewnętrzne'],
    swatchStyle:
      'linear-gradient(145deg, #2d3e4a 0%, #4d6a7a 42%, #233039 75%, #5b7885 100%)',
    image: '/images/world-blue-pearl.webp',
    routeId: 'sea-scandinavia',
    transitTime: '4–6 dni (Larvik → Hamburg / Gdynia)',
    transportBadge: 'Fracht bałtycko-północny',
    distanceKm: 980,
  },
  {
    id: 'afyon-onyx',
    name: 'Marmury i Trawertyny Afyon',
    country: 'Turcja',
    countryIso: '792',
    region: 'Afyonkarahisar / Denizli',
    coordinates: [30.54, 38.75],
    category: 'precious',
    rockType: 'Marmur',
    rarityLabel: 'Światowe zagłębie marmuru',
    priceTier: 'Premium / Eksport globalny',
    description:
      'Turcja odpowiada za ponad 40% światowego handlu marmurem i trawertynem. Złoża z Afyon słyną z ciepłych beżów, bieli i trawertynów.',
    highlights: ['Największy eksporter marmuru świata', 'Ogromna różnorodność złóż', 'Masowy eksport bloków i płyt'],
    swatchStyle:
      'linear-gradient(135deg, #efe7d9 0%, #d9cbb6 50%, #c6b399 100%)',
    image: '/images/world-afyon-trawertyn.webp',
    routeId: 'rail-med-eu',
    transitTime: '7–12 dni (Izmir / koleją przez Bałkany)',
    transportBadge: 'Morze Śródziemne / Intermodal',
    distanceKm: 1790,
  },
  {
    id: 'honey-onyx',
    name: 'Onyks Miodowy i Szmaragdowy',
    country: 'Pakistan / Iran',
    countryIso: '586',
    region: 'Beludżystan / Zachodni Azerbejdżan',
    coordinates: [64.4, 28.9],
    category: 'precious',
    rockType: 'Onyks / Labradoryt',
    rarityLabel: 'Kamień podświetlany',
    priceTier: 'Luxury · Dekoracyjny',
    description:
      'Wstęgowy onyks wapienny o pełnej przezierności, ceniony w architekturze luksusowej jako podświetlane ściany, recepcje i bary.',
    highlights: ['Pełna przepuszczalność światła', 'Ciepłe miodowe i zielone pasma', 'Wymaga precyzyjnego wzmacniania żywicą'],
    swatchStyle:
      'linear-gradient(125deg, #f3d69b 0%, #d49642 48%, #f8e7be 72%, #b67328 100%)',
    image: '/images/world-onyks-miodowy.webp',
    routeId: 'sea-india-eu',
    transitTime: '26–34 dni (Karaczi → Suez → Rotterdam)',
    transportBadge: "Kontenerowiec 20'DC",
    distanceKm: 4780,
  },
  {
    id: 'thassos-white',
    name: 'Marmur Thassos White',
    country: 'Grecja',
    countryIso: '300',
    region: 'Wyspa Thassos · Morze Egejskie',
    coordinates: [24.65, 40.68],
    category: 'precious',
    rockType: 'Marmur',
    rarityLabel: 'Najbielszy marmur świata',
    priceTier: 'Luxury · Architektoniczny',
    description:
      'Słynny grecki marmur o niemal śnieżnobiałej, drobnoziarnistej i jednolitej strukturze, odbijającej światło jak kryształ cukru.',
    highlights: ['Czysta, bezżyłowa biel', 'Właściwości chłodzące', 'Kluczowy eksport Grecji do Europy i Azji'],
    swatchStyle: 'linear-gradient(135deg, #ffffff 0%, #f5f3ee 60%, #eae7e0 100%)',
    image: '/images/world-thassos-white.webp',
    routeId: 'rail-med-eu',
    transitTime: '5–8 dni (Saloniki → kolej intermodalna UE)',
    transportBadge: 'Korytarz Bałkański / Kolej',
    distanceKm: 1340,
  },
];

export const LOGISTICS_HUBS: LogisticsHub[] = [
  {
    id: 'gdansk',
    name: 'Gdańsk (Baltic Hub) / Gdynia',
    country: 'Polska',
    type: 'seaport',
    coordinates: [18.65, 54.35],
    role: 'Główna brama morska dla Polski',
    details:
      'Obsługuje bezpośrednie kontenerowce oceaniczne z Azji i statki feederowe z portów ARA. Wyposażony w składy kamieniarskie i ciężkie suwnice.',
    volumeNote: "Kontenery 20'DC (21–22 t)",
  },
  {
    id: 'rotterdam',
    name: 'Rotterdam & Antwerpia',
    country: 'Holandia / Belgia',
    type: 'seaport',
    coordinates: [4.48, 51.92],
    role: 'Największe mega-porty Europy (ARA)',
    details:
      'Główny punkt przeładunku kontenerów z Chin, Indii, RPA i Brazylii. Rozległe parki składowe dla bloków i slabów z bezpośrednim łączem kolejowym.',
    volumeNote: 'Hub dla Europy Zach. i Środkowej',
  },
  {
    id: 'hamburg',
    name: 'Hamburg',
    country: 'Niemcy',
    type: 'seaport',
    coordinates: [9.99, 53.55],
    role: 'Północnoniemiecki hub intermodalny',
    details:
      'Kluczowy port alternatywny dla Polski i Niemiec; ciężkie kontenery 20-stopowe jadą stąd pociągami kontenerowymi prosto na Dolny Śląsk.',
    volumeNote: 'Kolej port → Dolny Śląsk',
  },
  {
    id: 'carrara-port',
    name: 'Marina di Carrara',
    country: 'Włochy',
    type: 'seaport',
    coordinates: [10.04, 44.04],
    role: 'Światowy port marmuru i bloków',
    details:
      'Historyczne centrum logistyczne obróbki kamienia. Przyjmuje surowe bloki z Brazylii, Indii i Afryki oraz wysyła luksusowe slaby na cały świat.',
    volumeNote: 'Specjalistyczne nabrzeża blokowe',
  },
  {
    id: 'malaszewicze',
    name: 'Małaszewicze',
    country: 'Polska (granica UE)',
    type: 'railhub',
    coordinates: [23.53, 52.03],
    role: 'Główny „suchy port” Nowego Jedwabnego Szlaku',
    details:
      'Kluczowy terminal przeładunkowy na granicy UE: kontenery z chińskich pociągów są tu przeładowywane z szerokiego toru (1520 mm) na europejski (1435 mm).',
    volumeNote: '14–18 dni z Chin (ekspres)',
  },
  {
    id: 'xiamen',
    name: 'Xiamen (Fujian)',
    country: 'Chiny',
    type: 'railhub',
    coordinates: [118.09, 24.48],
    role: 'Światowe centrum obróbki i eksportu kamienia',
    details:
      'Największe zagłębie przetwórstwa kamienia na świecie — sprowadza surowe bloki z całego globu i wysyła gotowe płyty drogą morską oraz koleją do UE.',
    volumeNote: 'Nr 1 w eksporcie gotowych płyt',
  },
  {
    id: 'duisburg',
    name: 'Duisburg',
    country: 'Niemcy',
    type: 'railhub',
    coordinates: [6.76, 51.43],
    role: 'Zachodni terminal kolejowy Chiny–Europa',
    details:
      'Największy śródlądowy port i węzeł kolejowy Europy, odbierający składy kontenerowe z Nowego Jedwabnego Szlaku.',
    volumeNote: 'Połączenie z Małaszewiczami',
  },
];

export const TRADE_ROUTES: TradeRoute[] = [
  {
    id: 'sea-india-eu',
    name: 'Szlak Morski: Indie i Azja Płd. → Europa',
    mode: 'sea',
    fromLabel: 'Chennai / Madurai / Karaczi',
    toLabel: 'Rotterdam → Gdańsk → Pasiecznik',
    waypoints: [
      [78.12, 9.92],
      [72.5, 11.0],
      [60.0, 14.5],
      [45.0, 12.2],
      [38.5, 20.5],
      [32.5, 30.2],
      [22.0, 34.8],
      [11.0, 36.8],
      [-5.6, 35.9],
      [-10.2, 42.5],
      [-3.5, 49.6],
      [4.48, 51.92],
      [9.99, 53.55],
      [18.65, 54.35],
      [15.58, 50.98],
    ],
    transitDays: '28–36 dni',
    containerSpec: "Kontener 20'DC · max 21–22 t (stojaki A-frame)",
    customsNote: 'Cło UE: 0% surowe bloki / ~3,7% płyty obrobione',
    description:
      'Główny korytarz dostaw granitów indyjskich (Kashmir White, Orion Multicolor) i onyksów przez Kanał Sueski, Gibraltar do portów ARA i Bałtyku.',
    hubs: ['rotterdam', 'hamburg', 'gdansk'],
    stoneIds: ['kashmir-white', 'orion-multicolor', 'honey-onyx'],
  },
  {
    id: 'sea-africa-eu',
    name: 'Szlak Morski: Afryka Południowa i Madagaskar → Europa',
    mode: 'sea',
    fromLabel: 'Durban / Beira / Toamasina',
    toLabel: 'Antwerpia / Rotterdam → Gdańsk',
    waypoints: [
      [32.22, -17.4],
      [31.0, -29.8],
      [18.4, -34.5],
      [4.0, -18.0],
      [-14.0, 4.0],
      [-17.8, 18.0],
      [-15.5, 30.0],
      [-10.2, 42.5],
      [-3.5, 49.6],
      [4.48, 51.92],
      [18.65, 54.35],
      [15.58, 50.98],
    ],
    transitDays: '30–40 dni',
    containerSpec: "Kontener 20'DC · ciężkie bloki i slaby",
    customsNote: 'Cło UE: 0% na bloki surowe (RPA / Zimbabwe)',
    description:
      'Trasa oceaniczna wokół Przylądka Dobrej Nadziei, którą płyną najtrwalsze czarne granity (Nero Zimbabwe, Impala) oraz labradoryty z Madagaskaru.',
    hubs: ['rotterdam', 'gdansk'],
    stoneIds: ['impala', 'nero-zimbabwe', 'lemurian-blue'],
  },
  {
    id: 'sea-brazil-eu',
    name: 'Szlak Atlantycki: Brazylia → Marina di Carrara & Rotterdam',
    mode: 'sea',
    fromLabel: 'Vitória / Salvador (Espírito Santo & Bahia)',
    toLabel: 'Marina di Carrara / Rotterdam → Polska',
    waypoints: [
      [-40.5, -18.5],
      [-34.5, -8.0],
      [-26.0, 10.0],
      [-16.0, 27.0],
      [-5.6, 35.9],
      [4.0, 39.5],
      [10.04, 44.04],
      [11.8, 47.3],
      [15.58, 50.98],
    ],
    transitDays: '22–28 dni',
    containerSpec: "Kontener 20'DC · zabezpieczone paczki slabów",
    customsNote: 'Część bloków cięta i żywicowana we Włoszech (Carrara)',
    description:
      'Korytarz transatlantycki dla brazylijskich kwarcytów (Patagonia, Azul Macaubas) i sodalitu Azul Bahia — trafiających głównie do Carrary i Rotterdamu.',
    hubs: ['carrara-port', 'rotterdam'],
    stoneIds: ['patagonia-quartzite', 'azul-bahia', 'azul-macaubas'],
  },
  {
    id: 'sea-scandinavia',
    name: 'Szlak Bałtycki: Skandynawia → Gdynia / Gdańsk',
    mode: 'sea',
    fromLabel: 'Karlshamn (Szwecja) & Larvik (Norwegia)',
    toLabel: 'Gdynia / Gdańsk → Pasiecznik',
    waypoints: [
      [10.03, 59.05],
      [11.8, 57.5],
      [15.1, 56.25],
      [18.65, 54.35],
      [15.58, 50.98],
    ],
    transitDays: '3–6 dni',
    containerSpec: 'Transport Ro-Ro / ciężkie naczepy blokowe',
    customsNote: 'Wewnątrzwspólnotowy / EOG — bez cła',
    description:
      'Krótka, niezawodna trasa morsko-lądowa dla szwedzkiego czarnego diorytu (Szwed) oraz norweskich larwikitów (Blue Pearl, Emerald Pearl).',
    hubs: ['gdansk'],
    stoneIds: ['szwed', 'blue-pearl'],
  },
  {
    id: 'rail-silk-road',
    name: 'Nowy Jedwabny Szlak (Kolej): Chiny → Małaszewicze → Europa',
    mode: 'rail',
    fromLabel: 'Xiamen / Xi’an (Chiny)',
    toLabel: 'Małaszewicze → Pasiecznik / Duisburg',
    waypoints: [
      [118.09, 24.48],
      [108.9, 34.3],
      [87.6, 43.8],
      [71.4, 51.1],
      [49.1, 55.8],
      [27.5, 53.9],
      [23.53, 52.03],
      [15.58, 50.98],
      [6.76, 51.43],
    ],
    transitDays: '14–18 dni',
    containerSpec: "Pociąg kontenerowy (20'DC / 40'HC · ekspres)",
    customsNote: 'Przeładunek szeroki tor → normalny w Małaszewiczach',
    description:
      'Szybka lądowa alternatywa wobec statków z zagłębia Fujian/Xiamen — wykorzystywana dla pilnych zamówień inwestycyjnych, próbek i gotowych elementów.',
    hubs: ['xiamen', 'malaszewicze', 'duisburg'],
    stoneIds: [],
  },
  {
    id: 'rail-med-eu',
    name: 'Kolej Intermodalna UE: Włochy / Grecja / Turcja → Dolny Śląsk',
    mode: 'rail',
    fromLabel: 'Afyon / Thassos / Marina di Carrara',
    toLabel: 'Przełęcz Brenner / Wiedeń → Pasiecznik',
    waypoints: [
      [30.54, 38.75],
      [24.65, 40.68],
      [16.37, 48.2],
      [15.58, 50.98],
      [11.5, 47.0],
      [10.04, 44.04],
    ],
    transitDays: '3–10 dni',
    containerSpec: 'Wagony intermodalne i naczepy ze stojakami A-frame',
    customsNote: 'Rynek UE (Włochy, Grecja) / Unia celna (Turcja)',
    description:
      'Europejska sieć kolejowo-drogowa łącząca włoskie marmury z Carrary, grecki Thassos i tureckie trawertyny z zakładami w Polsce.',
    hubs: ['carrara-port'],
    stoneIds: ['calacatta-gold', 'portoro', 'thassos-white', 'afyon-onyx', 'strzegom'],
  },
];

export const EXPORT_LEADERS: ExportLeader[] = [
  {
    id: 'china',
    country: 'Chiny',
    countryIso: '156',
    specialty: 'Gotowe wyroby i przetwórstwo (Fujian / Xiamen)',
    shareLabel: 'Nr 1 · Wyroby gotowe',
    strengthPercent: 98,
    flagshipStones: 'Granity, płyty cięte, nagrobki, reeksport bloków',
    role: 'Największy eksporter przetworzonego kamienia i największy importer surowych bloków na świecie.',
  },
  {
    id: 'india',
    country: 'Indie',
    countryIso: '356',
    specialty: 'Światowy lider eksportu granitu',
    shareLabel: 'Nr 1 · Granit',
    strengthPercent: 92,
    flagshipStones: 'Kashmir White, Black Galaxy, Orion Multicolor, Tan Brown',
    role: 'Dominuje w globalnej podaży surowych bloków i polerowanych slabów granitowych.',
  },
  {
    id: 'turkey',
    country: 'Turcja',
    countryIso: '792',
    specialty: 'Marmury i trawertyny (Afyon, Denizli)',
    shareLabel: '>40% · Marmur (wolumen)',
    strengthPercent: 88,
    flagshipStones: 'Trawertyn, marmury beżowe i białe, onyksy',
    role: 'Największy na świecie eksporter marmuru pod względem wolumenu wydobycia i eksportu.',
  },
  {
    id: 'brazil',
    country: 'Brazylia',
    countryIso: '076',
    specialty: 'Kwarcyty i granity egzotyczne (Espírito Santo)',
    shareLabel: 'Nr 2 · Granit i Kwarcyty',
    strengthPercent: 84,
    flagshipStones: 'Patagonia Quartzite, Azul Bahia, Azul Macaubas, Taj Mahal',
    role: 'Globalna potęga w najbardziej pożądanych, rzadkich kamieniach dekoracyjnych i podświetlanych.',
  },
  {
    id: 'italy',
    country: 'Włochy',
    countryIso: '380',
    specialty: 'Luksusowy marmur i technologia obróbki',
    shareLabel: 'Nr 1 · Segment Ultra-Luxury',
    strengthPercent: 80,
    flagshipStones: 'Calacatta Gold, Statuario, Carrara, Portoro',
    role: 'Światowy wyznacznik prestiżu, designu oraz centrum cięcia i żywicowania bloków z całego świata.',
  },
  {
    id: 'nordics-med',
    country: 'Norwegia, Grecja, Hiszpania',
    countryIso: '578',
    specialty: 'Wyspecjalizowane kamienie europejskie',
    shareLabel: 'Kluczowi eksporterzy UE/EOG',
    strengthPercent: 68,
    flagshipStones: 'Blue Pearl (NO), Thassos White (GR), Crema Marfil (ES)',
    role: 'Unikatowe złoża o światowej renomie, dostarczane bezpośrednio na rynek europejski i azjatycki.',
  },
];
