// The Bible translations bundled with the app. Every one here has to be free to
// redistribute — this app is published openly, and most modern Portuguese
// revisions (ARA, ARC, NVI, NAA, NTLH, NVT, ACF...) are under copyright and
// cannot be shipped. `license` and `licenseUrl` are shown to the reader rather
// than buried in the README, because attribution is a condition of some of them.
//
// `id` is also the folder name under public/data/, and the value stored on a
// highlight — renaming one orphans the highlights made in it.
export const TRANSLATIONS = [
  {
    id: 'poronbv',
    name: 'Nova Bíblia Viva',
    fullName: 'Biblica® Open Nova Bíblia Viva™ (2007)',
    year: 2007,
    license: 'Creative Commons Atribuição-CompartilhaIgual 4.0 (CC BY-SA 4.0)',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/deed.pt_BR',
    attribution:
      'Copyright © 2007, 2010 Biblica, Inc. Obra original disponível gratuitamente em www.biblica.com e open.bible.',
    sourceName: 'eBible.org — poronbv',
    sourceUrl: 'https://ebible.org/find/show.php?id=poronbv',
    description:
      'Tradução moderna em português brasileiro contemporâneo, com linguagem clara e natural (equivalência dinâmica).',
  },
  {
    id: 'blivre',
    name: 'Bíblia Livre',
    fullName: 'Bíblia Livre (2018)',
    year: 2018,
    license: 'Creative Commons Atribuição 4.0 Brasil (CC BY 4.0)',
    licenseUrl: 'https://creativecommons.org/licenses/by/4.0/deed.pt_BR',
    attribution: 'Copyright © 2018 Diego Santos, Mario Sérgio e Marco Teles',
    sourceName: 'eBible.org — Bíblia Livre',
    sourceUrl: 'https://ebible.org/find/show.php?id=porbr2018',
    description:
      'Uma revisão do texto de Almeida feita sobre o Textus Receptus e publicada em ' +
      'ortografia atual. Mantém as palavras que quem conhece Almeida já espera, sem a ' +
      'grafia antiga.',
  },
  {
    id: 'bpm',
    name: 'Bíblia Portuguesa Mundial',
    fullName: 'Bíblia Portuguesa Mundial (BPM)',
    year: 2026,
    license: 'Domínio público',
    licenseUrl: 'https://ebible.org/find/show.php?id=porbrbsl',
    sourceName: 'eBible.org — porbrbsl',
    sourceUrl: 'https://ebible.org/find/show.php?id=porbrbsl',
    description:
      'Tradução aberta em português brasileiro contemporâneo, publicada diretamente em domínio público.',
  },
  {
    id: 'alm1911',
    name: 'Almeida 1911',
    fullName: 'João Ferreira de Almeida (1911)',
    year: 1911,
    license: 'Domínio público',
    licenseUrl: 'https://pt.wikipedia.org/wiki/Dom%C3%ADnio_p%C3%BAblico',
    sourceName: 'BibliaJFAAL/JFAAL',
    sourceUrl: 'https://github.com/BibliaJFAAL/JFAAL',
    description:
      'A tradução clássica de Almeida na edição de 1911. Por ser anterior às reformas ' +
      'ortográficas, o texto escreve "unigenito", "n\'elle", "fórma" — é autêntico, mas ' +
      'soa arcaico para quem lê português de hoje.',
  },
  {
    id: 'web',
    name: 'World English Bible',
    fullName: 'World English Bible (WEB)',
    year: 2020,
    license: 'Domínio público',
    licenseUrl: 'https://ebible.org/find/show.php?id=engwebp',
    sourceName: 'eBible.org — engwebp',
    sourceUrl: 'https://ebible.org/find/show.php?id=engwebp',
    description:
      'Tradução moderna em inglês dedicada ao domínio público, útil para leitura paralela e estudo.',
  },
  {
    id: 'bsb',
    name: 'Berean Standard Bible',
    fullName: 'Berean Standard Bible (BSB)',
    year: 2023,
    license: 'Domínio público / CC0',
    licenseUrl: 'https://berean.bible/terms.htm',
    sourceName: 'scrollmapper/bible_databases',
    sourceUrl: 'https://github.com/scrollmapper/bible_databases/blob/master/formats/json/BSB.json',
    description:
      'Tradução contemporânea de alta legibilidade em inglês, dedicada ao domínio público.',
  },
]

// What a reader who never opened the Bibles page is reading, and what a
// highlight saved before translations existed was made in.
export const DEFAULT_TRANSLATION_ID = 'poronbv'

const byId = new Map(TRANSLATIONS.map((t) => [t.id, t]))

/** The translation with this id, falling back to the default for unknown ids. */
export function translation(id) {
  return byId.get(id) ?? byId.get(DEFAULT_TRANSLATION_ID)
}
