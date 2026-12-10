/**
 * Catálogo inicial de controvérsias teológicas e modelos clássicos da Teologia Sistemática
 * para organização de estudos e correspondência automática com marcações via tags.
 */

export const STUDY_TOPIC_CATEGORIES = [
  'Controvérsias Teológicas',
  'Teologia Sistemática',
  'Índice Temático (Nave)',
  'Tópico Personalizado',
]

export const DEFAULT_CONTROVERSY_TOPICS = [
  {
    templateId: 'controversy-grace-freewill',
    title: 'Graça Soberana vs. Livre-Arbítrio (Calvinismo & Arminianismo)',
    category: 'Controvérsias Teológicas',
    summary:
      'Debate histórico sobre eleição, predestinação, graça irresistível, responsabilidade humana e perseverança dos santos.',
    tags: ['graça', 'eleição', 'predestinação', 'livre-arbítrio', 'perseverança'],
    keyVerses: [
      { book: 'rm', bookName: 'Romanos', chapter: 8, verse: 29 },
      { book: 'ef', bookName: 'Efésios', chapter: 1, verse: 4 },
      { book: 'jo', bookName: 'João', chapter: 3, verse: 16 },
      { book: '1tm', bookName: '1 Timóteo', chapter: 2, verse: 4 },
    ],
  },
  {
    templateId: 'controversy-spiritual-gifts',
    title: 'Continuidade dos Dons Espirituais (Continuísmo & Cessacionismo)',
    category: 'Controvérsias Teológicas',
    summary:
      'Discussão sobre a vigência atual dos dons miraculosos e de revelação (línguas, profecia, curas) após a era apostólica.',
    tags: ['dons espirituais', 'línguas', 'profecia', 'milagres', 'espírito santo'],
    keyVerses: [
      { book: '1co', bookName: '1 Coríntios', chapter: 12, verse: 4 },
      { book: '1co', bookName: '1 Coríntios', chapter: 13, verse: 8 },
      { book: 'at', bookName: 'Atos', chapter: 2, verse: 4 },
    ],
  },
  {
    templateId: 'controversy-eschatology-millennium',
    title: 'O Milênio e a Grande Tribulação (Escatologia)',
    category: 'Controvérsias Teológicas',
    summary:
      'Comparação entre Pré-milenismo (dispensacional e histórico), Amilenismo e Pós-milenismo quanto ao reino milenar e ao arrebatamento.',
    tags: ['escatologia', 'milênio', 'arrebatamento', 'segunda vinda', 'apocalipse'],
    keyVerses: [
      { book: 'ap', bookName: 'Apocalipse', chapter: 20, verse: 1 },
      { book: '1ts', bookName: '1 Tessalonicenses', chapter: 4, verse: 16 },
      { book: 'mt', bookName: 'Mateus', chapter: 24, verse: 29 },
    ],
  },
  {
    templateId: 'controversy-law-sabbath-covenant',
    title: 'Lei, Sábado e a Nova Aliança',
    category: 'Controvérsias Teológicas',
    summary:
      'Relação entre a Lei mosaica, a guarda do sábado, o domingo cristão e o cumprimento da Lei em Cristo na Nova Aliança.',
    tags: ['lei', 'nova aliança', 'sábado', 'justificação', 'antigo testamento'],
    keyVerses: [
      { book: 'mt', bookName: 'Mateus', chapter: 5, verse: 17 },
      { book: 'rm', bookName: 'Romanos', chapter: 10, verse: 4 },
      { book: 'cl', bookName: 'Colossenses', chapter: 2, verse: 16 },
      { book: 'hb', bookName: 'Hebreus', chapter: 8, verse: 6 },
    ],
  },
  {
    templateId: 'controversy-baptism-ordinances',
    title: 'Batismo, Ceia e Ordenanças da Igreja',
    category: 'Controvérsias Teológicas',
    summary:
      'Convergências e divergências sobre batismo de crentes vs. pedobatismo, modo do batismo e presença de Cristo na Santa Ceia.',
    tags: ['batismo', 'santa ceia', 'ordenanças', 'igreja'],
    keyVerses: [
      { book: 'mt', bookName: 'Mateus', chapter: 28, verse: 19 },
      { book: 'at', bookName: 'Atos', chapter: 2, verse: 38 },
      { book: '1co', bookName: '1 Coríntios', chapter: 11, verse: 23 },
    ],
  },
]

export const SYSTEMATIC_THEOLOGY_TEMPLATES = [
  {
    templateId: 'sys-bibliologia',
    division: 'Bibliologia',
    title: 'Bibliologia — A Doutrina das Escrituras',
    category: 'Teologia Sistemática',
    summary:
      'Revelação geral e especial, inspiração plenária, inerrância, canonicidade, suficiência e interpretação bíblica.',
    tags: ['escrituras', 'revelação', 'inspiração', 'palavra de deus'],
    keyVerses: [
      { book: '2tm', bookName: '2 Timóteo', chapter: 3, verse: 16 },
      { book: '2pe', bookName: '2 Pedro', chapter: 1, verse: 21 },
      { book: 'sl', bookName: 'Salmos', chapter: 119, verse: 105 },
    ],
  },
  {
    templateId: 'sys-teontologia',
    division: 'Teontologia',
    title: 'Teontologia — A Doutrina de Deus e da Trindade',
    category: 'Teologia Sistemática',
    summary:
      'Existência, atributos comunicáveis e incomunicáveis de Deus, nomes divinos, Trindade e decretos eternos.',
    tags: ['deus', 'trindade', 'soberania', 'santidade', 'atributos de deus'],
    keyVerses: [
      { book: 'dt', bookName: 'Deuteronômio', chapter: 6, verse: 4 },
      { book: 'is', bookName: 'Isaías', chapter: 6, verse: 3 },
      { book: 'mt', bookName: 'Mateus', chapter: 28, verse: 19 },
    ],
  },
  {
    templateId: 'sys-cristologia',
    division: 'Cristologia',
    title: 'Cristologia — A Pessoa e Obra de Cristo',
    category: 'Teologia Sistemática',
    summary:
      'Divindade e humanidade de Jesus, encarnação, expiação substitutiva, ressurreição, ascensão e ofícios de Profeta, Sacerdote e Rei.',
    tags: ['cristo', 'encarnação', 'expiação', 'ressurreição', 'cruz'],
    keyVerses: [
      { book: 'jo', bookName: 'João', chapter: 1, verse: 1 },
      { book: 'fp', bookName: 'Filipenses', chapter: 2, verse: 6 },
      { book: 'cl', bookName: 'Colossenses', chapter: 1, verse: 15 },
    ],
  },
  {
    templateId: 'sys-pneumatologia',
    division: 'Pneumatologia',
    title: 'Pneumatologia — A Pessoa e Obra do Espírito Santo',
    category: 'Teologia Sistemática',
    summary:
      'Divindade e personalidade do Espírito Santo, regeneração, selo, plenitude, fruto do Espírito e capacitação ministerial.',
    tags: ['espírito santo', 'fruto do espírito', 'regeneração', 'dons espirituais'],
    keyVerses: [
      { book: 'jo', bookName: 'João', chapter: 14, verse: 16 },
      { book: 'at', bookName: 'Atos', chapter: 1, verse: 8 },
      { book: 'gl', bookName: 'Gálatas', chapter: 5, verse: 22 },
    ],
  },
  {
    templateId: 'sys-antropologia',
    division: 'Antropologia Bíblica',
    title: 'Antropologia Bíblica — Criação e Natureza Humana',
    category: 'Teologia Sistemática',
    summary:
      'Origem da humanidade, Imagem de Deus (Imago Dei), constituição do ser humano e mandato cultural.',
    tags: ['criação', 'imagem de deus', 'humanidade', 'propósito'],
    keyVerses: [
      { book: 'gn', bookName: 'Gênesis', chapter: 1, verse: 27 },
      { book: 'sl', bookName: 'Salmos', chapter: 8, verse: 4 },
      { book: 'at', bookName: 'Atos', chapter: 17, verse: 26 },
    ],
  },
  {
    templateId: 'sys-hamartiologia',
    division: 'Hamartiologia',
    title: 'Hamartiologia — A Doutrina do Pecado e da Queda',
    category: 'Teologia Sistemática',
    summary:
      'A queda em Éden, natureza do pecado, pecado original, depravação humana e consequências espirituais.',
    tags: ['pecado', 'queda', 'arrependimento', 'tentação'],
    keyVerses: [
      { book: 'gn', bookName: 'Gênesis', chapter: 3, verse: 6 },
      { book: 'rm', bookName: 'Romanos', chapter: 3, verse: 23 },
      { book: 'rm', bookName: 'Romanos', chapter: 5, verse: 12 },
    ],
  },
  {
    templateId: 'sys-soteriologia',
    division: 'Soteriologia',
    title: 'Soteriologia — A Doutrina da Salvação',
    category: 'Teologia Sistemática',
    summary:
      'Chamado eficaz, arrependimento e fé, justificação pela graça, adoção, santificação e glorificação.',
    tags: ['salvação', 'fé', 'graça', 'justificação', 'santificação'],
    keyVerses: [
      { book: 'ef', bookName: 'Efésios', chapter: 2, verse: 8 },
      { book: 'rm', bookName: 'Romanos', chapter: 5, verse: 1 },
      { book: 'rm', bookName: 'Romanos', chapter: 8, verse: 30 },
    ],
  },
  {
    templateId: 'sys-eclesiologia',
    division: 'Eclesiologia',
    title: 'Eclesiologia — A Doutrina da Igreja',
    category: 'Teologia Sistemática',
    summary:
      'Natureza da Igreja como Corpo de Cristo, missão, liderança bíblica, disciplina, comunhão e ordenanças.',
    tags: ['igreja', 'comunhão', 'discipulado', 'liderança', 'ordenanças'],
    keyVerses: [
      { book: 'mt', bookName: 'Mateus', chapter: 16, verse: 18 },
      { book: 'ef', bookName: 'Efésios', chapter: 4, verse: 11 },
      { book: 'hb', bookName: 'Hebreus', chapter: 10, verse: 25 },
    ],
  },
  {
    templateId: 'sys-angelologia',
    division: 'Angelologia',
    title: 'Angelologia — Anjos e Batalha Espiritual',
    category: 'Teologia Sistemática',
    summary:
      'Natureza e ministério dos anjos eleitos, origem e atuação de Satanás e dos demônios, e armadura de Deus.',
    tags: ['anjos', 'batalha espiritual', 'vigilância', 'oração'],
    keyVerses: [
      { book: 'ef', bookName: 'Efésios', chapter: 6, verse: 12 },
      { book: 'hb', bookName: 'Hebreus', chapter: 1, verse: 14 },
      { book: '1pe', bookName: '1 Pedro', chapter: 5, verse: 8 },
    ],
  },
  {
    templateId: 'sys-escatologia',
    division: 'Escatologia Geral',
    title: 'Escatologia Geral — Últimas Coisas e Eternidade',
    category: 'Teologia Sistemática',
    summary:
      'Estado intermediário, retorno de Cristo, ressurreição dos mortos, juízo final, novos céus e nova terra.',
    tags: ['escatologia', 'segunda vinda', 'eternidade', 'ressurreição', 'juízo'],
    keyVerses: [
      { book: 'jo', bookName: 'João', chapter: 14, verse: 3 },
      { book: '1co', bookName: '1 Coríntios', chapter: 15, verse: 51 },
      { book: 'ap', bookName: 'Apocalipse', chapter: 21, verse: 1 },
    ],
  },
]

export const NAVES_TOPICAL_TEMPLATES = [
  {
    templateId: 'nave-prayer',
    division: 'Oração e Intercessão',
    title: 'Oração, Súplica e Intercessão',
    category: 'Índice Temático (Nave)',
    summary:
      'Referências bíblicas clássicas (Nave’s Topical Bible) sobre perseverança na oração, petição, ação de graças e intercessão.',
    tags: ['oração', 'intercessão', 'súplica', 'fé'],
    keyVerses: [
      { book: 'mt', bookName: 'Mateus', chapter: 6, verse: 6 },
      { book: 'fp', bookName: 'Filipenses', chapter: 4, verse: 6 },
      { book: '1ts', bookName: '1 Tessalonicenses', chapter: 5, verse: 17 },
      { book: 'tg', bookName: 'Tiago', chapter: 5, verse: 16 },
    ],
  },
  {
    templateId: 'nave-faith',
    division: 'Fé e Confiança',
    title: 'Fé e Confiança em Deus',
    category: 'Índice Temático (Nave)',
    summary:
      'Definição bíblica da fé, exemplos do Antigo e Novo Testamento e promessas ligadas à confiança plena no Senhor.',
    tags: ['fé', 'confiança', 'promessas', 'salvação'],
    keyVerses: [
      { book: 'hb', bookName: 'Hebreus', chapter: 11, verse: 1 },
      { book: 'rm', bookName: 'Romanos', chapter: 10, verse: 17 },
      { book: 'pv', bookName: 'Provérbios', chapter: 3, verse: 5 },
      { book: '2co', bookName: '2 Coríntios', chapter: 5, verse: 7 },
    ],
  },
  {
    templateId: 'nave-love',
    division: 'Amor',
    title: 'O Amor de Deus e ao Próximo',
    category: 'Índice Temático (Nave)',
    summary:
      'O caráter amoroso de Deus, o sacrifício de Cristo e o mandamento cristão do amor fraternal.',
    tags: ['amor', 'graça', 'comunhão', 'misericórdia'],
    keyVerses: [
      { book: 'jo', bookName: 'João', chapter: 3, verse: 16 },
      { book: '1co', bookName: '1 Coríntios', chapter: 13, verse: 4 },
      { book: '1jo', bookName: '1 João', chapter: 4, verse: 8 },
      { book: 'rm', bookName: 'Romanos', chapter: 8, verse: 38 },
    ],
  },
  {
    templateId: 'nave-forgiveness',
    division: 'Perdão',
    title: 'Perdão, Arrependimento e Reconciliação',
    category: 'Índice Temático (Nave)',
    summary:
      'O perdão divino concedido ao arrependido e a prática cristã de perdoar e buscar reconciliação.',
    tags: ['perdão', 'arrependimento', 'reconciliação', 'graça'],
    keyVerses: [
      { book: '1jo', bookName: '1 João', chapter: 1, verse: 9 },
      { book: 'sl', bookName: 'Salmos', chapter: 103, verse: 12 },
      { book: 'ef', bookName: 'Efésios', chapter: 4, verse: 32 },
      { book: 'mt', bookName: 'Mateus', chapter: 6, verse: 14 },
    ],
  },
  {
    templateId: 'nave-comfort-hope',
    division: 'Consolo e Esperança',
    title: 'Consolo e Esperança na Tribulação',
    category: 'Índice Temático (Nave)',
    summary:
      'Textos de conforto espiritual, perseverança nas provações e esperança viva nas promessas de Deus.',
    tags: ['esperança', 'consolo', 'tribulação', 'paz'],
    keyVerses: [
      { book: 'sl', bookName: 'Salmos', chapter: 23, verse: 1 },
      { book: '2co', bookName: '2 Coríntios', chapter: 1, verse: 3 },
      { book: 'jo', bookName: 'João', chapter: 16, verse: 33 },
      { book: 'rm', bookName: 'Romanos', chapter: 8, verse: 28 },
    ],
  },
  {
    templateId: 'nave-wisdom',
    division: 'Sabedoria',
    title: 'Sabedoria e Discernimento',
    category: 'Índice Temático (Nave)',
    summary:
      'O temor do Senhor como princípio da sabedoria, busca por discernimento e prudência na vida diária.',
    tags: ['sabedoria', 'discernimento', 'temor do senhor', 'conselho'],
    keyVerses: [
      { book: 'pv', bookName: 'Provérbios', chapter: 1, verse: 7 },
      { book: 'tg', bookName: 'Tiago', chapter: 1, verse: 5 },
      { book: 'cl', bookName: 'Colossenses', chapter: 2, verse: 3 },
      { book: 'sl', bookName: 'Salmos', chapter: 111, verse: 10 },
    ],
  },
  {
    templateId: 'nave-holiness',
    division: 'Santidade',
    title: 'Santidade e Vida Cristã',
    category: 'Índice Temático (Nave)',
    summary:
      'Chamado bíblico à santificação, renovação da mente e conduta coerente com o Evangelho.',
    tags: ['santidade', 'santificação', 'obediência', 'fruto do espírito'],
    keyVerses: [
      { book: '1pe', bookName: '1 Pedro', chapter: 1, verse: 15 },
      { book: 'rm', bookName: 'Romanos', chapter: 12, verse: 1 },
      { book: '1ts', bookName: '1 Tessalonicenses', chapter: 4, verse: 3 },
      { book: 'hb', bookName: 'Hebreus', chapter: 12, verse: 14 },
    ],
  },
  {
    templateId: 'nave-family',
    division: 'Família',
    title: 'Família, Casamento e Filhos',
    category: 'Índice Temático (Nave)',
    summary:
      'Princípios bíblicos para o matrimônio, educação espiritual dos filhos e honra aos pais.',
    tags: ['família', 'casamento', 'filhos', 'amor'],
    keyVerses: [
      { book: 'gn', bookName: 'Gênesis', chapter: 2, verse: 24 },
      { book: 'ef', bookName: 'Efésios', chapter: 5, verse: 25 },
      { book: 'pv', bookName: 'Provérbios', chapter: 22, verse: 6 },
      { book: 'js', bookName: 'Josué', chapter: 24, verse: 15 },
    ],
  },
  {
    templateId: 'nave-stewardship',
    division: 'Mordomia',
    title: 'Mordomia, Trabalho e Generosidade',
    category: 'Índice Temático (Nave)',
    summary:
      'Fidelidade na administração dos bens, dignidade do trabalho e alegria em contribuir e socorrer.',
    tags: ['mordomia', 'generosidade', 'trabalho', 'contentamento'],
    keyVerses: [
      { book: '2co', bookName: '2 Coríntios', chapter: 9, verse: 7 },
      { book: 'cl', bookName: 'Colossenses', chapter: 3, verse: 23 },
      { book: '1tm', bookName: '1 Timóteo', chapter: 6, verse: 6 },
      { book: 'mt', bookName: 'Mateus', chapter: 6, verse: 19 },
    ],
  },
  {
    templateId: 'nave-messiah',
    division: 'Profecias Messiânicas',
    title: 'Profecias Messiânicas e Cumprimento em Cristo',
    category: 'Índice Temático (Nave)',
    summary:
      'Promessas messiânicas do Antigo Testamento cumpridas no nascimento, ministério, morte e realeza de Jesus.',
    tags: ['cristo', 'profecia', 'messias', 'antigo testamento'],
    keyVerses: [
      { book: 'is', bookName: 'Isaías', chapter: 53, verse: 5 },
      { book: 'mq', bookName: 'Miquéias', chapter: 5, verse: 2 },
      { book: 'sl', bookName: 'Salmos', chapter: 22, verse: 16 },
      { book: 'lc', bookName: 'Lucas', chapter: 24, verse: 27 },
    ],
  },
]
