import { LitElement, html, css } from 'lit'
import { live } from 'lit/directives/live.js'
import '@fzl/webcomponents-lit/reader-chapterview'
import '@fzl/webcomponents-lit/reader-mark-bar'
import './verse-study-dialog.js'
import { bibleDataService } from '../services/bible-data-service.js'
import { storageService, markGroupId, getTodayDateString } from '../services/storage-service.js'
import { syncService } from '../services/sync-service.js'
import { navigateToChapter } from '../router.js'
import { MARK_COLORS, MARK_TEXT_COLOR, markColor } from '../mark-colors.js'

const READER_MARK_COLORS = MARK_COLORS.map((c) => ({
  id: c.id,
  name: c.label,
  bg: c.background,
  border: c.background,
  text: MARK_TEXT_COLOR,
}))

const QUICK_CULT_TITLES = [
  'Culto de Domingo',
  'Culto da Família',
  'Culto de Ensino',
  'Culto de Doutrina',
  'Culto de Jovens',
  'Culto de Oração',
  'Estudo Bíblico',
]

// How long a verse must stay mostly on screen before it auto-marks as read —
// avoids marking every verse read from a quick scroll-past.
const AUTO_READ_DWELL_MS = 1200
// Fraction of a verse's height that must be visible to count as "being read".
const AUTO_READ_VISIBLE_RATIO = 0.6
// How long the selection must hold still before the bar reacts. The bar covers
// nothing the reader is looking at, so this only damps the churn of dragging a
// handle across a phrase; it is not a wait for the selection to be final.
const SELECTION_TRACK_MS = 120
// Space left between the bottom of the selection and the top of the bar when
// scrolling a selection out from behind it.
const REVEAL_GAP = 8
// How long the verse opened from a highlight stays tinted before fading back.
const VERSE_FLASH_MS = 1600

/** Nearest scrollable ancestor, crossing shadow boundaries. */
function scrollParent(el) {
  let node = el.parentNode ?? el.host
  while (node) {
    if (node.nodeType === Node.ELEMENT_NODE) {
      const overflow = getComputedStyle(node).overflowY
      if (/(auto|scroll)/.test(overflow)) return node
    }
    node = node.parentNode ?? node.host
  }
  return null
}

/** Character offset of (node, offset) counted from the start of `root`'s text. */
function offsetWithin(root, node, offset) {
  const range = document.createRange()
  range.selectNodeContents(root)
  try {
    range.setEnd(node, offset)
  } catch {
    return null
  }
  return range.toString().length
}

/**
 * The part of `range` that falls inside one verse span, as a verse-relative
 * piece, or null when nothing but whitespace is left. The first and last verse
 * of a drag keep the selection's own boundary; the verses in between are
 * covered end to end.
 */
function clipToVerse(range, el) {
  const clipped = document.createRange()
  clipped.selectNodeContents(el)
  if (clipped.compareBoundaryPoints(Range.START_TO_START, range) < 0) {
    clipped.setStart(range.startContainer, range.startOffset)
  }
  if (clipped.compareBoundaryPoints(Range.END_TO_END, range) > 0) {
    clipped.setEnd(range.endContainer, range.endOffset)
  }
  let start = offsetWithin(el, clipped.startContainer, clipped.startOffset)
  let end = offsetWithin(el, clipped.endContainer, clipped.endOffset)
  if (start === null || end === null) return null
  if (start > end) [start, end] = [end, start]

  // Selection handles routinely overshoot onto the surrounding spaces, and a
  // drag that stops just past a verse boundary leaves the next verse with
  // nothing but whitespace in it.
  const full = el.textContent
  while (start < end && /\s/.test(full[start])) start++
  while (end > start && /\s/.test(full[end - 1])) end--
  if (end <= start) return null

  return {
    verse: Number(el.dataset.verseText),
    startOffset: start,
    endOffset: end,
    text: full.slice(start, end),
  }
}

/**
 * Splits a verse into alternating plain/marked runs. Marks are applied in
 * start order and clipped to what's still unconsumed, so overlapping or stale
 * offsets degrade into a shorter highlight instead of corrupting the text.
 */
function segmentVerse(text, marks) {
  const segments = []
  let cursor = 0
  for (const mark of [...marks].sort((a, b) => a.startOffset - b.startOffset)) {
    const start = Math.max(mark.startOffset, cursor)
    const end = Math.min(mark.endOffset, text.length)
    if (end <= start) continue
    if (start > cursor) segments.push({ text: text.slice(cursor, start), mark: null })
    segments.push({ text: text.slice(start, end), mark })
    cursor = end
  }
  if (cursor < text.length) segments.push({ text: text.slice(cursor), mark: null })
  return segments
}

export class ChapterView extends LitElement {
  static properties = {
    bookId: { attribute: 'book-id' },
    chapter: { type: Number },
    verse: { type: Number },
    fontScale: { type: Number, attribute: 'font-scale' },
    _books: { state: true },
    _bookMeta: { state: true },
    _verses: { state: true },
    _error: { state: true },
    _sel: { state: true },
    _editing: { state: true },
    _verseOptions: { state: true },
    _newTodaySermonPrompt: { state: true },
    _pickSermonDialogOpen: { state: true },
    _cultTitleInput: { state: true },
    _toastMessage: { state: true },
    _toastActionLabel: { state: true },
    _taggingGroupId: { state: true },
    _tagInput: { state: true },
  }

  static styles = css`
    :host {
      display: block;
      max-width: 720px;
      margin: 0 auto;
      padding: 16px 24px 64px;
    }
    :host([data-bar-open]) {
      padding-bottom: 128px;
    }
    header {
      display: flex;
      align-items: baseline;
      justify-content: space-between;
      gap: 16px;
      margin-bottom: 8px;
    }
    h1 {
      font-size: 1.5rem;
      margin: 0;
    }
    h1 .book-link {
      color: inherit;
      text-decoration: none;
    }
    h1 .book-link:hover {
      text-decoration: underline;
    }
    .verse {
      margin: 0 0 0.6em;
      line-height: 1.6;
      font-size: calc(1rem * var(--font-scale, 1));
      cursor: pointer;
      border-radius: 4px;
      padding: 2px 4px;
    }
    .verse:hover {
      background: var(--md-sys-color-surface-variant);
    }
    .verse[data-bookmarked] {
      background: var(--md-sys-color-primary-container);
    }
    .verse[data-read] {
      opacity: 0.7;
    }
    .verse.flash {
      animation: verse-flash 1.6s ease-out;
    }
    @keyframes verse-flash {
      from {
        background: var(--md-sys-color-primary-container);
      }
      to {
        background: transparent;
      }
    }
    .verse-num {
      font-weight: 600;
      color: var(--md-sys-color-primary);
      margin-right: 6px;
      font-size: 0.75em;
      vertical-align: super;
      cursor: pointer;
      padding: 1px 4px;
      border-radius: 3px;
    }
    .verse-num:hover {
      background: var(--md-sys-color-secondary);
      color: var(--md-sys-color-on-secondary);
    }
    mark {
      border-radius: 3px;
      padding: 1px 0;
    }
    nav.chapter-nav {
      display: flex;
      justify-content: space-between;
      margin-top: 32px;
    }
    .toast {
      position: fixed;
      left: 50%;
      bottom: 24px;
      transform: translateX(-50%);
      display: inline-flex;
      align-items: center;
      gap: 12px;
      background: var(--md-sys-color-inverse-surface, #313033);
      color: var(--md-sys-color-inverse-on-surface, #f4eff4);
      padding: 10px 18px;
      border-radius: 8px;
      font-size: 0.9rem;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
      z-index: 100;
      animation: fadein 0.2s;
    }
    .toast-action {
      background: none;
      border: none;
      color: var(--md-sys-color-inverse-primary, #d0bcff);
      font: inherit;
      font-weight: 600;
      cursor: pointer;
      padding: 2px 4px;
      white-space: nowrap;
    }
    .dialog-label {
      margin: 16px 0 6px;
      font-size: 0.8rem;
      color: var(--md-sys-color-on-surface-variant);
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
    this.fontScale = 1
    this._sel = null
    this._editing = null
    this._verseOptions = null
    this._newTodaySermonPrompt = false
    this._pickSermonDialogOpen = false
    this._cultTitleInput = ''
    this._pendingVerseForToday = null
    this._toastMessage = null
    this._toastActionLabel = null
    this._toastActionCallback = null
    this._taggingGroupId = null
    this._tagInput = ''
    // Android hands a long-press to its own selection UI and dispatches
    // touchcancel rather than touchend, so a touch-event trigger never fires
    // for the very gesture that selects text. selectionchange is the signal
    // the browser actually emits, whatever the input method.
    this._onSelectionChange = () => {
      clearTimeout(this._selectionTimer)
      this._selectionTimer = setTimeout(() => this._trackSelection(), SELECTION_TRACK_MS)
    }
    // Editing an existing mark has no selection to collapse, so a tap anywhere
    // outside the bar is what dismisses it.
    this._onDocumentPointerDown = (event) => {
      if (!this._editing) return
      const bar = this.renderRoot.querySelector('fzl-reader-mark-bar')
      if (bar && event.composedPath().includes(bar)) return
      this._editing = null
      if (bar) bar.hide()
      this.requestUpdate()
    }
  }

  connectedCallback() {
    super.connectedCallback()
    document.addEventListener('selectionchange', this._onSelectionChange)
    document.addEventListener('pointerdown', this._onDocumentPointerDown, true)
  }

  updated(changed) {
    if (changed.has('bookId') || changed.has('chapter')) {
      this._load()
    } else if (changed.has('verse')) {
      // Same chapter, different target — e.g. two highlights in one chapter
      // opened one after the other, which never reloads the verses.
      this._revealVerse()
    }
    if (changed.has('fontScale')) {
      this.style.setProperty('--font-scale', String(this.fontScale))
    }
    this.toggleAttribute('data-bar-open', this._barOpen)
  }

  disconnectedCallback() {
    super.disconnectedCallback()
    this._teardownReadObserver()
    document.removeEventListener('selectionchange', this._onSelectionChange)
    document.removeEventListener('pointerdown', this._onDocumentPointerDown, true)
    clearTimeout(this._selectionTimer)
    clearTimeout(this._flashTimer)
  }

  _scrollToTop() {
    const scroller =
      scrollParent(this) ??
      this.closest('main') ??
      document.querySelector('app-shell')?.shadowRoot?.querySelector('main')
    if (scroller) {
      scroller.scrollTop = 0
    }
    this.scrollTop = 0
    window.scrollTo?.(0, 0)
    if (document.documentElement) document.documentElement.scrollTop = 0
    if (document.body) document.body.scrollTop = 0
  }

  async _load() {
    this._error = null
    this._sel = null
    this._editing = null
    this._teardownReadObserver()
    try {
      const index = await bibleDataService.getIndex()
      this._books = index
      this._bookMeta = index.find((b) => b.id === this.bookId) ?? null
      this._verses = await bibleDataService.getChapter(this.bookId, this.chapter)
      storageService.setLastRead(this.bookId, this.chapter)
      await this.updateComplete
      if (!this.verse) {
        this._scrollToTop()
      }
      this._setupReadObserver()
      this._revealVerse()
    } catch (err) {
      this._error = err.message
      this._verses = null
    }
  }

  /** Watches every verse and auto-marks it read once it's been mostly visible for a moment. */
  _setupReadObserver() {
    const verseEls = this.renderRoot.querySelectorAll('.verse[data-verse]')
    if (!verseEls.length) return
    this._pendingReadTimers = new Map()
    this._readObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const verseNum = Number(entry.target.dataset.verse)
          if (entry.isIntersecting) {
            if (!this._pendingReadTimers.has(verseNum)) {
              const timer = setTimeout(() => {
                this._pendingReadTimers.delete(verseNum)
                this._markVerseReadAuto(verseNum)
              }, AUTO_READ_DWELL_MS)
              this._pendingReadTimers.set(verseNum, timer)
            }
          } else {
            const timer = this._pendingReadTimers.get(verseNum)
            if (timer) {
              clearTimeout(timer)
              this._pendingReadTimers.delete(verseNum)
            }
          }
        }
      },
      { threshold: AUTO_READ_VISIBLE_RATIO }
    )
    verseEls.forEach((el) => this._readObserver.observe(el))
  }

  _teardownReadObserver() {
    this._readObserver?.disconnect()
    this._readObserver = null
    if (this._pendingReadTimers) {
      for (const timer of this._pendingReadTimers.values()) clearTimeout(timer)
      this._pendingReadTimers.clear()
    }
  }

  _markVerseReadAuto(verseNum) {
    const newlyMarked = storageService.markVerseRead(this.bookId, this.chapter, verseNum)
    if (!newlyMarked) return
    this.requestUpdate()
    syncService.enqueue('readVerse.add', {
      book: this.bookId,
      chapter: this.chapter,
      verse: verseNum,
    })
  }

  _openVerseOptionsDialog({ verseNum, verseEnd = null, text, groupId = null, pieces = null }) {
    this._verseOptions = { verseNum, verseEnd, text, groupId, pieces }
  }

  _closeVerseOptionsDialog() {
    this._verseOptions = null
  }

  _addCurrentVerseToTodaySermon() {
    if (!this._verseOptions) return
    const todaySermons = storageService.getTodaySermons()
    if (todaySermons.length > 0) {
      const sermon = todaySermons[0]
      storageService.addVerseToSermon(sermon.id, {
        book: this.bookId,
        bookName: this._bookMeta?.name || this.bookId,
        chapter: this.chapter,
        verse: this._verseOptions.verseNum,
        verseEnd: this._verseOptions.verseEnd,
        text: this._verseOptions.text,
      })
      const ref = this._verseOptions.verseEnd
        ? `${this._bookMeta?.name} ${this.chapter}:${this._verseOptions.verseNum}-${this._verseOptions.verseEnd}`
        : `${this._bookMeta?.name} ${this.chapter}:${this._verseOptions.verseNum}`
      this._showToast(`${ref} adicionado à pregação: ${sermon.title}`)
      this._verseOptions = null
    } else {
      this._cultTitleInput = 'Culto de Domingo'
      this._pendingVerseForToday = { ...this._verseOptions }
      this._verseOptions = null
      this._newTodaySermonPrompt = true
    }
  }

  _createTodaySermonWithPendingVerse() {
    if (!this._pendingVerseForToday) return
    const cult = this._cultTitleInput.trim() || 'Culto'
    const sermon = storageService.createSermon({
      cultTitle: cult,
      date: getTodayDateString(),
    })
    storageService.addVerseToSermon(sermon.id, {
      book: this.bookId,
      bookName: this._bookMeta?.name || this.bookId,
      chapter: this.chapter,
      verse: this._pendingVerseForToday.verseNum,
      verseEnd: this._pendingVerseForToday.verseEnd,
      text: this._pendingVerseForToday.text,
    })
    this._newTodaySermonPrompt = false
    this._pendingVerseForToday = null
    this._showToast('Pregação de hoje criada e versículo adicionado!')
  }

  _openPickSermonDialog() {
    this._pickSermonDialogOpen = true
  }

  _addVerseToSpecificSermon(sermon) {
    if (!this._verseOptions) return
    storageService.addVerseToSermon(sermon.id, {
      book: this.bookId,
      bookName: this._bookMeta?.name || this.bookId,
      chapter: this.chapter,
      verse: this._verseOptions.verseNum,
      verseEnd: this._verseOptions.verseEnd,
      text: this._verseOptions.text,
    })
    const ref = this._verseOptions.verseEnd
      ? `${this._bookMeta?.name} ${this.chapter}:${this._verseOptions.verseNum}-${this._verseOptions.verseEnd}`
      : `${this._bookMeta?.name} ${this.chapter}:${this._verseOptions.verseNum}`
    this._showToast(`${ref} adicionado a: ${sermon.title}`)
    this._pickSermonDialogOpen = false
    this._verseOptions = null
  }

  _copyCurrentVerse() {
    if (!this._verseOptions) return
    const ref = this._verseOptions.verseEnd
      ? `${this._bookMeta?.name} ${this.chapter}:${this._verseOptions.verseNum}-${this._verseOptions.verseEnd}`
      : `${this._bookMeta?.name} ${this.chapter}:${this._verseOptions.verseNum}`
    const content = `"${this._verseOptions.text}" (${ref})`
    if (navigator.clipboard) {
      navigator.clipboard.writeText(content).then(() => {
        this._showToast('Versículo copiado!')
      })
    } else {
      this._showToast('Não foi possível copiar.')
    }
    this._verseOptions = null
  }

  _toggleCurrentVerseBookmark() {
    if (!this._verseOptions) return
    const v = this._verseOptions.verseNum
    this._verseOptions = null
    this._toggleBookmark(v)
  }

  _openStudyFromVerseOptions() {
    const opts = this._verseOptions
    this._closeVerseOptionsDialog()
    if (!opts) return
    const dialog = this.renderRoot.querySelector('verse-study-dialog')
    dialog?.openForVerse({
      bookId: this.bookId,
      bookName: this._bookMeta?.name || this.bookId,
      chapter: this.chapter,
      verse: opts.verseNum,
      text: opts.text,
      initialTab: 'crossrefs',
    })
  }

  _showToast(msg, actionLabel = null, actionCallback = null, durationMs = 2800) {
    this._toastMessage = msg
    this._toastActionLabel = actionLabel
    this._toastActionCallback = actionCallback
    clearTimeout(this._toastTimer)
    this._toastTimer = setTimeout(() => {
      this._toastMessage = null
      this._toastActionLabel = null
      this._toastActionCallback = null
      this.requestUpdate()
    }, durationMs)
    this.requestUpdate()
  }

  _tagFromVerseOptions() {
    const opts = this._verseOptions
    this._closeVerseOptionsDialog()
    if (!opts) return
    if (opts.groupId) {
      this._openTagDialogForGroup(opts.groupId)
      return
    }
    if (opts.pieces?.length) {
      const created = storageService.addMarkedTexts(
        opts.pieces.map((piece) => ({
          book: this.bookId,
          chapter: this.chapter,
          verse: piece.verse,
          startOffset: piece.startOffset,
          endOffset: piece.endOffset,
          color: 'yellow',
          text: piece.text,
        }))
      )
      const groupId = created[0] ? markGroupId(created[0]) : null
      this.requestUpdate()
      if (groupId) this._openTagDialogForGroup(groupId)
    }
  }

  _openTagDialogForGroup(groupId) {
    this._tagInput = ''
    this._taggingGroupId = groupId
  }

  _closeTagDialog() {
    if (this._taggingGroupId && this._tagInput.trim()) {
      this._addTagToCurrentGroup(this._tagInput)
    }
    this._taggingGroupId = null
  }

  _addTagToCurrentGroup(input) {
    if (!this._taggingGroupId) return
    const names = input.split(',').filter((t) => t.trim())
    if (!names.length) return
    const current = storageService.getAllHighlightTags()[this._taggingGroupId] ?? []
    storageService.setHighlightTags(this._taggingGroupId, [...current, ...names])
    this._tagInput = ''
    this.requestUpdate()
  }

  _removeTagFromCurrentGroup(tag) {
    if (!this._taggingGroupId) return
    const current = storageService.getAllHighlightTags()[this._taggingGroupId] ?? []
    storageService.setHighlightTags(
      this._taggingGroupId,
      current.filter((t) => t !== tag)
    )
    this.requestUpdate()
  }

  _addSelectionToSermon() {
    const pieces = this._selection() ?? this._sel
    if (!pieces || !pieces.length) return
    const first = pieces[0].verse
    const last = pieces[pieces.length - 1].verse
    // The sermon links whole verses, and a long press usually selects a single
    // word, so take the full text of every verse the selection touches.
    this._openVerseOptionsDialog({
      verseNum: first,
      verseEnd: first !== last ? last : null,
      text: this._verses.slice(first - 1, last).join(' '),
      pieces,
    })
    this._clearSelection()
    this._sel = null
  }

  _toggleBookmark(verseNum) {
    // A click that ends a text selection isn't a bookmark tap — the selection
    // handler owns that gesture.
    if (this._selection()) return
    const { added } = storageService.toggleBookmark(this.bookId, this.chapter, verseNum)
    this.requestUpdate()
    syncService.enqueue(added ? 'bookmark.add' : 'bookmark.remove', {
      book: this.bookId,
      chapter: this.chapter,
      verse: verseNum,
    })
  }

  _toggleVerseRead(event, verseNum) {
    event.stopPropagation()
    const { added } = storageService.toggleReadVerse(this.bookId, this.chapter, verseNum)
    this.requestUpdate()
    syncService.enqueue(added ? 'readVerse.add' : 'readVerse.remove', {
      book: this.bookId,
      chapter: this.chapter,
      verse: verseNum,
    })
  }

  /**
   * The live selection as one entry per verse it touches, or null when there's
   * nothing usable: collapsed, or outside the verse text. Offsets are stored
   * per verse, so a selection dragged across a verse boundary comes back split
   * at the boundaries rather than rejected.
   */
  _selection() {
    const sel = this.renderRoot.getSelection?.() ?? document.getSelection()
    if (!sel || sel.isCollapsed || sel.rangeCount === 0) return null
    const range = sel.getRangeAt(0)
    const pieces = []
    for (const el of this.renderRoot.querySelectorAll('.verse-text')) {
      if (!range.intersectsNode(el)) continue
      const piece = clipToVerse(range, el)
      if (piece) pieces.push(piece)
    }
    return pieces.length ? pieces : null
  }

  get _barOpen() {
    return !!(this._sel || this._editing)
  }

  get _selectedText() {
    if (this._sel) {
      return this._sel.map((p) => p.text).join(' ')
    }
    if (this._editing) {
      return this._editing.text
    }
    return ''
  }

  /**
   * Follows the live selection instead of waiting for a final one. The bar can
   * appear while the reader is still dragging a handle, because the mark is cut
   * from whatever is selected at the moment a color is tapped, not from what was
   * selected when the bar appeared.
   */
  _trackSelection() {
    const selection = this._selection()
    const markBar = this.renderRoot.querySelector('fzl-reader-mark-bar')
    if (selection) {
      const wasOpen = this._barOpen
      this._editing = null
      this._sel = selection
      const rect = this._selectionRect()
      const text = selection.map((p) => p.text).join(' ')
      if (markBar) {
        markBar.showAt(rect, text)
      }
      if (!wasOpen) this._revealAboveBar(rect)
    } else if (this._sel) {
      this._sel = null
      if (markBar && !this._editing) {
        markBar.hide()
      }
    }
  }

  _editMark(event, mark) {
    event.stopPropagation()
    this._sel = null
    this._editing = mark
    const rect = event.currentTarget.getBoundingClientRect()
    const markBar = this.renderRoot.querySelector('fzl-reader-mark-bar')
    if (markBar) {
      markBar.showAt(rect, mark.text)
    }
    this._revealAboveBar(rect)
  }

  /**
   * Keeps the selection alive across the tap: the default action of a pointer
   * press outside the selection is to collapse it, which would leave nothing to
   * mark by the time the click lands.
   */
  _onBarPointerDown(event) {
    const path = event.composedPath()
    const isDrag = path.some((el) => el.classList?.contains('drag-handle'))
    if (!isDrag) {
      event.preventDefault()
    }
  }

  _applyColor(colorId) {
    let groupId = null
    if (this._editing) {
      groupId = markGroupId(this._editing)
      storageService.setMarkedGroupColor(groupId, colorId)
      this._editing = null
    } else {
      // Re-read rather than trusting what opened the bar, so handles dragged
      // after it appeared still land on the right words.
      const pieces = this._selection() ?? this._sel
      if (!pieces) return
      const created = storageService.addMarkedTexts(
        pieces.map((piece) => ({
          book: this.bookId,
          chapter: this.chapter,
          verse: piece.verse,
          startOffset: piece.startOffset,
          endOffset: piece.endOffset,
          color: colorId,
          text: piece.text,
        }))
      )
      groupId = created[0] ? markGroupId(created[0]) : null
      this._clearSelection()
      this._sel = null
    }
    const markBar = this.renderRoot.querySelector('fzl-reader-mark-bar')
    if (markBar) markBar.hide()
    if (groupId) {
      this._showToast(
        'Marcação salva.',
        '+ Tags / Estudo',
        () => this._openTagDialogForGroup(groupId),
        4500
      )
    } else {
      this.requestUpdate()
    }
  }

  _removeMark() {
    if (this._editing) storageService.removeMarkedGroup(markGroupId(this._editing))
    this._editing = null
    const markBar = this.renderRoot.querySelector('fzl-reader-mark-bar')
    if (markBar) markBar.hide()
    this.requestUpdate()
  }

  _onFzlBarClose() {
    this._clearSelection()
    this._sel = null
    this._editing = null
    this.requestUpdate()
  }

  _onFzlReaderAction(event) {
    const action = event.detail?.action
    if (action === 'clear') {
      if (this._editing) {
        this._removeMark()
      } else {
        this._clearSelection()
        this._sel = null
        const markBar = this.renderRoot.querySelector('fzl-reader-mark-bar')
        if (markBar) markBar.hide()
        this.requestUpdate()
      }
    } else if (action === 'note') {
      if (this._editing) {
        this._openVerseOptionsDialog({
          verseNum: this._editing.verse,
          verseEnd: null,
          text: this._editing.text,
          groupId: markGroupId(this._editing),
        })
        this._editing = null
      } else {
        this._addSelectionToSermon()
      }
      const markBar = this.renderRoot.querySelector('fzl-reader-mark-bar')
      if (markBar) markBar.hide()
      this.requestUpdate()
    } else if (action === 'share') {
      const text = this._selectedText
      if (navigator.share && text) {
        navigator
          .share({
            title: `${this._bookMeta?.name || this.bookId} ${this.chapter}`,
            text: `"${text}" (${this._bookMeta?.name || this.bookId} ${this.chapter})`,
          })
          .catch(() => {})
      } else if (text) {
        if (navigator.clipboard) {
          navigator.clipboard.writeText(`"${text}" (${this._bookMeta?.name || this.bookId} ${this.chapter})`).then(() => {
            this._showToast('Trecho copiado para compartilhamento!')
          })
        }
      }
    } else if (action === 'underline') {
      this._applyColor('yellow')
    }
  }

  /**
   * Brings the verse the reader was sent to into view and tints it briefly, so
   * arriving from the highlights list doesn't land at the top of a long chapter
   * with no clue which verse was meant.
   */
  _revealVerse() {
    if (!this.verse) return
    const el = this.renderRoot.querySelector(`.verse[data-verse="${this.verse}"]`)
    if (!el) return
    el.scrollIntoView({ block: 'center', behavior: 'smooth' })
    el.classList.remove('flash')
    // Re-adding the class in the same frame wouldn't restart the animation.
    requestAnimationFrame(() => el.classList.add('flash'))
    clearTimeout(this._flashTimer)
    this._flashTimer = setTimeout(() => el.classList.remove('flash'), VERSE_FLASH_MS)
  }

  /** Bounding box of the live selection, or null when there isn't one. */
  _selectionRect() {
    const sel = this.renderRoot.getSelection?.() ?? document.getSelection()
    if (!sel || sel.rangeCount === 0) return null
    return sel.getRangeAt(0).getBoundingClientRect()
  }

  /** Scrolls whatever the bar would cover back into view once it's on screen. */
  async _revealAboveBar(rect) {
    if (!rect) return
    await this.updateComplete
    const bar = this.renderRoot.querySelector('fzl-reader-mark-bar')
    if (!bar) return
    const barRect = bar.getBoundingClientRect()
    const overlap = rect.bottom - barRect.top + REVEAL_GAP
    if (overlap > 0 && barRect.bottom > rect.top) {
      const target = scrollParent(this) ?? window
      target.scrollBy({ top: overlap, behavior: 'smooth' })
    }
  }

  _clearSelection() {
    const sel = this.renderRoot.getSelection?.() ?? document.getSelection()
    sel?.removeAllRanges()
  }

  async _goToChapter(delta) {
    if (!this._bookMeta) return
    const next = this.chapter + delta
    if (next >= 1 && next <= this._bookMeta.chapters) {
      this._scrollToTop()
      navigateToChapter(this.bookId, next)
      return
    }

    const books = this._books || (await bibleDataService.getIndex())
    const bookIdx = books.findIndex((b) => b.id === this.bookId)
    if (delta > 0 && bookIdx >= 0 && bookIdx < books.length - 1) {
      const nextBook = books[bookIdx + 1]
      this._scrollToTop()
      navigateToChapter(nextBook.id, 1)
    } else if (delta < 0 && bookIdx > 0) {
      const prevBook = books[bookIdx - 1]
      this._scrollToTop()
      navigateToChapter(prevBook.id, prevBook.chapters)
    }
  }

  _renderVerseText(text, marks) {
    return segmentVerse(text, marks).map(({ text: run, mark }) => {
      if (!mark) return run
      const color = markColor(mark.color)
      return html`<mark
        style="background:${color.background};color:${MARK_TEXT_COLOR}"
        title="Toque para recolorir ou remover a marcação"
        @click=${(e) => this._editMark(e, mark)}
        >${run}</mark
      >`
    })
  }

  _renderMarkBar() {
    return html`
      <fzl-reader-mark-bar
        mode="floating"
        .colors=${READER_MARK_COLORS}
        ?visible=${this._barOpen}
        .selectedText=${this._selectedText}
        @fzl-mark=${(e) => this._applyColor(e.detail?.color?.id)}
        @fzl-reader-action=${this._onFzlReaderAction}
        @fzl-bar-close=${this._onFzlBarClose}
        @pointerdown=${this._onBarPointerDown}
      >
        <md-icon slot="note-icon">record_voice_over</md-icon>
      </fzl-reader-mark-bar>
    `
  }

  render() {
    if (this._error) {
      return html`<p>Não foi possível carregar este capítulo: ${this._error}</p>`
    }
    if (!this._verses || !this._bookMeta) {
      return html`<md-circular-progress indeterminate></md-circular-progress>`
    }
    return html`
      <header>
        <h1>
          <a class="book-link" href="#/${this.bookId}">${this._bookMeta.name}</a> ${this.chapter}
        </h1>
      </header>
      <div class="verses">
        ${(() => {
          const bookmarkedVerses = new Set(
            storageService
              .getBookmarks()
              .filter((b) => b.book === this.bookId && b.chapter === this.chapter)
              .map((b) => b.verse)
          )
          const readVerses = new Set(
            storageService
              .getReadVerses()
              .filter((v) => v.book === this.bookId && v.chapter === this.chapter)
              .map((v) => v.verse)
          )
          const marksByVerse = new Map()
          for (const mark of storageService.getMarkedTextsForChapter(this.bookId, this.chapter)) {
            const list = marksByVerse.get(mark.verse)
            if (list) list.push(mark)
            else marksByVerse.set(mark.verse, [mark])
          }
          return this._verses.map((text, i) => {
            const verseNum = i + 1
            const bookmarked = bookmarkedVerses.has(verseNum)
            const read = readVerses.has(verseNum)
            return html`
              <p
                class="verse"
                data-verse=${verseNum}
                ?data-bookmarked=${bookmarked}
                ?data-read=${read}
                title="Toque para favoritar; selecione o texto para marcar ou adicionar à pregação"
                @click=${() => this._toggleBookmark(verseNum)}
              >
                <span
                  class="verse-num"
                  title="Toque para marcar/desmarcar como lido"
                  @click=${(e) => this._toggleVerseRead(e, verseNum)}
                  >${verseNum}</span
                ><span class="verse-text" data-verse-text=${verseNum}
                  >${this._renderVerseText(text, marksByVerse.get(verseNum) ?? [])}</span
                >
              </p>
            `
          })
        })()}
      </div>
      ${this._renderMarkBar()}
      ${this._renderVerseOptionsDialog()}
      ${this._renderTodaySermonPromptDialog()}
      ${this._renderPickSermonDialog()}
      ${this._renderTagHighlightDialog()}
      <verse-study-dialog></verse-study-dialog>
      ${this._toastMessage
        ? html`<div class="toast">
            <span>${this._toastMessage}</span>
            ${this._toastActionLabel
              ? html`<button
                  type="button"
                  class="toast-action"
                  @click=${() => {
                    const cb = this._toastActionCallback
                    this._toastMessage = null
                    this._toastActionLabel = null
                    this._toastActionCallback = null
                    cb?.()
                  }}
                >
                  ${this._toastActionLabel}
                </button>`
              : ''}
          </div>`
        : ''}
      ${(() => {
        const books = this._books || []
        const bookIdx = books.findIndex((b) => b.id === this.bookId)
        const isFirst = this.chapter <= 1 && bookIdx <= 0
        const isLast = this.chapter >= this._bookMeta.chapters && (bookIdx === -1 || bookIdx >= books.length - 1)
        return html`
          <nav class="chapter-nav">
            <md-text-button ?disabled=${isFirst} @click=${() => this._goToChapter(-1)}>
              ← Capítulo anterior
            </md-text-button>
            <md-text-button ?disabled=${isLast} @click=${() => this._goToChapter(1)}>
              Próximo capítulo →
            </md-text-button>
          </nav>
        `
      })()}
    `
  }

  _renderVerseOptionsDialog() {
    if (!this._verseOptions) return ''
    const todaySermons = storageService.getTodaySermons()
    const ref = this._verseOptions.verseEnd
      ? `${this._bookMeta?.name} ${this.chapter}:${this._verseOptions.verseNum}-${this._verseOptions.verseEnd}`
      : `${this._bookMeta?.name} ${this.chapter}:${this._verseOptions.verseNum}`

    return html`
      <md-dialog open @closed=${this._closeVerseOptionsDialog}>
        <div slot="headline">${ref}</div>
        <div slot="content" style="max-height:65vh;overflow-y:auto;">
          <p style="font-size:0.95rem;font-style:italic;margin:0 0 16px;color:var(--md-sys-color-on-surface-variant);line-height:1.5;">
            “${this._verseOptions.text}”
          </p>
          <md-list style="margin:0 -24px;">
            <md-list-item type="button" @click=${this._addCurrentVerseToTodaySermon}>
              <md-icon slot="start">record_voice_over</md-icon>
              <div slot="headline">Adicionar à pregação de hoje</div>
              <div slot="supporting-text">
                ${todaySermons.length > 0
                  ? `Vincular a: ${todaySermons[0].title}`
                  : 'Criar pregação de hoje e vincular versículo'}
              </div>
            </md-list-item>
            <md-list-item type="button" @click=${this._openPickSermonDialog}>
              <md-icon slot="start">playlist_add</md-icon>
              <div slot="headline">Adicionar a outra pregação...</div>
              <div slot="supporting-text">Escolher pregação da lista</div>
            </md-list-item>
            ${this._verseOptions.groupId || this._verseOptions.pieces?.length
              ? html`
                  <md-list-item type="button" @click=${this._tagFromVerseOptions}>
                    <md-icon slot="start">school</md-icon>
                    <div slot="headline">Vincular a tema de estudo / Tags...</div>
                    <div slot="supporting-text">Destacar trecho e adicionar tags teológicas</div>
                  </md-list-item>
                `
              : ''}
            <md-list-item type="button" @click=${this._openStudyFromVerseOptions}>
              <md-icon slot="start">travel_explore</md-icon>
              <div slot="headline">Estudo Aprofundado (Referências, Comentários & Strong)</div>
              <div slot="supporting-text">Referências cruzadas, comentários e termos no original</div>
            </md-list-item>
            <md-list-item type="button" @click=${this._copyCurrentVerse}>
              <md-icon slot="start">content_copy</md-icon>
              <div slot="headline">Copiar versículo</div>
              <div slot="supporting-text">Copiar referência e texto</div>
            </md-list-item>
            <md-list-item type="button" @click=${this._toggleCurrentVerseBookmark}>
              <md-icon slot="start">bookmark</md-icon>
              <div slot="headline">Favoritar versículo</div>
            </md-list-item>
          </md-list>
        </div>
        <div slot="actions">
          <md-text-button @click=${this._closeVerseOptionsDialog}>Fechar</md-text-button>
        </div>
      </md-dialog>
    `
  }

  _renderTodaySermonPromptDialog() {
    if (!this._newTodaySermonPrompt) return ''
    return html`
      <md-dialog open @closed=${() => (this._newTodaySermonPrompt = false)}>
        <div slot="headline">Pregação de Hoje</div>
        <form slot="content" id="today-sermon-form" method="dialog" style="display:flex;flex-direction:column;gap:12px;min-width:280px;">
          <p style="margin:0;font-size:0.9rem;color:var(--md-sys-color-on-surface-variant);">
            Ainda não há pregação registrada para hoje. Informe o título do culto:
          </p>
          <md-outlined-text-field
            label="Título do Culto / Mensagem"
            placeholder="Ex: Culto da Família, Culto de Ensino..."
            .value=${this._cultTitleInput}
            @input=${(e) => (this._cultTitleInput = e.target.value)}
          ></md-outlined-text-field>

          <div style="font-size:0.8rem;color:var(--md-sys-color-on-surface-variant);">
            Sugestões rápidas:
          </div>
          <fzl-reader-chapterview-group selection-mode="none" style="margin: 10px 0;">
            ${QUICK_CULT_TITLES.map(
              (title) => html`
                <fzl-reader-chapterview
                  .label=${title}
                  ?selected=${this._cultTitleInput === title}
                  @fzl-click=${() => (this._cultTitleInput = title)}
                ></fzl-reader-chapterview>
              `
            )}
          </fzl-reader-chapterview-group>
        </form>
        <div slot="actions">
          <md-text-button @click=${() => (this._newTodaySermonPrompt = false)}>Cancelar</md-text-button>
          <md-filled-button @click=${this._createTodaySermonWithPendingVerse}>Criar e Adicionar</md-filled-button>
        </div>
      </md-dialog>
    `
  }

  _renderPickSermonDialog() {
    if (!this._pickSermonDialogOpen) return ''
    const sermons = storageService.getSermons()
    return html`
      <md-dialog open @closed=${() => (this._pickSermonDialogOpen = false)}>
        <div slot="headline">Selecionar Pregação</div>
        <div slot="content" style="max-height:60vh;overflow-y:auto;">
          ${sermons.length === 0
            ? html`<p style="color:var(--md-sys-color-on-surface-variant)">Nenhuma pregação cadastrada ainda.</p>`
            : html`
                <md-list style="margin:0 -24px;">
                  ${sermons.map(
                    (s) => html`
                      <md-list-item type="button" @click=${() => this._addVerseToSpecificSermon(s)}>
                        <md-icon slot="start">record_voice_over</md-icon>
                        <div slot="headline">${s.title}</div>
                        <div slot="supporting-text">${s.verses?.length || 0} versículos</div>
                      </md-list-item>
                    `
                  )}
                </md-list>
              `}
        </div>
        <div slot="actions">
          <md-text-button @click=${() => (this._pickSermonDialogOpen = false)}>Cancelar</md-text-button>
        </div>
      </md-dialog>
    `
  }

  _renderTagHighlightDialog() {
    if (!this._taggingGroupId) return ''
    const allTagsMap = storageService.getAllHighlightTags()
    const current = allTagsMap[this._taggingGroupId] ?? []
    const taken = new Set(current.map((t) => t.toLocaleLowerCase()))

    const topicTags = storageService
      .getAllStudyTopicTags()
      .filter((t) => !taken.has(t.toLocaleLowerCase()))
    const topicLower = new Set(topicTags.map((t) => t.toLocaleLowerCase()))

    const existingMap = new Map()
    for (const tags of Object.values(allTagsMap)) {
      for (const t of tags) {
        const key = t.toLocaleLowerCase()
        if (!taken.has(key) && !topicLower.has(key) && !existingMap.has(key)) {
          existingMap.set(key, t)
        }
      }
    }
    const existingTags = [...existingMap.values()].sort((a, b) => a.localeCompare(b, 'pt-BR'))

    return html`
      <md-dialog open @closed=${this._closeTagDialog}>
        <div slot="headline">Tags & Temas de Estudo</div>
        <div slot="content" style="min-width:260px;max-height:65vh;overflow-y:auto;">
          ${current.length
            ? html`<fzl-reader-chapterview-group selection-mode="none">
                ${current.map(
                  (t) => html`
                    <fzl-reader-chapterview
                      .label=${t}
                      selected
                      removable
                      remove-aria-label="Remover tag ${t}"
                      @fzl-remove=${() => this._removeTagFromCurrentGroup(t)}
                    ></fzl-reader-chapterview>
                  `
                )}
              </fzl-reader-chapterview-group>`
            : html`<p style="margin:0;color:var(--md-sys-color-on-surface-variant);">
                Esta marcação ainda não tem tags.
              </p>`}
          <md-outlined-text-field
            style="width:100%;margin-top:16px;"
            label="Nova tag"
            placeholder="Ex: graça, eleição, fé..."
            supporting-text="Separe várias tags com vírgula"
            .value=${live(this._tagInput)}
            @input=${(e) => (this._tagInput = e.target.value)}
            @keydown=${(e) => {
              if (e.key === 'Enter' || e.keyCode === 13) {
                e.preventDefault()
                this._addTagToCurrentGroup(this._tagInput)
              }
            }}
            @change=${() => this._addTagToCurrentGroup(this._tagInput)}
          ></md-outlined-text-field>
          ${topicTags.length
            ? html`
                <p class="dialog-label">Tags dos temas de estudo</p>
                <fzl-reader-chapterview-group selection-mode="none">
                  ${topicTags.map(
                    (t) => html`
                      <fzl-reader-chapterview
                        .label=${t}
                        @fzl-click=${() => this._addTagToCurrentGroup(t)}
                      >
                        <md-icon slot="icon" style="font-size:16px;--md-icon-size:16px;margin-right:2px;">add</md-icon>
                        ${t}
                      </fzl-reader-chapterview>
                    `
                  )}
                </fzl-reader-chapterview-group>
              `
            : ''}
          ${existingTags.length
            ? html`
                <p class="dialog-label">Tags existentes</p>
                <fzl-reader-chapterview-group selection-mode="none">
                  ${existingTags.map(
                    (t) => html`
                      <fzl-reader-chapterview
                        .label=${t}
                        @fzl-click=${() => this._addTagToCurrentGroup(t)}
                      >
                        <md-icon slot="icon" style="font-size:16px;--md-icon-size:16px;margin-right:2px;">add</md-icon>
                        ${t}
                      </fzl-reader-chapterview>
                    `
                  )}
                </fzl-reader-chapterview-group>
              `
            : ''}
        </div>
        <div slot="actions">
          <md-text-button
            ?disabled=${!this._tagInput.trim()}
            @click=${() => this._addTagToCurrentGroup(this._tagInput)}
          >
            Adicionar
          </md-text-button>
          <md-filled-button @click=${this._closeTagDialog}>Concluir</md-filled-button>
        </div>
      </md-dialog>
    `
  }
}

customElements.define('chapter-view', ChapterView)
