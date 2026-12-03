import type { StoneToneKey } from './granites';

export type RealizationCategory = 'nagrobki' | 'blaty' | 'schody';
export type RealizationStyle = 'klasyczny' | 'nowoczesny';

export interface GalleryItem {
  id: string;
  title: string;
  category: RealizationCategory;
  filterGroup: 'nagrobki' | 'blaty-schody';
  categoryLabel: string;
  location: string;
  stoneId: string;
  stoneName: string;
  toneKey: StoneToneKey;
  style: RealizationStyle;
  finish: string;
  highlight: string;
  year: number;
  dimensions: string;
  description: string;
  image: string;
  placeholderTone: string;
}

export const GALLERY_ITEMS: GalleryItem[] = [
  {
    id: 'realizacja-01',
    title: 'Nagrobek pojedynczy o czystej linii',
    category: 'nagrobki',
    filterGroup: 'nagrobki',
    categoryLabel: 'Nagrobki',
    location: 'Lubomierz',
    stoneId: 'szwed',
    stoneName: 'Szwed',
    toneKey: 'dark',
    style: 'nowoczesny',
    finish: 'Poler · faza 3 mm',
    highlight: 'Monolityczna bryła i piaskowane linie geometryczne',
    year: 2025,
    dimensions: '100 × 200 cm',
    description:
      'Minimalistyczna bryła z czarnego granitu szwedzkiego z fazowanymi krawędziami, dyskretnym liternictwem piaskowanym oraz dopasowanym wazonem.',
    image: '/images/realizacja-01.jpg',
    placeholderTone: 'linear-gradient(145deg, #252629 0%, #161618 100%)',
  },
  {
    id: 'realizacja-02',
    title: 'Blat kuchenny w układzie L z wyspą',
    category: 'blaty',
    filterGroup: 'blaty-schody',
    categoryLabel: 'Blaty i schody',
    location: 'Jelenia Góra',
    stoneId: 'nero-zimbabwe',
    stoneName: 'Nero Zimbabwe',
    toneKey: 'dark',
    style: 'nowoczesny',
    finish: 'Satyna (mat) · 3 cm',
    highlight: 'Zlew podwieszany i płyta zlicowana z kamieniem',
    year: 2025,
    dimensions: '4,8 mb · grubość 3 cm',
    description:
      'Satynowane wykończenie powierzchni o niskim odbiciu światła z precyzyjnym wycięciem pod zlew podwieszany oraz zlicowaną płytą indukcyjną.',
    image: '/images/realizacja-02.jpg',
    placeholderTone: 'linear-gradient(135deg, #222224 0%, #121213 100%)',
  },
  {
    id: 'realizacja-03',
    title: 'Nagrobek podwójny z pełnym cokołem',
    category: 'nagrobki',
    filterGroup: 'nagrobki',
    categoryLabel: 'Nagrobki',
    location: 'Gryfów Śląski',
    stoneId: 'strzegom',
    stoneName: 'Strzegom',
    toneKey: 'light',
    style: 'klasyczny',
    finish: 'Poler · obrzeże ćwierćwałek',
    highlight: 'Lokalny granit dolnośląski i toczony wazon',
    year: 2024,
    dimensions: '160 × 220 cm',
    description:
      'Klasyczna kompozycja z lokalnego granitu strzegomskiego, wykończona polerowanym obrzeżem, pełnym cokołem fundamentowym i toczonym wazonem.',
    image: '/images/realizacja-03.jpg',
    placeholderTone: 'linear-gradient(145deg, #d7d3cb 0%, #c0bbb1 100%)',
  },
  {
    id: 'realizacja-04',
    title: 'Schody wejściowe z podstopnicami',
    category: 'schody',
    filterGroup: 'blaty-schody',
    categoryLabel: 'Blaty i schody',
    location: 'Lwówek Śląski',
    stoneId: 'strzegom',
    stoneName: 'Strzegom',
    toneKey: 'light',
    style: 'klasyczny',
    finish: 'Płomień + polerowane czoła',
    highlight: 'Antypoślizgowe stopnice odporne na mróz',
    year: 2024,
    dimensions: '9 stopni · płomieniowane',
    description:
      'Zewnętrzne stopnie wejściowe łączące bezpieczną, szorstką powierzchnię płomieniowaną z eleganckimi, polerowanymi podstopnicami i czołami.',
    image: '/images/realizacja-04.jpg',
    placeholderTone: 'linear-gradient(145deg, #dad6ce 0%, #c6c1b7 100%)',
  },
  {
    id: 'realizacja-05',
    title: 'Nagrobek pojedynczy z wstawką krzyża',
    category: 'nagrobki',
    filterGroup: 'nagrobki',
    categoryLabel: 'Nagrobki',
    location: 'Pasiecznik',
    stoneId: 'impala',
    stoneName: 'Impala',
    toneKey: 'medium',
    style: 'klasyczny',
    finish: 'Poler · relief krzyża',
    highlight: 'Ręcznie dopracowany profil tablicy napisowej',
    year: 2024,
    dimensions: '95 × 195 cm',
    description:
      'Stonowana grafitowa forma w granicie Impala z subtelnym, zintegrowanym motywem krzyża i ręcznie wyprowadzonymi fazami krawędzi.',
    image: '/images/realizacja-05.jpg',
    placeholderTone: 'linear-gradient(145deg, #57585b 0%, #3d3e40 100%)',
  },
  {
    id: 'realizacja-06',
    title: 'Jasny blat kuchenny z parapetem',
    category: 'blaty',
    filterGroup: 'blaty-schody',
    categoryLabel: 'Blaty i schody',
    location: 'Świeradów-Zdrój',
    stoneId: 'kashmir-white',
    stoneName: 'Kashmir White',
    toneKey: 'medium',
    style: 'nowoczesny',
    finish: 'Poler · łączenie na styk',
    highlight: 'Płynne przejście blatu w parapet okienny',
    year: 2025,
    dimensions: '3,4 mb · litera L',
    description:
      'Ciepły, kremowo-mineralny blat kuchenny w granicie Kashmir White, płynnie połączony z parapetem okiennym przy zachowaniu jednolitego rysunku płyty.',
    image: '/images/realizacja-06.jpg',
    placeholderTone: 'linear-gradient(145deg, #e5e1d8 0%, #cfc9be 100%)',
  },
  {
    id: 'realizacja-07',
    title: 'Nagrobek urnowy w układzie poziomym',
    category: 'nagrobki',
    filterGroup: 'nagrobki',
    categoryLabel: 'Nagrobki',
    location: 'Wleń',
    stoneId: 'orion-multicolor',
    stoneName: 'Orion Multicolor',
    toneKey: 'medium',
    style: 'nowoczesny',
    finish: 'Poler · opaska żwirowa',
    highlight: 'Wyrazisty rysunek warstw mineralnych',
    year: 2025,
    dimensions: '80 × 110 cm',
    description:
      'Kompaktowa, horyzontalna forma nagrobna w granicie Orion Multicolor o głębokim użyleniu, uzupełniona minimalistyczną opaską z drobnego kruszywa.',
    image: '/images/realizacja-07.jpg',
    placeholderTone: 'linear-gradient(145deg, #6e5950 0%, #443c3a 100%)',
  },
  {
    id: 'realizacja-08',
    title: 'Parapety wewnętrzne i okładzina kominka',
    category: 'schody',
    filterGroup: 'blaty-schody',
    categoryLabel: 'Blaty i schody',
    location: 'Jelenia Góra',
    stoneId: 'impala',
    stoneName: 'Impala',
    toneKey: 'medium',
    style: 'nowoczesny',
    finish: 'Poler · cięcie 45°',
    highlight: 'Jednolita zabudowa paleniska i parapetów',
    year: 2024,
    dimensions: '11 elementów · poler',
    description:
      'Komplet parapetów wewnętrznych z delikatnym ćwierćwałkiem oraz monolityczna zabudowa paleniska wykonana z jednego bloku granitu Impala.',
    image: '/images/realizacja-08.jpg',
    placeholderTone: 'linear-gradient(145deg, #525356 0%, #37383a 100%)',
  },
];
