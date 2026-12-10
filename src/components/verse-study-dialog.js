import { LitElement, html, css } from 'lit'
import '@fzl/webcomponents-lit/reader-chapterview'
import { bibleDataService } from '../services/bible-data-service.js'
import { studyResourcesService, OPEN_COMMENTARIES } from '../services/study-resources-service.js'
import { navigateToChapter } from '../router.js'

const MAX_CROSS_REF_TEXTS = 15

export class VerseStudyDialog extends LitElement {
  static properties = {
    open: { type: Boolean },
    bookId: { type: String },
    bookName: { type: String },
    chapter: { type: Number },
    verse: { type: Number },
    verseText: { type: String },
    _tab: { state: true },
    _crossRefs: { state: true },
    _crossRefTexts: { state: true },
    _loadingCrossRefs: { state: true },
    _errorCrossRefs: { state: true },
    _commentaryId: { state: true },
    _commentaryData: { state: true },
    _loadingCommentary: { state: true },
    _errorCommentary: { state: true },
    _interlinearWords: { state: true },
    _loadingInterlinear: { state: true },
    _errorInterlinear: { state: true },
    _selectedStrongs: { state: true },
    _lexiconEntry: { state: true },
    _loadingLexicon: { state: true },
    _errorLexicon: { state: true },
  }

  static styles = css`
    .verse-quote {
      margin: 0 0 14px;
      padding: 10px 12px;
      border-left: 3px solid var(--md-sys-color-primary);
      background: var(--md-sys-color-surface-variant);
      border-radius: 6px;
      font-size: 0.92rem;
      font-style: italic;
      line-height: 1.5;
      color: var(--md-sys-color-on-surface-variant);
    }
    .tabs {
      margin-bottom: 14px;
    }
    .panel {
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .loading-row {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 16px 0;
      color: var(--md-sys-color-on-surface-variant);
      font-size: 0.9rem;
    }
    .muted {
      color: var(--md-sys-color-on-surface-variant);
      font-size: 0.88rem;
      line-height: 1.5;
      margin: 4px 0;
    }
    .ref-card {
      padding: 10px 12px;
      border-radius: 8px;
      border: 1px solid var(--md-sys-color-outline-variant, #e0e0e0);
      background: var(--md-sys-color-surface);
      cursor: pointer;
      transition: background 0.15s ease;
    }
    .ref-card:hover {
      background: var(--md-sys-color-surface-variant);
    }
    .ref-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      margin-bottom: 4px;
    }
    .ref-title {
      font-weight: 600;
      color: var(--md-sys-color-primary);
      font-size: 0.9rem;
    }
    .ref-score {
      font-size: 0.75rem;
      padding: 2px 8px;
      border-radius: 12px;
      background: var(--md-sys-color-secondary-container);
      color: var(--md-sys-color-on-secondary-container);
    }
    .ref-text {
      margin: 0;
      font-size: 0.88rem;
      line-height: 1.45;
      color: var(--md-sys-color-on-surface);
    }
    .commentary-para {
      margin: 0 0 10px;
      font-size: 0.92rem;
      line-height: 1.6;
      color: var(--md-sys-color-on-surface);
    }
    .license-note {
      margin-top: 8px;
      padding-top: 8px;
      border-top: 1px solid var(--md-sys-color-outline-variant, #e0e0e0);
      font-size: 0.78rem;
      color: var(--md-sys-color-on-surface-variant);
    }
    .words-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
      gap: 8px;
    }
    .word-card {
      text-align: left;
      padding: 10px;
      border-radius: 8px;
      border: 1px solid var(--md-sys-color-outline-variant, #e0e0e0);
      background: var(--md-sys-color-surface);
      color: var(--md-sys-color-on-surface);
      font: inherit;
      cursor: pointer;
      display: flex;
      flex-direction: column;
      gap: 3px;
      transition: border-color 0.15s ease, background 0.15s ease;
    }
    .word-card:hover {
      background: var(--md-sys-color-surface-variant);
    }
    .word-card[data-selected='true'] {
      border-color: var(--md-sys-color-primary);
      background: var(--md-sys-color-primary-container);
      color: var(--md-sys-color-on-primary-container);
    }
    .word-orig {
      font-size: 1.1rem;
      font-weight: 600;
    }
    .word-translit {
      font-size: 0.78rem;
      font-style: italic;
      opacity: 0.85;
    }
    .word-gloss {
      font-size: 0.85rem;
      font-weight: 500;
    }
    .word-meta {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 6px;
      margin-top: 4px;
      font-size: 0.74rem;
      opacity: 0.85;
    }
    .strongs-badge {
      padding: 1px 6px;
      border-radius: 8px;
      background: var(--md-sys-color-secondary-container);
      color: var(--md-sys-color-on-secondary-container);
      font-weight: 600;
    }
    .lexicon-box {
      margin-top: 12px;
      padding: 12px 14px;
      border-radius: 10px;
      border: 1px solid var(--md-sys-color-primary);
      background: var(--md-sys-color-surface-container, var(--md-sys-color-surface-variant));
    }
    .lexicon-header {
      display: flex;
      align-items: baseline;
      flex-wrap: wrap;
      gap: 8px;
      margin-bottom: 6px;
    }
    .lexicon-lemma {
      font-size: 1.2rem;
      font-weight: 700;
    }
    .lexicon-def {
      margin: 8px 0 0;
      font-size: 0.86rem;
      line-height: 1.55;
      white-space: pre-wrap;
    }
  `

  constructor() {
    super()
    this.open = false
    this.bookId = ''
    this.bookName = ''
    this.chapter = 1
    this.verse = 1
    this.verseText = ''
    this._tab = 'crossrefs'
    this._crossRefs = []
    this._crossRefTexts = new Map()
    this._loadingCrossRefs = false
    this._errorCrossRefs = null
    this._commentaryId = 'tyndale'
    this._commentaryData = null
    this._loadingCommentary = false
    this._errorCommentary = null
    this._interlinearWords = []
    this._loadingInterlinear = false
    this._errorInterlinear = null
    this._selectedStrongs = null
    this._lexiconEntry = null
    this._loadingLexicon = false
    this._errorLexicon = null
    this._requestToken = 0
  }

  openForVerse({ bookId, bookName, chapter, verse, text = '', initialTab = 'crossrefs' }) {
    const token = ++this._requestToken
    this.bookId = bookId
    this.bookName = bookName || bookId
    this.chapter = Number(chapter) || 1
    this.verse = Number(verse) || 1
    this.verseText = text
    this._tab = initialTab
    this._crossRefs = []
    this._crossRefTexts = new Map()
    this._errorCrossRefs = null
    this._commentaryData = null
    this._errorCommentary = null
    this._interlinearWords = []
    this._errorInterlinear = null
    this._selectedStrongs = null
    this._lexiconEntry = null
    this._errorLexicon = null
    this.open = true
    if (!text && this.bookId) {
      bibleDataService
        .getChapter(this.bookId, this.chapter)
        .then((verses) => {
          if (token === this._requestToken && verses[this.verse - 1]) {
            this.verseText = verses[this.verse - 1]
          }
        })
        .catch(() => {})
    }
    this._loadActiveTab()
  }

  close() {
    this.open = false
  }

  _switchTab(tab) {
    this._tab = tab
    this._loadActiveTab()
  }

  _loadActiveTab() {
    if (!this.open || !this.bookId) return
    if (this._tab === 'crossrefs' && !this._crossRefs.length && !this._loadingCrossRefs && !this._errorCrossRefs) {
      this._loadCrossRefs()
    } else if (this._tab === 'commentary' && !this._commentaryData && !this._loadingCommentary && !this._errorCommentary) {
      this._loadCommentary()
    } else if (this._tab === 'interlinear' && !this._interlinearWords.length && !this._loadingInterlinear && !this._errorInterlinear) {
      this._loadInterlinear()
    }
  }

  async _loadCrossRefs() {
    const token = this._requestToken
    this._loadingCrossRefs = true
    this._errorCrossRefs = null
    try {
      const refs = await studyResourcesService.getCrossReferences(this.bookId, this.chapter, this.verse)
      if (token !== this._requestToken) return
      this._crossRefs = refs
      this._loadingCrossRefs = false

      const top = refs.slice(0, MAX_CROSS_REF_TEXTS)
      await Promise.all(
        top.map(async (ref) => {
          const key = `${ref.bookId}:${ref.chapter}:${ref.verse}`
          if (this._crossRefTexts.has(key)) return
          try {
            const verses = await bibleDataService.getChapter(ref.bookId, ref.chapter)
            const txt = ref.endVerse
              ? verses.slice(ref.verse - 1, ref.endVerse).join(' ')
              : verses[ref.verse - 1]
            if (token !== this._requestToken) return
            if (txt) {
              const next = new Map(this._crossRefTexts)
              next.set(key, txt)
              this._crossRefTexts = next
            }
          } catch {
            // Versículo não disponível offline/localmente; exibe apenas a referência
          }
        })
      )
    } catch {
      if (token !== this._requestToken) return
      this._loadingCrossRefs = false
      this._errorCrossRefs = 'Não foi possível carregar as referências cruzadas (verifique sua conexão).'
    }
  }

  async _loadCommentary() {
    const token = this._requestToken
    this._loadingCommentary = true
    this._errorCommentary = null
    try {
      const data = await studyResourcesService.getCommentaryForVerse(
        this._commentaryId,
        this.bookId,
        this.chapter,
        this.verse
      )
      if (token !== this._requestToken) return
      this._commentaryData = data
      this._loadingCommentary = false
    } catch {
      if (token !== this._requestToken) return
      this._loadingCommentary = false
      this._errorCommentary = 'Não foi possível carregar este comentário (verifique sua conexão).'
    }
  }

  _onCommentaryChange(e) {
    this._commentaryId = e.target.value
    this._commentaryData = null
    this._errorCommentary = null
    this._loadCommentary()
  }

  async _loadInterlinear() {
    const token = this._requestToken
    this._loadingInterlinear = true
    this._errorInterlinear = null
    try {
      const words = await studyResourcesService.getInterlinearForVerse(
        this.bookId,
        this.chapter,
        this.verse
      )
      if (token !== this._requestToken) return
      this._interlinearWords = words
      this._loadingInterlinear = false
    } catch {
      if (token !== this._requestToken) return
      this._loadingInterlinear = false
      this._errorInterlinear = 'Não foi possível carregar os termos no original (verifique sua conexão).'
    }
  }

  async _selectWord(word) {
    if (!word?.strongs) return
    const token = this._requestToken
    this._selectedStrongs = word.strongs
    this._lexiconEntry = null
    this._loadingLexicon = true
    this._errorLexicon = null
    try {
      const entry = await studyResourcesService.getLexiconEntry(word.strongs)
      if (token !== this._requestToken) return
      this._lexiconEntry = entry
      this._loadingLexicon = false
    } catch {
      if (token !== this._requestToken) return
      this._loadingLexicon = false
      this._errorLexicon = `Não foi possível carregar o léxico para ${word.strongs}.`
    }
  }

  _openCrossRef(ref) {
    this.close()
    navigateToChapter(ref.bookId, ref.chapter, ref.verse)
  }

  _renderCrossRefsTab() {
    if (this._loadingCrossRefs) {
      return html`<div class="loading-row"><md-circular-progress indeterminate></md-circular-progress> Carregando referências cruzadas...</div>`
    }
    if (this._errorCrossRefs) {
      return html`<p class="muted">${this._errorCrossRefs}</p>`
    }
    if (!this._crossRefs.length) {
      return html`<p class="muted">Nenhuma referência cruzada registrada para este versículo.</p>`
    }
    const visible = this._crossRefs.slice(0, 30)
    return html`
      <div class="panel">
        ${visible.map((ref) => {
          const refLabel = ref.endVerse
            ? `${ref.bookName} ${ref.chapter}:${ref.verse}-${ref.endVerse}`
            : `${ref.bookName} ${ref.chapter}:${ref.verse}`
          const text = this._crossRefTexts.get(`${ref.bookId}:${ref.chapter}:${ref.verse}`)
          return html`
            <div
              class="ref-card"
              role="button"
              tabindex="0"
              @click=${() => this._openCrossRef(ref)}
              @keydown=${(e) => (e.key === 'Enter' ? this._openCrossRef(ref) : null)}
            >
              <div class="ref-header">
                <span class="ref-title">${refLabel}</span>
                ${ref.score ? html`<span class="ref-score">Relevância ${ref.score}</span>` : ''}
              </div>
              ${text ? html`<p class="ref-text">“${text}”</p>` : ''}
            </div>
          `
        })}
        <div class="license-note">
          Fonte: Treasury of Scripture Knowledge / OpenBible.info Cross References (CC BY 4.0) via Free Use Bible API.
        </div>
      </div>
    `
  }

  _renderCommentaryTab() {
    const selectedMeta = OPEN_COMMENTARIES.find((c) => c.id === this._commentaryId)
    return html`
      <div class="panel">
        <md-outlined-select
          label="Comentário / Nota de Estudo (inglês)"
          .value=${this._commentaryId}
          @change=${this._onCommentaryChange}
        >
          ${OPEN_COMMENTARIES.map(
            (c) => html`
              <md-select-option value=${c.id}>
                <div slot="headline">${c.name}</div>
                <div slot="supporting-text">${c.license}</div>
              </md-select-option>
            `
          )}
        </md-outlined-select>

        ${this._loadingCommentary
          ? html`<div class="loading-row"><md-circular-progress indeterminate></md-circular-progress> Carregando comentário...</div>`
          : this._errorCommentary
            ? html`<p class="muted">${this._errorCommentary}</p>`
            : !this._commentaryData?.paragraphs?.length
              ? html`<p class="muted">Este comentário não possui notas específicas para este versículo.</p>`
              : html`
                  <div>
                    ${this._commentaryData.paragraphs.map(
                      (p) => html`<p class="commentary-para">${p}</p>`
                    )}
                  </div>
                `}

        <div class="license-note">
          Fonte: ${selectedMeta?.name || this._commentaryId} (${selectedMeta?.license || ''}) via bible.helloao.org.
        </div>
      </div>
    `
  }

  _renderInterlinearTab() {
    if (this._loadingInterlinear) {
      return html`<div class="loading-row"><md-circular-progress indeterminate></md-circular-progress> Carregando termos originais...</div>`
    }
    if (this._errorInterlinear) {
      return html`<p class="muted">${this._errorInterlinear}</p>`
    }
    if (!this._interlinearWords.length) {
      return html`<p class="muted">Dados interlineares indisponíveis para este versículo.</p>`
    }

    const sense = this._lexiconEntry?.senses?.[0]
    return html`
      <div class="panel">
        <p class="muted" style="margin-top:0;">
          Toque em uma palavra para consultar o léxico estendido de Strong (STEPBible / Tyndale House).
        </p>

        <div class="words-grid">
          ${this._interlinearWords.map(
            (w) => html`
              <button
                type="button"
                class="word-card"
                data-selected=${this._selectedStrongs === w.strongs ? 'true' : 'false'}
                @click=${() => this._selectWord(w)}
              >
                <span class="word-orig">${w.text}</span>
                ${w.transliteration ? html`<span class="word-translit">${w.transliteration}</span>` : ''}
                ${w.gloss ? html`<span class="word-gloss">${w.gloss}</span>` : ''}
                <div class="word-meta">
                  <span>${w.parsing || ''}</span>
                  ${w.strongs ? html`<span class="strongs-badge">${w.strongs}</span>` : ''}
                </div>
              </button>
            `
          )}
        </div>

        ${this._selectedStrongs
          ? html`
              <div class="lexicon-box">
                ${this._loadingLexicon
                  ? html`<div class="loading-row" style="padding:4px 0;"><md-circular-progress indeterminate></md-circular-progress> Carregando léxico ${this._selectedStrongs}...</div>`
                  : this._errorLexicon
                    ? html`<p class="muted">${this._errorLexicon}</p>`
                    : sense
                      ? html`
                          <div class="lexicon-header">
                            <span class="lexicon-lemma">${sense.lemma || this._selectedStrongs}</span>
                            ${sense.transliteration ? html`<em>(${sense.transliteration})</em>` : ''}
                            <span class="strongs-badge">${this._lexiconEntry.id}</span>
                            ${sense.partOfSpeech ? html`<span class="muted">${sense.partOfSpeech}</span>` : ''}
                          </div>
                          ${sense.gloss ? html`<div><strong>Sentido:</strong> ${sense.gloss}</div>` : ''}
                          ${sense.definition ? html`<div class="lexicon-def">${sense.definition}</div>` : ''}
                        `
                      : html`<p class="muted">Nenhuma definição encontrada para ${this._selectedStrongs}.</p>`}
              </div>
            `
          : ''}

        <div class="license-note">
          Fontes: Berean Standard Bible Interlinear (Domínio Público) e STEPBible Brief Lexicons (Tyndale House, CC BY 4.0) via bible.helloao.org.
        </div>
      </div>
    `
  }

  render() {
    if (!this.open) return ''
    const refTitle = `${this.bookName || this.bookId} ${this.chapter}:${this.verse}`
    return html`
      <md-dialog open @closed=${this.close}>
        <div slot="headline">Estudo: ${refTitle}</div>
        <div slot="content" style="min-width:300px;max-width:620px;max-height:70vh;overflow-y:auto;">
          ${this.verseText ? html`<p class="verse-quote">“${this.verseText}”</p>` : ''}

          <fzl-reader-chapterview-group class="tabs" selection-mode="none" role="tablist">
            <fzl-reader-chapterview
              label="Referências"
              ?selected=${this._tab === 'crossrefs'}
              @fzl-click=${() => this._switchTab('crossrefs')}
            ></fzl-reader-chapterview>
            <fzl-reader-chapterview
              label="Comentários"
              ?selected=${this._tab === 'commentary'}
              @fzl-click=${() => this._switchTab('commentary')}
            ></fzl-reader-chapterview>
            <fzl-reader-chapterview
              label="Original & Strong"
              ?selected=${this._tab === 'interlinear'}
              @fzl-click=${() => this._switchTab('interlinear')}
            ></fzl-reader-chapterview>
          </fzl-reader-chapterview-group>

          ${this._tab === 'crossrefs' ? this._renderCrossRefsTab() : ''}
          ${this._tab === 'commentary' ? this._renderCommentaryTab() : ''}
          ${this._tab === 'interlinear' ? this._renderInterlinearTab() : ''}
        </div>
        <div slot="actions">
          <md-text-button @click=${this.close}>Fechar</md-text-button>
        </div>
      </md-dialog>
    `
  }
}

customElements.define('verse-study-dialog', VerseStudyDialog)
