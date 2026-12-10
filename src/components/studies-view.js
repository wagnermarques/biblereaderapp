import { LitElement, html, css } from 'lit'
import { live } from 'lit/directives/live.js'
import '@fzl/webcomponents-lit/reader-chapterview'
import '@fzl/webcomponents-lit/google-doc-editor'
import { bibleDataService } from '../services/bible-data-service.js'
import {
  storageService,
  markGroupId,
  markTranslationId,
  cleanTagList,
} from '../services/storage-service.js'
import {
  DEFAULT_CONTROVERSY_TOPICS,
  SYSTEMATIC_THEOLOGY_TEMPLATES,
  NAVES_TOPICAL_TEMPLATES,
  STUDY_TOPIC_CATEGORIES,
} from '../data/theology-topics.js'
import './verse-study-dialog.js'
import { translation } from '../translations.js'
import { markColor, MARK_TEXT_COLOR } from '../mark-colors.js'
import { navigateToChapter, navigateToStudies } from '../router.js'

export class StudiesView extends LitElement {
  static properties = {
    topicId: { type: String, attribute: 'topic-id' },
    _topics: { state: true },
    _books: { state: true },
    _marks: { state: true },
    _tags: { state: true },
    _activeTopicId: { state: true },
    _categoryFilter: { state: true },
    _expandedHighlights: { state: true },
    _newDialogOpen: { state: true },
    _editDialogOpen: { state: true },
    _systematicDialogOpen: { state: true },
    _navesDialogOpen: { state: true },
    _confirmDeleteId: { state: true },
    _formTitle: { state: true },
    _formCategory: { state: true },
    _formSummary: { state: true },
    _formTags: { state: true },
    _newTagInput: { state: true },
    _toastMessage: { state: true },
  }

  static styles = css`
    :host {
      display: block;
      max-width: 780px;
      margin: 0 auto;
      padding: 16px 20px 80px;
      color: var(--md-sys-color-on-surface);
    }
    .header-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 12px;
      margin-bottom: 16px;
    }
    .header-actions {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 8px;
    }
    h1 {
      font-size: 1.5rem;
      margin: 0;
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .subtitle {
      margin: 0 0 16px;
      font-size: 0.92rem;
      color: var(--md-sys-color-on-surface-variant);
      line-height: 1.5;
    }
    .filter-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 8px;
      margin-bottom: 18px;
    }
    .topic-card {
      background: var(--md-sys-color-surface);
      border: 1px solid var(--md-sys-color-outline-variant, #e0e0e0);
      border-radius: 12px;
      padding: 16px 18px;
      margin-bottom: 14px;
      cursor: pointer;
      transition: background 0.15s ease, box-shadow 0.15s ease;
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 12px;
    }
    .topic-card:hover {
      background: var(--md-sys-color-surface-variant);
      box-shadow: 0 2px 6px rgba(0, 0, 0, 0.08);
    }
    .topic-card .info {
      flex: 1;
      min-width: 0;
    }
    .topic-card .title {
      font-size: 1.05rem;
      font-weight: 600;
      margin: 6px 0 6px;
      color: var(--md-sys-color-on-surface);
    }
    .topic-card .summary {
      font-size: 0.9rem;
      color: var(--md-sys-color-on-surface-variant);
      margin: 0 0 10px;
      line-height: 1.45;
    }
    .meta-row {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 8px;
      font-size: 0.8rem;
    }
    .badge {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      font-size: 0.76rem;
      font-weight: 500;
      padding: 2px 10px;
      border-radius: 12px;
      background: var(--md-sys-color-secondary-container);
      color: var(--md-sys-color-on-secondary-container);
    }
    .badge.controversy {
      background: var(--md-sys-color-tertiary-container, var(--md-sys-color-primary-container));
      color: var(--md-sys-color-on-tertiary-container, var(--md-sys-color-on-primary-container));
    }
    .badge.systematic {
      background: var(--md-sys-color-primary-container);
      color: var(--md-sys-color-on-primary-container);
    }
    .badge.naves {
      background: var(--md-sys-color-secondary-container);
      color: var(--md-sys-color-on-secondary-container);
    }
    .badge.custom {
      background: var(--md-sys-color-surface-variant);
      color: var(--md-sys-color-on-surface-variant);
    }
    .count-pill {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      font-size: 0.78rem;
      color: var(--md-sys-color-on-surface-variant);
    }
    .tags-inline {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      margin-top: 10px;
    }
    .back-btn {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      cursor: pointer;
      color: var(--md-sys-color-primary);
      font-size: 0.9rem;
      font-weight: 500;
      margin-bottom: 12px;
      padding: 6px 0;
      background: none;
      border: none;
    }
    .back-btn:hover {
      text-decoration: underline;
    }
    .detail-container {
      display: flex;
      flex-direction: column;
      gap: 24px;
    }
    .detail-header {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 12px;
      border-bottom: 1px solid var(--md-sys-color-outline-variant, #e0e0e0);
      padding-bottom: 14px;
    }
    .detail-title {
      font-size: 1.35rem;
      font-weight: 600;
      margin: 8px 0 6px;
    }
    .detail-summary {
      margin: 0;
      color: var(--md-sys-color-on-surface-variant);
      line-height: 1.5;
      font-size: 0.95rem;
    }
    .section-title {
      font-size: 1rem;
      font-weight: 600;
      margin: 0 0 10px;
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .section-hint {
      margin: 0 0 12px;
      font-size: 0.86rem;
      color: var(--md-sys-color-on-surface-variant);
      line-height: 1.45;
    }
    .tag-add-row {
      display: flex;
      align-items: flex-start;
      flex-wrap: wrap;
      gap: 8px;
      margin-top: 12px;
    }
    .tag-add-row md-outlined-text-field {
      flex: 1 1 220px;
    }
    .mark {
      display: flex;
      align-items: flex-start;
      gap: 8px;
      padding: 10px 12px;
      border-left: 4px solid transparent;
      border-radius: 6px;
      background: var(--md-sys-color-surface);
      border-top: 1px solid var(--md-sys-color-outline-variant, #e0e0e0);
      border-right: 1px solid var(--md-sys-color-outline-variant, #e0e0e0);
      border-bottom: 1px solid var(--md-sys-color-outline-variant, #e0e0e0);
      margin-bottom: 10px;
      cursor: pointer;
    }
    .mark:hover {
      background: var(--md-sys-color-surface-variant);
    }
    .mark .body {
      flex: 1;
      min-width: 0;
    }
    .mark .excerpt {
      margin: 0;
      line-height: 1.5;
    }
    .ref-row {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 6px;
      margin-top: 6px;
    }
    .ref {
      font-size: 0.8rem;
      color: var(--md-sys-color-on-surface-variant);
      font-weight: 500;
    }
    .toggle {
      display: inline-flex;
      align-items: center;
      gap: 2px;
      min-height: 32px;
      background: none;
      border: none;
      padding: 4px 8px;
      margin: -4px -4px;
      font: inherit;
      font-size: 0.8rem;
      color: var(--md-sys-color-primary);
      cursor: pointer;
    }
    .toggle md-icon {
      font-size: 18px;
      --md-icon-size: 18px;
    }
    .verses {
      margin: 8px 0 0;
      padding: 8px 12px;
      border-radius: 8px;
      background: var(--md-sys-color-surface-container, var(--md-sys-color-surface-variant));
      line-height: 1.6;
      font-size: 0.95rem;
    }
    .verses p {
      margin: 0 0 4px;
    }
    .verses .num {
      font-size: 0.7rem;
      font-weight: 600;
      vertical-align: super;
      margin-right: 4px;
      color: var(--md-sys-color-on-surface-variant);
    }
    .verses mark {
      border-radius: 2px;
    }
    .key-verses {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
    }
    .key-verse-pair {
      display: inline-flex;
      align-items: center;
      border: 1px solid var(--md-sys-color-outline-variant, #d0d0d0);
      border-radius: 20px;
      padding: 2px 4px 2px 12px;
      background: var(--md-sys-color-surface);
      gap: 2px;
    }
    .key-verse-link {
      background: none;
      border: none;
      font: inherit;
      font-size: 0.88rem;
      font-weight: 500;
      color: var(--md-sys-color-primary);
      cursor: pointer;
      padding: 4px 4px 4px 0;
    }
    .key-verse-link:hover {
      text-decoration: underline;
    }
    .remarks-box {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    .remarks-textarea {
      width: 100%;
      box-sizing: border-box;
      min-height: 160px;
      padding: 12px 14px;
      font-family: inherit;
      font-size: 1rem;
      line-height: 1.6;
      border-radius: 8px;
      border: 1px solid var(--md-sys-color-outline);
      background: var(--md-sys-color-surface);
      color: var(--md-sys-color-on-surface);
      resize: vertical;
    }
    .remarks-textarea:focus {
      outline: 2px solid var(--md-sys-color-primary);
      outline-offset: -1px;
    }
    .save-indicator {
      font-size: 0.8rem;
      color: var(--md-sys-color-on-surface-variant);
      display: flex;
      align-items: center;
      gap: 4px;
    }
    .actions-footer {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      padding-top: 16px;
      border-top: 1px solid var(--md-sys-color-outline-variant, #e0e0e0);
    }
    .empty-state {
      text-align: center;
      padding: 36px 16px;
      color: var(--md-sys-color-on-surface-variant);
      border: 1px dashed var(--md-sys-color-outline-variant, #d0d0d0);
      border-radius: 12px;
    }
    .empty-state md-icon {
      --md-icon-size: 40px;
      color: var(--md-sys-color-outline);
      margin-bottom: 8px;
    }
    .systematic-item {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      padding: 10px 0;
      border-bottom: 1px solid var(--md-sys-color-outline-variant, #e0e0e0);
    }
    .systematic-item:last-child {
      border-bottom: none;
    }
    .systematic-item .info {
      flex: 1;
      min-width: 0;
    }
    .systematic-item .title {
      font-weight: 600;
      font-size: 0.95rem;
      margin-bottom: 2px;
    }
    .systematic-item .desc {
      font-size: 0.82rem;
      color: var(--md-sys-color-on-surface-variant);
      line-height: 1.4;
    }
    .toast {
      position: fixed;
      left: 50%;
      bottom: 24px;
      transform: translateX(-50%);
      background: var(--md-sys-color-inverse-surface, #313033);
      color: var(--md-sys-color-inverse-on-surface, #f4eff4);
      padding: 10px 18px;
      border-radius: 8px;
      font-size: 0.9rem;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
      z-index: 100;
      animation: fadein 0.2s;
    }
    @keyframes fadein {
      from {
        opacity: 0;
        transform: translate(-50%, 8px);
      }
      to {
        opacity: 1;
        transform: translate(-50%, 0);
      }
    }
  `

  constructor() {
    super()
    this._topics = storageService.getStudyTopics()
    this._books = null
    this._marks = storageService.getMarkedTexts()
    this._tags = storageService.getAllHighlightTags()
    this._activeTopicId = null
    this._categoryFilter = 'all'
    this._expandedHighlights = new Set()
    this._chapters = new Map()
    this._newDialogOpen = false
    this._editDialogOpen = false
    this._systematicDialogOpen = false
    this._navesDialogOpen = false
    this._confirmDeleteId = null
    this._formTitle = ''
    this._formCategory = 'Tópico Personalizado'
    this._formSummary = ''
    this._formTags = ''
    this._newTagInput = ''
    this._toastMessage = null
    this._saveTimeout = null
    this._toastTimer = null
  }

  connectedCallback() {
    super.connectedCallback()
    this._reload()
    if (this.topicId) {
      this._activeTopicId = this.topicId
    }
    bibleDataService.getIndex().then((index) => {
      this._books = index
    })
  }

  updated(changed) {
    if (changed.has('topicId')) {
      this._activeTopicId = this.topicId || null
      this._newTagInput = ''
    }
  }

  _reload() {
    this._topics = storageService.getStudyTopics()
    this._marks = storageService.getMarkedTexts()
    this._tags = storageService.getAllHighlightTags()
  }

  _showToast(msg) {
    this._toastMessage = msg
    clearTimeout(this._toastTimer)
    this._toastTimer = setTimeout(() => {
      this._toastMessage = null
      this.requestUpdate()
    }, 2800)
    this.requestUpdate()
  }

  _categoryClass(category) {
    if (category === 'Controvérsias Teológicas') return 'controversy'
    if (category === 'Teologia Sistemática') return 'systematic'
    if (category === 'Índice Temático (Nave)') return 'naves'
    return 'custom'
  }

  /**
   * Builds normalized highlight groups (one entry per highlight groupId) in canonical
   * biblical order so a multi-verse highlight renders as a single card.
   */
  _highlightGroups() {
    const order = new Map((this._books || []).map((b, i) => [b.id, i]))
    const names = new Map((this._books || []).map((b) => [b.id, b.name]))
    const byGroup = new Map()

    for (const mark of this._marks) {
      const id = markGroupId(mark)
      let highlight = byGroup.get(id)
      if (!highlight) {
        highlight = { id, pieces: [] }
        byGroup.set(id, highlight)
      }
      highlight.pieces.push(mark)
    }

    const result = []
    for (const highlight of byGroup.values()) {
      highlight.pieces.sort((a, b) => a.verse - b.verse || a.startOffset - b.startOffset)
      const first = highlight.pieces[0]
      const last = highlight.pieces[highlight.pieces.length - 1]
      const translationId = markTranslationId(first)
      const bookName = names.get(first.book) ?? first.book
      const translationName = translation(translationId).name
      highlight.order = order.get(first.book) ?? Number.MAX_SAFE_INTEGER
      highlight.color = first.color
      highlight.translationId = translationId
      highlight.book = first.book
      highlight.bookName = bookName
      highlight.chapter = first.chapter
      highlight.verse = first.verse
      highlight.verseEnd = last.verse
      highlight.text = highlight.pieces.map((m) => m.text).join(' ')
      highlight.fullRef = `${bookName} ${first.chapter}:${
        first.verse === last.verse ? first.verse : `${first.verse}-${last.verse}`
      } · ${translationName}`
      highlight.tags = this._tags[highlight.id] ?? []
      result.push(highlight)
    }

    return result.sort(
      (a, b) =>
        a.order - b.order ||
        a.chapter - b.chapter ||
        a.verse - b.verse ||
        a.pieces[0].startOffset - b.pieces[0].startOffset
    )
  }

  /**
   * Returns every highlight whose tags share at least one tag with `topic.tags`
   * (case-insensitive), plus the list of matched tags for display.
   */
  _matchingHighlights(topic, allHighlights) {
    const topicTagSet = new Set((topic.tags || []).map((t) => t.toLocaleLowerCase()))
    if (topicTagSet.size === 0) return []
    const matched = []
    for (const h of allHighlights) {
      const overlap = h.tags.filter((t) => topicTagSet.has(t.toLocaleLowerCase()))
      if (overlap.length > 0) {
        matched.push({ highlight: h, matchedTags: overlap })
      }
    }
    return matched
  }

  _selectTopic(id) {
    this._activeTopicId = id
    navigateToStudies(id)
  }

  _goBackToList() {
    this._activeTopicId = null
    navigateToStudies()
  }

  _openNewDialog() {
    this._formTitle = ''
    this._formCategory = 'Tópico Personalizado'
    this._formSummary = ''
    this._formTags = ''
    this._newDialogOpen = true
  }

  _createCustomTopic() {
    const title = this._formTitle.trim()
    if (!title) return
    const tags = cleanTagList(this._formTags.split(','))
    const topic = storageService.createStudyTopic({
      title,
      category: this._formCategory,
      summary: this._formSummary,
      tags,
    })
    this._newDialogOpen = false
    this._reload()
    this._selectTopic(topic.id)
    this._showToast('Tópico de estudo criado!')
  }

  _openEditDialog(topic) {
    this._formTitle = topic.title
    this._formCategory = topic.category || 'Tópico Personalizado'
    this._formSummary = topic.summary || ''
    this._formTags = (topic.tags || []).join(', ')
    this._editDialogOpen = true
  }

  _saveEditTopic() {
    if (!this._activeTopicId) return
    const title = this._formTitle.trim()
    if (!title) return
    storageService.updateStudyTopic(this._activeTopicId, {
      title,
      category: this._formCategory,
      summary: this._formSummary.trim(),
      tags: cleanTagList(this._formTags.split(',')),
    })
    this._editDialogOpen = false
    this._reload()
    this._showToast('Tópico atualizado!')
  }

  _addCatalogTemplate(tpl, closeDialog) {
    const existing = this._topics.find((t) => t.templateId === tpl.templateId)
    if (existing) {
      closeDialog()
      this._selectTopic(existing.id)
      return
    }
    const topic = storageService.createStudyTopic({
      templateId: tpl.templateId,
      title: tpl.title,
      category: tpl.category,
      summary: tpl.summary,
      tags: tpl.tags,
      keyVerses: tpl.keyVerses,
    })
    closeDialog()
    this._reload()
    this._selectTopic(topic.id)
    this._showToast(`Tema "${tpl.division}" adicionado aos seus estudos!`)
  }

  _openVerseStudy(e, { bookId, bookName, chapter, verse, text = '' }) {
    e?.stopPropagation?.()
    const dialog = this.renderRoot.querySelector('verse-study-dialog')
    dialog?.openForVerse({
      bookId,
      bookName: bookName || bookId,
      chapter,
      verse,
      text,
      initialTab: 'crossrefs',
    })
  }

  _restoreDefaults() {
    const { added } = storageService.restoreDefaultControversyTopics()
    this._reload()
    if (added > 0) {
      this._showToast(`${added} controvérsia(s) restaurada(s)!`)
    }
  }

  _addTagToTopic(topic, input) {
    const incoming = cleanTagList(input.split(','))
    if (!incoming.length) return
    const merged = cleanTagList([...(topic.tags || []), ...incoming])
    storageService.updateStudyTopic(topic.id, { tags: merged })
    this._newTagInput = ''
    this._reload()
  }

  _removeTagFromTopic(topic, tagToRemove) {
    const next = (topic.tags || []).filter((t) => t !== tagToRemove)
    storageService.updateStudyTopic(topic.id, { tags: next })
    this._reload()
  }

  _deleteTopic(id) {
    storageService.deleteStudyTopic(id)
    this._confirmDeleteId = null
    this._activeTopicId = null
    this._reload()
    navigateToStudies()
    this._showToast('Tópico excluído.')
  }

  _onRemarksInput(e) {
    const val = e.target.value
    const id = this._activeTopicId
    if (!id) return
    clearTimeout(this._saveTimeout)
    this._saveTimeout = setTimeout(() => {
      storageService.updateStudyTopic(id, { remarks: val })
      this._reload()
    }, 350)
  }

  _onGoogleDocChange(e, topic) {
    const url = e.detail?.docUrl ?? ''
    storageService.updateStudyTopic(topic.id, { googleDocUrl: url })
    this._reload()
  }

  _chapterKey(highlight) {
    return `${highlight.translationId}:${highlight.book}:${highlight.chapter}`
  }

  _toggleExpanded(e, highlight) {
    e.stopPropagation()
    const expanded = new Set(this._expandedHighlights)
    if (expanded.has(highlight.id)) {
      expanded.delete(highlight.id)
    } else {
      expanded.add(highlight.id)
      const key = this._chapterKey(highlight)
      if (!this._chapters.has(key)) {
        bibleDataService
          .getChapter(highlight.book, highlight.chapter, highlight.translationId)
          .then((verses) => {
            this._chapters.set(key, verses)
            this.requestUpdate()
          })
          .catch(() => {})
      }
    }
    this._expandedHighlights = expanded
  }

  _renderVerses(highlight) {
    const verses = this._chapters.get(this._chapterKey(highlight))
    if (!verses) return html`<div class="verses">Carregando…</div>`
    const background = markColor(highlight.color).background
    const rows = []
    for (let v = highlight.verse; v <= highlight.verseEnd; v++) {
      const text = verses[v - 1] ?? ''
      const piece = highlight.pieces.find((p) => p.verse === v)
      rows.push(html`<p>
        <span class="num">${v}</span>${piece
          ? html`${text.slice(0, piece.startOffset)}<mark
                style="background:${background};color:${MARK_TEXT_COLOR}"
                >${text.slice(piece.startOffset, piece.endOffset)}</mark
              >${text.slice(piece.endOffset)}`
          : text}
      </p>`)
    }
    return html`<div class="verses" @click=${(e) => e.stopPropagation()}>${rows}</div>`
  }

  _copyTopicSummary(topic, matchedHighlights) {
    const lines = [topic.title, `Categoria: ${topic.category}`]
    if (topic.summary) lines.push(topic.summary)
    if (topic.tags?.length) lines.push(`Tags: ${topic.tags.join(', ')}`)
    if (matchedHighlights.length) {
      lines.push('', 'Marcações vinculadas:')
      for (const { highlight } of matchedHighlights) {
        lines.push(`- ${highlight.fullRef}: "${highlight.text}"`)
      }
    }
    if (topic.remarks) {
      lines.push('', 'Anotações:', topic.remarks)
    }
    const text = lines.join('\n')
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text).then(() => {
        this._showToast('Resumo do estudo copiado!')
      })
    }
  }

  render() {
    const active = this._activeTopicId
      ? this._topics.find((t) => t.id === this._activeTopicId)
      : null
    const allHighlights = this._highlightGroups()

    return html`
      ${active ? this._renderDetail(active, allHighlights) : this._renderList(allHighlights)}
      ${this._renderNewDialog()}
      ${this._renderEditDialog(active)}
      ${this._renderTemplatePickerDialog({
        open: this._systematicDialogOpen,
        onClose: () => (this._systematicDialogOpen = false),
        title: 'Adicionar de Teologia Sistemática',
        intro:
          'Escolha uma divisão clássica da Teologia Sistemática para criar um estudo já com tags e passagens-chave sugeridas:',
        templates: SYSTEMATIC_THEOLOGY_TEMPLATES,
      })}
      ${this._renderTemplatePickerDialog({
        open: this._navesDialogOpen,
        onClose: () => (this._navesDialogOpen = false),
        title: 'Índice Temático Bíblico (Nave)',
        intro:
          'Importe temas clássicos do Índice Temático de Nave (Domínio Público) mapeados para coordenadas bíblicas em português:',
        templates: NAVES_TOPICAL_TEMPLATES,
      })}
      ${this._renderDeleteConfirmDialog()}
      <verse-study-dialog></verse-study-dialog>
      ${this._toastMessage ? html`<div class="toast">${this._toastMessage}</div>` : ''}
    `
  }

  _renderList(allHighlights) {
    const existingTemplateIds = new Set(this._topics.map((t) => t.templateId).filter(Boolean))
    const missingDefaults = DEFAULT_CONTROVERSY_TOPICS.filter(
      (d) => !existingTemplateIds.has(d.templateId)
    ).length

    const filtered =
      this._categoryFilter === 'all'
        ? this._topics
        : this._topics.filter((t) => t.category === this._categoryFilter)

    const filterChip = (label, value) => html`
      <fzl-reader-chapterview
        .label=${label}
        ?selected=${this._categoryFilter === value}
        @fzl-click=${() => (this._categoryFilter = value)}
      ></fzl-reader-chapterview>
    `

    return html`
      <div class="header-row">
        <h1>
          <md-icon>school</md-icon>
          Temas de Estudo & Teologia
        </h1>
        <div class="header-actions">
          <md-outlined-button @click=${() => (this._systematicDialogOpen = true)}>
            <md-icon slot="icon">library_add</md-icon>
            Teologia Sistemática
          </md-outlined-button>
          <md-outlined-button @click=${() => (this._navesDialogOpen = true)}>
            <md-icon slot="icon">topic</md-icon>
            Índice Temático (Nave)
          </md-outlined-button>
          <md-filled-button @click=${this._openNewDialog}>
            <md-icon slot="icon">add</md-icon>
            Novo tópico
          </md-filled-button>
        </div>
      </div>

      <p class="subtitle">
        Explore controvérsias teológicas, adicione temas da Teologia Sistemática ou crie tópicos
        próprios. Suas <strong>marcações</strong> na Bíblia com as mesmas tags aparecem
        automaticamente em cada estudo.
      </p>

      <div class="filter-row">
        <fzl-reader-chapterview-group selection-mode="none">
          ${filterChip('Todos', 'all')}
          ${STUDY_TOPIC_CATEGORIES.map((cat) => filterChip(cat, cat))}
        </fzl-reader-chapterview-group>
        ${missingDefaults > 0
          ? html`
              <md-text-button @click=${this._restoreDefaults}>
                <md-icon slot="icon">restore</md-icon>
                Restaurar controvérsias (${missingDefaults})
              </md-text-button>
            `
          : ''}
      </div>

      ${filtered.length === 0
        ? html`
            <div class="empty-state">
              <md-icon>school</md-icon>
              <p>
                Nenhum tema encontrado nesta categoria. Toque em <strong>"Teologia Sistemática"</strong>
                ou <strong>"Novo tópico"</strong> acima para adicionar.
              </p>
            </div>
          `
        : filtered.map((topic) => {
            const matched = this._matchingHighlights(topic, allHighlights)
            const keyCount = topic.keyVerses?.length || 0
            return html`
              <div
                class="topic-card"
                role="button"
                tabindex="0"
                @click=${() => this._selectTopic(topic.id)}
                @keydown=${(e) => (e.key === 'Enter' ? this._selectTopic(topic.id) : null)}
              >
                <div class="info">
                  <div class="meta-row">
                    <span class="badge ${this._categoryClass(topic.category)}">${topic.category}</span>
                    <span class="count-pill">
                      <md-icon style="--md-icon-size:15px">bookmarks</md-icon>
                      ${matched.length} ${matched.length === 1 ? 'marcação' : 'marcações'}
                    </span>
                    ${keyCount > 0
                      ? html`
                          <span class="count-pill">
                            <md-icon style="--md-icon-size:15px">menu_book</md-icon>
                            ${keyCount} ${keyCount === 1 ? 'referência' : 'referências'}
                          </span>
                        `
                      : ''}
                  </div>
                  <div class="title">${topic.title}</div>
                  ${topic.summary ? html`<p class="summary">${topic.summary}</p>` : ''}
                  ${topic.tags?.length
                    ? html`
                        <div class="tags-inline">
                          ${topic.tags.map((t) => html`<fzl-reader-chapterview .label=${t}></fzl-reader-chapterview>`)}
                        </div>
                      `
                    : ''}
                </div>
                <md-icon style="color:var(--md-sys-color-on-surface-variant)">chevron_right</md-icon>
              </div>
            `
          })}
    `
  }

  _renderDetail(topic, allHighlights) {
    const matched = this._matchingHighlights(topic, allHighlights)
    const keyVerses = topic.keyVerses || []

    return html`
      <button class="back-btn" @click=${this._goBackToList}>
        <md-icon style="--md-icon-size:18px">arrow_back</md-icon>
        Voltar para temas de estudo
      </button>

      <div class="detail-container">
        <div class="detail-header">
          <div>
            <span class="badge ${this._categoryClass(topic.category)}">${topic.category}</span>
            <h2 class="detail-title">${topic.title}</h2>
            ${topic.summary ? html`<p class="detail-summary">${topic.summary}</p>` : ''}
          </div>
          <div style="display:flex;gap:4px;">
            <md-icon-button
              aria-label="Editar tópico"
              title="Editar tópico"
              @click=${() => this._openEditDialog(topic)}
            >
              <md-icon>edit</md-icon>
            </md-icon-button>
            <md-icon-button
              aria-label="Copiar resumo do estudo"
              title="Copiar resumo"
              @click=${() => this._copyTopicSummary(topic, matched)}
            >
              <md-icon>content_copy</md-icon>
            </md-icon-button>
          </div>
        </div>

        <div>
          <div class="section-title">
            <md-icon>sell</md-icon>
            Tags do Tópico (${topic.tags?.length || 0})
          </div>
          <p class="section-hint">
            Todas as marcações feitas durante a leitura da Bíblia que tiverem ao menos uma destas
            tags serão exibidas automaticamente abaixo.
          </p>
          ${topic.tags?.length
            ? html`
                <fzl-reader-chapterview-group selection-mode="none">
                  ${topic.tags.map(
                    (t) => html`
                      <fzl-reader-chapterview
                        .label=${t}
                        selected
                        removable
                        remove-aria-label="Remover tag ${t}"
                        @fzl-remove=${() => this._removeTagFromTopic(topic, t)}
                      ></fzl-reader-chapterview>
                    `
                  )}
                </fzl-reader-chapterview-group>
              `
            : html`<p class="section-hint">Nenhuma tag associada ainda.</p>`}
          <div class="tag-add-row">
            <md-outlined-text-field
              label="Adicionar tag ao tópico"
              placeholder="Ex: graça, fé, justificação"
              supporting-text="Separe múltiplas tags por vírgula"
              .value=${live(this._newTagInput)}
              @input=${(e) => (this._newTagInput = e.target.value)}
              @keydown=${(e) => {
                if (e.key === 'Enter' || e.keyCode === 13) {
                  e.preventDefault()
                  this._addTagToTopic(topic, this._newTagInput)
                }
              }}
            ></md-outlined-text-field>
            <md-filled-button
              style="margin-top:6px;"
              ?disabled=${!this._newTagInput.trim()}
              @click=${() => this._addTagToTopic(topic, this._newTagInput)}
            >
              Adicionar
            </md-filled-button>
          </div>
        </div>

        <div>
          <div class="section-title">
            <md-icon>bookmarks</md-icon>
            Marcações Vinculadas (${matched.length})
          </div>
          ${matched.length === 0
            ? html`
                <div class="empty-state">
                  <md-icon>bookmarks</md-icon>
                  <p>
                    Nenhuma marcação encontrada com as tags deste tópico ainda. Ao destacar um
                    trecho na Bíblia e adicionar uma tag correspondente em
                    <strong>Meus destaques</strong>, ela aparecerá aqui automaticamente.
                  </p>
                </div>
              `
            : matched.map(({ highlight, matchedTags }) => {
                const expanded = this._expandedHighlights.has(highlight.id)
                return html`
                  <div
                    class="mark"
                    role="button"
                    tabindex="0"
                    title="Abrir no capítulo"
                    style="border-left-color:${markColor(highlight.color).background}"
                    @click=${() => navigateToChapter(highlight.book, highlight.chapter, highlight.verse)}
                    @keydown=${(e) =>
                      e.key === 'Enter' && e.target === e.currentTarget
                        ? navigateToChapter(highlight.book, highlight.chapter, highlight.verse)
                        : null}
                  >
                    <div class="body">
                      <p class="excerpt">“${highlight.text}”</p>
                      <div class="ref-row">
                        <span class="ref">${highlight.fullRef}</span>
                        <button
                          type="button"
                          class="toggle"
                          aria-expanded=${expanded ? 'true' : 'false'}
                          @click=${(e) => this._toggleExpanded(e, highlight)}
                        >
                          <md-icon>${expanded ? 'expand_less' : 'expand_more'}</md-icon>
                          ${expanded ? 'Ocultar versículo' : 'Ver versículo'}
                        </button>
                        <button
                          type="button"
                          class="toggle"
                          @click=${(e) =>
                            this._openVerseStudy(e, {
                              bookId: highlight.book,
                              bookName: highlight.bookName,
                              chapter: highlight.chapter,
                              verse: highlight.verse,
                              text: highlight.text,
                            })}
                        >
                          <md-icon>travel_explore</md-icon>
                          Estudar (Refs / Strong)
                        </button>
                        ${matchedTags.map((t) => html`<fzl-reader-chapterview .label=${t} selected></fzl-reader-chapterview>`)}
                      </div>
                      ${expanded ? this._renderVerses(highlight) : ''}
                    </div>
                  </div>
                `
              })}
        </div>

        ${keyVerses.length
          ? html`
              <div>
                <div class="section-title">
                  <md-icon>menu_book</md-icon>
                  Passagens-Chave Sugeridas
                </div>
                <p class="section-hint">
                  Toque em uma referência para abrir o texto bíblico, ler no contexto e fazer suas
                  marcações.
                </p>
                <div class="key-verses">
                  ${keyVerses.map(
                    (v) => html`
                      <span class="key-verse-pair">
                        <button
                          type="button"
                          class="key-verse-link"
                          title="Abrir no capítulo"
                          @click=${() => navigateToChapter(v.book, v.chapter, v.verse)}
                        >
                          ${v.bookName} ${v.chapter}:${v.verse}
                        </button>
                        <md-icon-button
                          aria-label="Estudar passagem (Referências, Comentários e Strong)"
                          title="Estudar (Refs / Comentários / Strong)"
                          @click=${(e) =>
                            this._openVerseStudy(e, {
                              bookId: v.book,
                              bookName: v.bookName,
                              chapter: v.chapter,
                              verse: v.verse,
                            })}
                        >
                          <md-icon style="font-size:18px;--md-icon-size:18px;">travel_explore</md-icon>
                        </md-icon-button>
                      </span>
                    `
                  )}
                </div>
              </div>
            `
          : ''}

        <div>
          <fzl-google-doc-editor
            .docUrl=${topic.googleDocUrl || ''}
            title=${topic.title}
            description="Documento de estudo vinculado no Google Docs"
            @fzl-doc-change=${(e) => this._onGoogleDocChange(e, topic)}
          ></fzl-google-doc-editor>
        </div>

        <div class="remarks-box">
          <div class="section-title">
            <md-icon>notes</md-icon>
            Anotações de Estudo
          </div>
          <textarea
            class="remarks-textarea"
            placeholder="Registre argumentos, referências cruzadas, comentários e conclusões sobre este tema..."
            .value=${topic.remarks || ''}
            @input=${this._onRemarksInput}
          ></textarea>
          <div class="save-indicator">
            <md-icon style="--md-icon-size:14px;color:var(--md-sys-color-primary)">check_circle</md-icon>
            Salvo automaticamente
          </div>
        </div>

        <div class="actions-footer">
          <md-filled-button @click=${() => this._copyTopicSummary(topic, matched)}>
            <md-icon slot="icon">content_copy</md-icon>
            Copiar resumo do estudo
          </md-filled-button>
          <md-text-button
            style="--md-text-button-label-text-color:var(--md-sys-color-error, #ba1a1a)"
            @click=${() => (this._confirmDeleteId = topic.id)}
          >
            <md-icon slot="icon">delete</md-icon>
            Excluir tópico
          </md-text-button>
        </div>
      </div>
    `
  }

  _renderTopicFormFields() {
    return html`
      <div style="display:flex;flex-direction:column;gap:14px;min-width:280px;">
        <md-outlined-text-field
          label="Título do tópico"
          placeholder="Ex: Justificação pela Fé"
          .value=${live(this._formTitle)}
          @input=${(e) => (this._formTitle = e.target.value)}
        ></md-outlined-text-field>

        <md-outlined-select
          label="Categoria"
          .value=${live(this._formCategory)}
          @change=${(e) => (this._formCategory = e.target.value)}
        >
          ${STUDY_TOPIC_CATEGORIES.map(
            (cat) => html`<md-select-option value=${cat}><div slot="headline">${cat}</div></md-select-option>`
          )}
        </md-outlined-select>

        <md-outlined-text-field
          type="textarea"
          rows="3"
          label="Resumo / Pergunta central"
          placeholder="Breve descrição do tema ou controvérsia..."
          .value=${live(this._formSummary)}
          @input=${(e) => (this._formSummary = e.target.value)}
        ></md-outlined-text-field>

        <md-outlined-text-field
          label="Tags para vincular marcações"
          placeholder="Ex: fé, graça, justificação"
          supporting-text="Separe múltiplas tags com vírgula"
          .value=${live(this._formTags)}
          @input=${(e) => (this._formTags = e.target.value)}
        ></md-outlined-text-field>
      </div>
    `
  }

  _renderNewDialog() {
    if (!this._newDialogOpen) return ''
    return html`
      <md-dialog open @closed=${() => (this._newDialogOpen = false)}>
        <div slot="headline">Novo Tópico de Estudo</div>
        <div slot="content">${this._renderTopicFormFields()}</div>
        <div slot="actions">
          <md-text-button @click=${() => (this._newDialogOpen = false)}>Cancelar</md-text-button>
          <md-filled-button ?disabled=${!this._formTitle.trim()} @click=${this._createCustomTopic}>
            Criar tópico
          </md-filled-button>
        </div>
      </md-dialog>
    `
  }

  _renderEditDialog(topic) {
    if (!this._editDialogOpen || !topic) return ''
    return html`
      <md-dialog open @closed=${() => (this._editDialogOpen = false)}>
        <div slot="headline">Editar Tópico de Estudo</div>
        <div slot="content">${this._renderTopicFormFields()}</div>
        <div slot="actions">
          <md-text-button @click=${() => (this._editDialogOpen = false)}>Cancelar</md-text-button>
          <md-filled-button ?disabled=${!this._formTitle.trim()} @click=${this._saveEditTopic}>
            Salvar
          </md-filled-button>
        </div>
      </md-dialog>
    `
  }

  _renderTemplatePickerDialog({ open, onClose, title, intro, templates }) {
    if (!open) return ''
    const existingIds = new Set(this._topics.map((t) => t.templateId).filter(Boolean))
    return html`
      <md-dialog open @closed=${onClose}>
        <div slot="headline">${title}</div>
        <div slot="content" style="max-height:65vh;overflow-y:auto;min-width:300px;">
          <p class="section-hint" style="margin-top:0;">${intro}</p>
          ${templates.map((tpl) => {
            const added = existingIds.has(tpl.templateId)
            return html`
              <div class="systematic-item">
                <div class="info">
                  <div class="title">${tpl.title}</div>
                  <div class="desc">${tpl.summary}</div>
                </div>
                <md-text-button @click=${() => this._addCatalogTemplate(tpl, onClose)}>
                  ${added ? 'Abrir' : 'Adicionar'}
                </md-text-button>
              </div>
            `
          })}
        </div>
        <div slot="actions">
          <md-text-button @click=${onClose}>Fechar</md-text-button>
        </div>
      </md-dialog>
    `
  }

  _renderDeleteConfirmDialog() {
    if (!this._confirmDeleteId) return ''
    return html`
      <md-dialog open @closed=${() => (this._confirmDeleteId = null)}>
        <div slot="headline">Excluir Tópico</div>
        <div slot="content">
          Tem certeza de que deseja excluir este tópico de estudo e suas anotações? Suas marcações
          na Bíblia não serão apagadas.
        </div>
        <div slot="actions">
          <md-text-button @click=${() => (this._confirmDeleteId = null)}>Cancelar</md-text-button>
          <md-filled-button
            style="--md-filled-button-container-color:var(--md-sys-color-error, #ba1a1a)"
            @click=${() => this._deleteTopic(this._confirmDeleteId)}
          >
            Excluir
          </md-filled-button>
        </div>
      </md-dialog>
    `
  }
}

customElements.define('studies-view', StudiesView)
