import { LitElement, html, css } from 'lit'
import { TUTORIALS } from '../data/tutorials.js'
import { navigateToTutorials } from '../router.js'

const BASE_URL = import.meta.env.BASE_URL || '/'

export class TutorialsView extends LitElement {
  static properties = {
    tutorialId: { type: String, attribute: 'tutorial-id' },
    _activeId: { state: true },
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
      margin-bottom: 12px;
    }
    h1 {
      font-size: 1.5rem;
      margin: 0;
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .subtitle {
      margin: 0 0 20px;
      font-size: 0.94rem;
      color: var(--md-sys-color-on-surface-variant);
      line-height: 1.5;
    }
    .tutorial-card {
      background: var(--md-sys-color-surface);
      border: 1px solid var(--md-sys-color-outline-variant, #e0e0e0);
      border-radius: 12px;
      padding: 16px 18px;
      margin-bottom: 14px;
      cursor: pointer;
      transition: background 0.15s ease, box-shadow 0.15s ease;
      display: flex;
      align-items: flex-start;
      gap: 14px;
    }
    .tutorial-card:hover {
      background: var(--md-sys-color-surface-variant);
      box-shadow: 0 2px 6px rgba(0, 0, 0, 0.08);
    }
    .card-icon {
      width: 40px;
      height: 40px;
      border-radius: 10px;
      background: var(--md-sys-color-primary-container);
      color: var(--md-sys-color-on-primary-container);
      display: grid;
      place-items: center;
      flex-shrink: 0;
    }
    .card-body {
      flex: 1;
      min-width: 0;
    }
    .card-title {
      font-size: 1.05rem;
      font-weight: 600;
      margin: 0 0 4px;
    }
    .card-summary {
      margin: 0 0 10px;
      font-size: 0.9rem;
      color: var(--md-sys-color-on-surface-variant);
      line-height: 1.45;
    }
    .meta-row {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 8px;
      font-size: 0.78rem;
    }
    .badge {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      padding: 2px 10px;
      border-radius: 12px;
      font-weight: 500;
      background: var(--md-sys-color-secondary-container);
      color: var(--md-sys-color-on-secondary-container);
    }
    .badge.video {
      background: var(--md-sys-color-primary-container);
      color: var(--md-sys-color-on-primary-container);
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
    .detail-header {
      border-bottom: 1px solid var(--md-sys-color-outline-variant, #e0e0e0);
      padding-bottom: 16px;
      margin-bottom: 20px;
    }
    .detail-title {
      font-size: 1.4rem;
      font-weight: 600;
      margin: 0 0 8px;
      display: flex;
      align-items: center;
      gap: 10px;
    }
    .detail-actions {
      display: flex;
      flex-wrap: wrap;
      gap: 10px;
      margin-top: 14px;
    }
    .step-card {
      background: var(--md-sys-color-surface);
      border: 1px solid var(--md-sys-color-outline-variant, #e0e0e0);
      border-radius: 12px;
      padding: 16px 18px;
      margin-bottom: 16px;
    }
    .step-title {
      font-size: 1.02rem;
      font-weight: 600;
      margin: 0 0 6px;
      color: var(--md-sys-color-primary);
    }
    .step-desc {
      margin: 0;
      font-size: 0.94rem;
      line-height: 1.55;
      color: var(--md-sys-color-on-surface);
    }
    .step-img {
      display: block;
      width: 100%;
      height: auto;
      margin-top: 12px;
      border-radius: 10px;
      border: 1px solid var(--md-sys-color-outline-variant, #d0d0d0);
    }
  `

  constructor() {
    super()
    this._activeId = null
  }

  connectedCallback() {
    super.connectedCallback()
    if (this.tutorialId) {
      this._activeId = this.tutorialId
    }
  }

  updated(changed) {
    if (changed.has('tutorialId')) {
      this._activeId = this.tutorialId || null
    }
  }

  _select(id) {
    this._activeId = id
    navigateToTutorials(id)
  }

  _goBack() {
    this._activeId = null
    navigateToTutorials()
  }

  render() {
    const active = this._activeId ? TUTORIALS.find((t) => t.id === this._activeId) : null
    return active ? this._renderDetail(active) : this._renderList()
  }

  _renderList() {
    return html`
      <div class="header-row">
        <h1>
          <md-icon>help_outline</md-icon>
          Tutoriais do Aplicativo
        </h1>
      </div>
      <p class="subtitle">
        Aprenda passo a passo como aproveitar cada recurso do BibleReaderApp: referências cruzadas,
        estudos teológicos, marcações com tags, comentários, léxico Strong e pregações.
      </p>

      ${TUTORIALS.map(
        (t) => html`
          <div
            class="tutorial-card"
            role="button"
            tabindex="0"
            @click=${() => this._select(t.id)}
            @keydown=${(e) => (e.key === 'Enter' ? this._select(t.id) : null)}
          >
            <div class="card-icon">
              <md-icon>${t.icon}</md-icon>
            </div>
            <div class="card-body">
              <div class="card-title">${t.title}</div>
              <p class="card-summary">${t.summary}</p>
              <div class="meta-row">
                <span class="badge">
                  <md-icon style="--md-icon-size:14px">menu_book</md-icon>
                  ${t.steps.length} passos
                </span>
                ${t.youtubeUrl
                  ? html`
                      <span class="badge video">
                        <md-icon style="--md-icon-size:14px">play_circle</md-icon>
                        Vídeo no YouTube (${t.duration})
                      </span>
                    `
                  : html`<span class="badge">Guia ilustrado</span>`}
              </div>
            </div>
            <md-icon style="color:var(--md-sys-color-on-surface-variant)">chevron_right</md-icon>
          </div>
        `
      )}
    `
  }

  _renderDetail(tutorial) {
    return html`
      <button class="back-btn" @click=${this._goBack}>
        <md-icon style="--md-icon-size:18px">arrow_back</md-icon>
        Voltar para todos os tutoriais
      </button>

      <div class="detail-header">
        <h2 class="detail-title">
          <md-icon style="color:var(--md-sys-color-primary)">${tutorial.icon}</md-icon>
          ${tutorial.title}
        </h2>
        <p class="subtitle" style="margin-bottom:0;">${tutorial.summary}</p>
        <div class="detail-actions">
          <md-filled-button href=${tutorial.routeHref}>
            <md-icon slot="icon">open_in_new</md-icon>
            ${tutorial.routeLabel}
          </md-filled-button>
          ${tutorial.youtubeUrl
            ? html`
                <md-outlined-button
                  href=${tutorial.youtubeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <md-icon slot="icon">play_circle</md-icon>
                  Assistir vídeo no YouTube
                </md-outlined-button>
              `
            : ''}
        </div>
      </div>

      ${tutorial.steps.map(
        (step) => html`
          <article class="step-card">
            <h3 class="step-title">${step.title}</h3>
            <p class="step-desc">${step.description}</p>
            ${step.image
              ? html`<img
                  class="step-img"
                  src=${`${BASE_URL}${step.image}`}
                  alt=${step.imageAlt || step.title}
                  loading="lazy"
                />`
              : ''}
          </article>
        `
      )}
    `
  }
}

customElements.define('tutorials-view', TutorialsView)
