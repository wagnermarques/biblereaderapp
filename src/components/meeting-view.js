import { LitElement, html, css } from 'lit'
import { live } from 'lit/directives/live.js'
import '@fzl/webcomponents-lit/webrtc-call'
import { inspectWebRtcEnvironment } from '@fzl/webcomponents-lit/webrtc-call'
import { supabase } from '../services/supabase-client.js'
import { createSupabaseSignalingAdapter } from '../services/meeting-signaling.js'
import { navigateToMeeting } from '../router.js'

const MAX_LOG_ENTRIES = 120

const TTL_OPTIONS = [
  { value: '15', label: '15 minutos' },
  { value: '60', label: '1 hora' },
  { value: '240', label: '4 horas' },
  { value: '1440', label: '24 horas' },
  { value: '0', label: 'Sem expiração' },
]

function browserConnectionProfile(browserName) {
  switch (browserName) {
    case 'Firefox':
      return {
        windowLabel: '~10–15 s para estabelecer conexão',
        note: 'O Firefox costuma encerrar tentativas sem resposta mais rápido (~10–15 s). Se o outro participante demorar, toque em Entrar na Sala novamente.',
      }
    case 'Brave':
      return {
        windowLabel: '~15–30 s para estabelecer conexão',
        note: 'No Brave, o Escudo (Shields) pode bloquear ou atrasar a conexão. Se não conectar, permita câmera/microfone e reduza a proteção para este site.',
      }
    case 'Safari':
      return {
        windowLabel: '~15–30 s para estabelecer conexão',
        note: 'No Safari (iOS/macOS), é necessário autorizar câmera e microfone após tocar em Entrar na Sala e manter o app em primeiro plano.',
      }
    case 'Edge':
    case 'Chromium/Chrome':
      return {
        windowLabel: '~15–30 s para estabelecer conexão',
        note: 'Navegadores Chromium aguardam cerca de 15–30 s para concluir a conexão e mantêm a tolerância a oscilações por até ~30 s.',
      }
    default:
      return {
        windowLabel: '~15–30 s para estabelecer conexão',
        note: 'Mantenha a aba em primeiro plano e autorize o acesso à câmera e ao microfone quando solicitado.',
      }
  }
}

function randomRoomCode() {
  const num = Math.floor(1000 + Math.random() * 9000)
  return `estudo-${num}`
}

function timeStamp() {
  return new Date().toLocaleTimeString('pt-BR', { hour12: false })
}

function formatDateTime(ms) {
  return new Intl.DateTimeFormat('pt-BR', {
    dateStyle: 'short',
    timeStyle: 'short',
  }).format(new Date(ms))
}

export class MeetingView extends LitElement {
  static properties = {
    roomId: { type: String, attribute: 'room-id' },
    expiresAt: { type: String, attribute: 'expires-at' },
    _roomInput: { state: true },
    _displayName: { state: true },
    _ttlMinutes: { state: true },
    _now: { state: true },
    _envReport: { state: true },
    _adapter: { state: true },
    _showDiag: { state: true },
    _diagLogs: { state: true },
    _toastMessage: { state: true },
  }

  static styles = css`
    :host {
      display: block;
      max-width: 900px;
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
      margin-bottom: 10px;
    }
    h1 {
      font-size: 1.5rem;
      margin: 0;
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .subtitle {
      margin: 0 0 18px;
      font-size: 0.94rem;
      color: var(--md-sys-color-on-surface-variant);
      line-height: 1.5;
    }
    .room-panel {
      display: flex;
      flex-wrap: wrap;
      align-items: flex-end;
      gap: 12px;
      padding: 16px;
      margin-bottom: 18px;
      border-radius: 12px;
      border: 1px solid var(--md-sys-color-outline-variant, #e0e0e0);
      background: var(--md-sys-color-surface);
    }
    .room-panel md-outlined-text-field,
    .room-panel md-outlined-select {
      flex: 1 1 170px;
    }
    .room-actions {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      align-items: center;
    }
    .expiry-banner {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 10px 14px;
      margin-bottom: 16px;
      border-radius: 10px;
      background: var(--md-sys-color-secondary-container);
      color: var(--md-sys-color-on-secondary-container);
      font-size: 0.88rem;
    }
    .browser-info {
      display: flex;
      align-items: flex-start;
      gap: 10px;
      padding: 10px 14px;
      margin-bottom: 16px;
      border-radius: 10px;
      border: 1px solid var(--md-sys-color-outline-variant, #e0e0e0);
      background: var(--md-sys-color-surface-container-low, var(--md-sys-color-surface-variant));
      font-size: 0.86rem;
      line-height: 1.45;
      color: var(--md-sys-color-on-surface-variant);
    }
    .browser-info strong {
      color: var(--md-sys-color-on-surface);
    }
    .browser-info.warn {
      border-color: var(--md-sys-color-error, #ba1a1a);
      background: var(--md-sys-color-error-container, #ffdad6);
      color: var(--md-sys-color-on-error-container, #410002);
    }
    .expired-card {
      padding: 32px 20px;
      text-align: center;
      border-radius: 12px;
      border: 1px solid var(--md-sys-color-error, #ba1a1a);
      background: var(--md-sys-color-error-container, #ffdad6);
      color: var(--md-sys-color-on-error-container, #410002);
    }
    .expired-card md-icon {
      --md-icon-size: 40px;
      margin-bottom: 8px;
    }
    .expired-card h2 {
      margin: 0 0 8px;
      font-size: 1.15rem;
    }
    .expired-card p {
      margin: 0 0 18px;
      font-size: 0.92rem;
      line-height: 1.5;
    }
    .diag-panel {
      margin-top: 18px;
      padding: 14px 16px;
      border-radius: 12px;
      border: 1px solid var(--md-sys-color-outline-variant, #d0d0d0);
      background: var(--md-sys-color-surface-container-low, var(--md-sys-color-surface-variant));
    }
    .diag-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 8px;
      margin-bottom: 10px;
    }
    .diag-title {
      font-weight: 600;
      font-size: 0.95rem;
      display: flex;
      align-items: center;
      gap: 6px;
    }
    .diag-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
      gap: 8px;
      margin-bottom: 12px;
      font-size: 0.82rem;
    }
    .diag-stat {
      padding: 6px 10px;
      border-radius: 8px;
      background: var(--md-sys-color-surface);
      border: 1px solid var(--md-sys-color-outline-variant, #e0e0e0);
    }
    .diag-stat strong {
      display: block;
      font-size: 0.72rem;
      color: var(--md-sys-color-on-surface-variant);
      text-transform: uppercase;
    }
    .diag-log {
      margin: 0;
      padding: 10px 12px;
      border-radius: 8px;
      background: #0f172a;
      color: #e2e8f0;
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 0.78rem;
      line-height: 1.5;
      max-height: 220px;
      overflow-y: auto;
      white-space: pre-wrap;
      word-break: break-word;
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
    }
  `

  constructor() {
    super()
    this._roomInput = randomRoomCode()
    this._displayName = 'Participante'
    this._ttlMinutes = '60'
    this._now = Date.now()
    this._envReport = null
    this._adapter = null
    this._showDiag = false
    this._diagLogs = []
    this._toastMessage = null
    this._toastTimer = null
    this._clockTimer = null
  }

  connectedCallback() {
    super.connectedCallback()
    if (this.roomId) {
      this._roomInput = this.roomId
    }
    this._now = Date.now()
    this._clockTimer = setInterval(() => {
      this._now = Date.now()
    }, 15_000)
    this._resolveDisplayName()
    this._inspectBrowser()
  }

  async _inspectBrowser() {
    try {
      const report = await inspectWebRtcEnvironment()
      this._envReport = report
      const profile = browserConnectionProfile(report.browserName)
      this._appendLog(
        `Navegador: ${report.browserName} (${report.isPwaStandalone ? 'PWA' : 'Aba'}), timeout típico: ${profile.windowLabel}`
      )
    } catch {
      // Ambiente sem navigator completo
    }
  }

  firstUpdated() {
    this._ensureAdapter()

    const exp = this._expirationMs()
    if (exp !== null) {
      const expired = this._now > exp
      this._appendLog(
        expired
          ? `AVISO: link expirado em ${formatDateTime(exp)} (agora: ${formatDateTime(this._now)}).`
          : `Convite com validade até ${formatDateTime(exp)}.`
      )
    }
  }

  _ensureAdapter() {
    if (this._adapter) return
    const callEl = this.renderRoot.querySelector('fzl-webrtc-call')
    if (!callEl) return
    const peerId = callEl.controller?.localPeerId
    if (supabase) {
      this._adapter = createSupabaseSignalingAdapter({
        supabase,
        localPeerId: peerId,
        roomId: this._roomInput,
        onLog: (msg) => this._appendLog(msg),
      })
      this._appendLog(`Sala pronta (${this._roomInput}), peerId=${peerId || 'auto'}`)
    } else {
      this._appendLog('Supabase não configurado; operando em modo manual.')
    }
  }

  updated(changed) {
    if (changed.has('roomId') && this.roomId) {
      this._roomInput = this.roomId
    }
    if (changed.has('expiresAt')) {
      this._now = Date.now()
    }
    this._ensureAdapter()
  }

  disconnectedCallback() {
    super.disconnectedCallback()
    clearInterval(this._clockTimer)
    this._adapter?.disconnect?.()
  }

  _expirationMs() {
    if (!this.expiresAt) return null
    const parsed = Number(this.expiresAt)
    return Number.isFinite(parsed) && parsed > 0 ? parsed : null
  }

  _isExpired() {
    const exp = this._expirationMs()
    return exp !== null && this._now > exp
  }

  _appendLog(message) {
    const entry = `[${timeStamp()}] ${message}`
    this._diagLogs = [...this._diagLogs.slice(-(MAX_LOG_ENTRIES - 1)), entry]
  }

  async _resolveDisplayName() {
    if (!supabase) return
    try {
      const { data } = await supabase.auth.getUser()
      const user = data?.user
      const name =
        user?.user_metadata?.full_name ||
        user?.user_metadata?.name ||
        user?.email?.split('@')[0]
      if (name && this._displayName === 'Participante') {
        this._displayName = name
      }
    } catch {
      // Usuário não autenticado — mantém nome padrão editável
    }
  }

  _showToast(msg) {
    this._toastMessage = msg
    clearTimeout(this._toastTimer)
    this._toastTimer = setTimeout(() => {
      this._toastMessage = null
      this.requestUpdate()
    }, 2800)
  }

  _newRoom() {
    const code = randomRoomCode()
    this._roomInput = code
    navigateToMeeting(code)
    this._appendLog(`Nova sala selecionada: ${code}`)
    this._showToast(`Nova sala criada: ${code}`)
  }

  _copyInviteLink() {
    const room = this._roomInput.trim() || randomRoomCode()
    const base = `${location.origin}${location.pathname}`
    const ttlMin = Number(this._ttlMinutes)
    const exp = ttlMin > 0 ? Date.now() + ttlMin * 60_000 : null
    const url = exp
      ? `${base}#/reuniao/${encodeURIComponent(room)}?exp=${exp}`
      : `${base}#/reuniao/${encodeURIComponent(room)}`

    if (navigator.clipboard) {
      navigator.clipboard.writeText(url).then(() => {
        const msg = exp
          ? `Link copiado (válido até ${formatDateTime(exp)})!`
          : 'Link de convite copiado!'
        this._showToast(msg)
        this._appendLog(msg)
      })
    }
  }

  _copyDiagLog() {
    const text = this._diagLogs.join('\n')
    if (navigator.clipboard && text) {
      navigator.clipboard.writeText(text).then(() => {
        this._showToast('Log de diagnóstico copiado!')
      })
    }
  }

  _renderBrowserInfo() {
    if (!this._envReport) return ''
    const env = this._envReport
    const profile = browserConnectionProfile(env.browserName)
    const blocked =
      !env.isSecureContext ||
      !env.rtcSupported ||
      env.cameraPermission === 'denied' ||
      env.microphonePermission === 'denied'

    return html`
      <div class="browser-info ${blocked ? 'warn' : ''}">
        <md-icon style="font-size:20px;--md-icon-size:20px;margin-top:2px;">
          ${blocked ? 'warning' : 'info'}
        </md-icon>
        <div>
          <div>
            <strong>${env.browserName}</strong> (${env.isPwaStandalone ? 'App instalado / PWA' : 'Navegador'}) ·
            Tempo limite típico de conexão: <strong>${profile.windowLabel}</strong>
          </div>
          <div>${profile.note}</div>
          ${!env.isSecureContext
            ? html`<div><strong>Atenção:</strong> A chamada exige HTTPS (contexto seguro) para funcionar.</div>`
            : ''}
          ${env.cameraPermission === 'denied' || env.microphonePermission === 'denied'
            ? html`<div><strong>Permissão bloqueada:</strong> Libere câmera e microfone nas configurações do navegador.</div>`
            : ''}
        </div>
      </div>
    `
  }

  _renderDiagnostics() {
    if (!this._showDiag) return ''
    const callEl = this.renderRoot.querySelector('fzl-webrtc-call')
    const ctrl = callEl?.controller
    const localTracks = ctrl?.localStream?.getTracks?.().map((t) => `${t.kind}:${t.readyState}`).join(', ') || 'nenhuma'
    const remoteTracks = ctrl?.remoteStream?.getTracks?.().map((t) => `${t.kind}:${t.readyState}`).join(', ') || 'nenhuma'

    return html`
      <section class="diag-panel" aria-label="Diagnóstico da reunião">
        <div class="diag-header">
          <span class="diag-title">
            <md-icon style="font-size:18px;--md-icon-size:18px;">troubleshoot</md-icon>
            Diagnóstico da Reunião (opcional)
          </span>
          <div style="display:flex;gap:6px;">
            <md-text-button @click=${this._copyDiagLog} ?disabled=${!this._diagLogs.length}>
              Copiar log
            </md-text-button>
            <md-text-button @click=${() => (this._diagLogs = [])}>
              Limpar
            </md-text-button>
          </div>
        </div>

        <div class="diag-grid">
          <div class="diag-stat">
            <strong>Modo</strong>
            ${supabase ? 'Tempo real (Supabase)' : 'Manual (sem servidor)'}
          </div>
          <div class="diag-stat">
            <strong>Navegador / Limite</strong>
            ${this._envReport
              ? `${this._envReport.browserName} (${browserConnectionProfile(this._envReport.browserName).windowLabel})`
              : 'detectando...'}
          </div>
          <div class="diag-stat">
            <strong>ID Local / Remoto</strong>
            ${ctrl?.localPeerId || '-'} / ${ctrl?.remotePeerId || 'aguardando'}
          </div>
          <div class="diag-stat">
            <strong>Conexão / ICE</strong>
            ${ctrl?.connectionState || 'idle'} / ${ctrl?.iceConnectionState || 'new'}
          </div>
          <div class="diag-stat">
            <strong>Mídia Local / Remota</strong>
            ${localTracks} | ${remoteTracks}
          </div>
        </div>

        <pre class="diag-log">${this._diagLogs.length ? this._diagLogs.join('\n') : 'Nenhum evento registrado ainda. Clique em "Entrar na Sala" para iniciar.'}</pre>
      </section>
    `
  }

  render() {
    const useRealtime = Boolean(supabase && this._adapter)
    const cleanRoom = this._roomInput.trim() || 'estudo-biblico'
    const exp = this._expirationMs()
    const expired = this._isExpired()

    return html`
      <div class="header-row">
        <h1>
          <md-icon>video_call</md-icon>
          Reunião online
        </h1>
        <md-text-button @click=${() => (this._showDiag = !this._showDiag)}>
          <md-icon slot="icon">troubleshoot</md-icon>
          ${this._showDiag ? 'Ocultar diagnóstico' : 'Diagnóstico'}
        </md-text-button>
      </div>
      <p class="subtitle">
        Converse por vídeo, áudio e chat com outra pessoa para estudar a Bíblia juntos.
        Compartilhe o link da sala e ambos devem clicar em <strong>Entrar na Sala</strong> abaixo.
      </p>

      ${expired
        ? html`
            <div class="expired-card" role="alert">
              <md-icon>link_off</md-icon>
              <h2>Link de reunião expirado</h2>
              <p>
                Este convite expirou em <strong>${formatDateTime(exp)}</strong> (horário do
                dispositivo). Crie uma nova sala ou peça um link atualizado.
              </p>
              <md-filled-button @click=${this._newRoom}>
                <md-icon slot="icon">add</md-icon>
                Criar nova sala
              </md-filled-button>
            </div>
          `
        : html`
            ${exp !== null
              ? html`
                  <div class="expiry-banner">
                    <md-icon style="font-size:18px;--md-icon-size:18px;">schedule</md-icon>
                    <span>Convite válido até <strong>${formatDateTime(exp)}</strong>.</span>
                  </div>
                `
              : ''}

            <div class="room-panel">
              <md-outlined-text-field
                label="Código da sala"
                .value=${live(this._roomInput)}
                @input=${(e) => (this._roomInput = e.target.value)}
              ></md-outlined-text-field>

              <md-outlined-text-field
                label="Seu nome"
                .value=${live(this._displayName)}
                @input=${(e) => (this._displayName = e.target.value)}
              ></md-outlined-text-field>

              <md-outlined-select
                label="Validade do link"
                .value=${live(this._ttlMinutes)}
                @change=${(e) => (this._ttlMinutes = e.target.value)}
              >
                ${TTL_OPTIONS.map(
                  (opt) => html`<md-select-option value=${opt.value}><div slot="headline">${opt.label}</div></md-select-option>`
                )}
              </md-outlined-select>

              <div class="room-actions">
                <md-outlined-button @click=${this._newRoom}>
                  <md-icon slot="icon">refresh</md-icon>
                  Nova sala
                </md-outlined-button>
                <md-filled-button @click=${this._copyInviteLink}>
                  <md-icon slot="icon">share</md-icon>
                  Copiar link de convite
                </md-filled-button>
              </div>
            </div>

            ${this._renderBrowserInfo()}

            <fzl-webrtc-call
              hide-signaling-picker
              signaling-mode=${useRealtime ? 'custom' : 'manual'}
              .signalingAdapter=${useRealtime ? this._adapter : null}
              room-id=${cleanRoom}
              display-name=${this._displayName.trim() || 'Participante'}
              enable-chat
              enable-screen-share
              @fzl-webrtc-call-start=${(e) => this._appendLog(`Chamada iniciada na sala "${e.detail?.roomId}" (modo: ${e.detail?.mode})`)}
              @fzl-webrtc-call-end=${(e) => this._appendLog(`Chamada encerrada (${e.detail?.reason || 'local'})`)}
              @fzl-webrtc-peer-connected=${(e) => this._appendLog(`Participante conectado: ${e.detail?.peerId || 'remoto'}`)}
              @fzl-webrtc-peer-disconnected=${(e) => this._appendLog(`Participante desconectado (${e.detail?.reason || 'desconhecido'})`)}
              @fzl-webrtc-error=${(e) => this._appendLog(`ERRO: ${e.detail?.error?.message || JSON.stringify(e.detail)}`)}
            ></fzl-webrtc-call>
          `}

      ${this._renderDiagnostics()}
      ${this._toastMessage ? html`<div class="toast">${this._toastMessage}</div>` : ''}
    `
  }
}

customElements.define('meeting-view', MeetingView)
