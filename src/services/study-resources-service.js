/**
 * Serviço para recursos abertos de Bíblia de Estudo via Free Use Bible API (bible.helloao.org):
 * - Fase 2: Referências Cruzadas (OpenBible / Treasury of Scripture Knowledge, CC BY 4.0)
 * - Fase 3: Comentários e Notas de Estudo Abertas (Tyndale Open Study Notes CC BY-SA 4.0, Matthew Henry, etc.)
 * - Fase 5: Interlinear & Léxico Strong (BSB Interlinear Público + STEPBible TBESG/TBESH CC BY 4.0)
 */

const HELLOAO_API = 'https://bible.helloao.org/api'

const BOOKS_MAP = [
  ['gn', 'GEN', 'Gênesis'],
  ['ex', 'EXO', 'Êxodo'],
  ['lv', 'LEV', 'Levítico'],
  ['nm', 'NUM', 'Números'],
  ['dt', 'DEU', 'Deuteronômio'],
  ['js', 'JOS', 'Josué'],
  ['jz', 'JDG', 'Juízes'],
  ['rt', 'RUT', 'Rute'],
  ['1sm', '1SA', '1 Samuel'],
  ['2sm', '2SA', '2 Samuel'],
  ['1rs', '1KI', '1 Reis'],
  ['2rs', '2KI', '2 Reis'],
  ['1cr', '1CH', '1 Crônicas'],
  ['2cr', '2CH', '2 Crônicas'],
  ['ed', 'EZR', 'Esdras'],
  ['ne', 'NEH', 'Neemias'],
  ['et', 'EST', 'Ester'],
  ['jb', 'JOB', 'Jó'],
  ['sl', 'PSA', 'Salmos'],
  ['pv', 'PRO', 'Provérbios'],
  ['ec', 'ECC', 'Eclesiastes'],
  ['ct', 'SNG', 'Cânticos'],
  ['is', 'ISA', 'Isaías'],
  ['jr', 'JER', 'Jeremias'],
  ['lm', 'LAM', 'Lamentações de Jeremias'],
  ['ez', 'EZK', 'Ezequiel'],
  ['dn', 'DAN', 'Daniel'],
  ['os', 'HOS', 'Oséias'],
  ['jl', 'JOL', 'Joel'],
  ['am', 'AMO', 'Amós'],
  ['ob', 'OBA', 'Obadias'],
  ['jn', 'JON', 'Jonas'],
  ['mq', 'MIC', 'Miquéias'],
  ['na', 'NAM', 'Naum'],
  ['hc', 'HAB', 'Habacuque'],
  ['sf', 'ZEP', 'Sofonias'],
  ['ag', 'HAG', 'Ageu'],
  ['zc', 'ZEC', 'Zacarias'],
  ['ml', 'MAL', 'Malaquias'],
  ['mt', 'MAT', 'Mateus'],
  ['mc', 'MRK', 'Marcos'],
  ['lc', 'LUK', 'Lucas'],
  ['jo', 'JHN', 'João'],
  ['at', 'ACT', 'Atos'],
  ['rm', 'ROM', 'Romanos'],
  ['1co', '1CO', '1 Coríntios'],
  ['2co', '2CO', '2 Coríntios'],
  ['gl', 'GAL', 'Gálatas'],
  ['ef', 'EPH', 'Efésios'],
  ['fp', 'PHP', 'Filipenses'],
  ['cl', 'COL', 'Colossenses'],
  ['1ts', '1TH', '1 Tessalonicenses'],
  ['2ts', '2TH', '2 Tessalonicenses'],
  ['1tm', '1TI', '1 Timóteo'],
  ['2tm', '2TI', '2 Timóteo'],
  ['tt', 'TIT', 'Tito'],
  ['fm', 'PHM', 'Filemom'],
  ['hb', 'HEB', 'Hebreus'],
  ['tg', 'JAS', 'Tiago'],
  ['1pe', '1PE', '1 Pedro'],
  ['2pe', '2PE', '2 Pedro'],
  ['1jo', '1JN', '1 João'],
  ['2jo', '2JN', '2 João'],
  ['3jo', '3JN', '3 João'],
  ['jd', 'JUD', 'Judas'],
  ['ap', 'REV', 'Apocalipse'],
]

const idToUsfm = new Map(BOOKS_MAP.map(([id, usfm]) => [id, usfm]))
const usfmToInfo = new Map(BOOKS_MAP.map(([id, usfm, name]) => [usfm, { bookId: id, bookName: name }]))

export const OPEN_COMMENTARIES = [
  { id: 'tyndale', name: 'Tyndale Open Study Notes', license: 'CC BY-SA 4.0' },
  { id: 'matthew-henry', name: 'Matthew Henry Bible Commentary', license: 'Domínio Público' },
  { id: 'jamieson-fausset-brown', name: 'Jamieson-Fausset-Brown Commentary', license: 'Domínio Público' },
  { id: 'john-calvin', name: "John Calvin's Commentaries", license: 'Domínio Público' },
  { id: 'adam-clarke', name: "Adam Clarke's Commentary", license: 'Domínio Público' },
  { id: 'john-gill', name: 'John Gill Bible Commentary', license: 'Domínio Público' },
  { id: 'tsk', name: 'Treasury of Scripture Knowledge Notes', license: 'Domínio Público' },
]

const jsonCache = new Map()

async function fetchCachedJSON(url) {
  if (!jsonCache.has(url)) {
    const promise = fetch(url)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`)
        return res.json()
      })
      .catch((err) => {
        jsonCache.delete(url)
        throw err
      })
    jsonCache.set(url, promise)
  }
  return jsonCache.get(url)
}

function toUsfm(bookId) {
  const usfm = idToUsfm.get(bookId)
  if (!usfm) throw new Error(`Código de livro desconhecido: ${bookId}`)
  return usfm
}

function flattenContentNode(node) {
  if (typeof node === 'string') return node
  if (!node || typeof node !== 'object') return ''
  if (Array.isArray(node.content)) return node.content.map(flattenContentNode).join('')
  if (typeof node.text === 'string') return node.text
  if (typeof node.heading === 'string') return node.heading
  return ''
}

function normalizeStrongsId(strongsId) {
  const m = String(strongsId || '').trim().match(/^([GH])(\d+)([a-z]?)$/i)
  if (!m) return String(strongsId || '').trim().toUpperCase()
  const prefix = m[1].toUpperCase()
  const num = m[2].padStart(4, '0')
  const suffix = (m[3] || '').toUpperCase()
  return `${prefix}${num}${suffix}`
}

export const studyResourcesService = {
  /**
   * Fase 2: Referências Cruzadas para um versículo específico.
   */
  async getCrossReferences(bookId, chapter, verse) {
    const usfm = toUsfm(bookId)
    const data = await fetchCachedJSON(`${HELLOAO_API}/d/open-cross-ref/${usfm}/${chapter}.json`)
    const entry = (data.chapter?.content || []).find((v) => v.verse === Number(verse))
    const refs = (entry?.references || [])
      .map((r) => {
        const info = usfmToInfo.get(r.book)
        if (!info) return null
        return {
          bookId: info.bookId,
          bookName: info.bookName,
          chapter: r.chapter,
          verse: r.verse,
          endVerse: r.endVerse ?? null,
          score: r.score ?? 0,
        }
      })
      .filter(Boolean)
      .sort((a, b) => b.score - a.score)
    return refs
  },

  /**
   * Fase 3: Comentários e notas de estudo abertas para um versículo.
   */
  async getCommentaryForVerse(commentaryId, bookId, chapter, verse) {
    const usfm = toUsfm(bookId)
    const data = await fetchCachedJSON(`${HELLOAO_API}/c/${commentaryId}/${usfm}/${chapter}.json`)
    const vNum = Number(verse)
    const items = (data.chapter?.content || []).filter(
      (item) => item.type === 'verse' && item.number === vNum
    )
    const paragraphs = []
    for (const item of items) {
      for (const node of item.content || []) {
        const txt = flattenContentNode(node).trim()
        if (txt) paragraphs.push(txt)
      }
    }
    return {
      commentary: data.commentary,
      paragraphs,
    }
  },

  /**
   * Fase 5a: Palavras interlineares no original (Hebraico/Grego) com códigos Strong e morfologia.
   */
  async getInterlinearForVerse(bookId, chapter, verse) {
    const usfm = toUsfm(bookId)
    const data = await fetchCachedJSON(`${HELLOAO_API}/d/bsb-interlinear/${usfm}/${chapter}.json`)
    const entry = (data.chapter?.content || []).find((v) => v.verse === Number(verse))
    return entry?.words ?? []
  },

  /**
   * Fase 5b: Definição léxica STEPBible Brief Lexicon (TBESG / TBESH) por código Strong.
   */
  async getLexiconEntry(strongsId) {
    const normalized = normalizeStrongsId(strongsId)
    if (!normalized) return null
    try {
      const data = await fetchCachedJSON(
        `${HELLOAO_API}/d/stepbible-lexicon/lexicon/${normalized}.json`
      )
      return data.entry ?? null
    } catch {
      // Fallback caso o código possua sufixo (ex: H1234a -> H1234)
      const base = normalized.replace(/[A-Z]+$/, '')
      if (base && base !== normalized) {
        const data = await fetchCachedJSON(
          `${HELLOAO_API}/d/stepbible-lexicon/lexicon/${base}.json`
        )
        return data.entry ?? null
      }
      throw new Error(`Léxico não encontrado para ${normalized}`)
    }
  },
}
