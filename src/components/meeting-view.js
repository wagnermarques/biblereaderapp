import { LitElement, html, css } from 'lit'
import { live } from 'lit/directives/live.js'
import '@fzl/webcomponents-lit/webrtc-call'
import { supabase } from '../services/supabase-client.js'
import { createSupabaseSignalingAdapter } from '../services/meeting-signaling.js'
import { navigateToMeeting } from '../router.js'

function randomRoomCode() {
  const num = Math.floor(1000 + Math.random() * 9000)
  return `estudo-${num}`
}

export class MeetingView extends LitElement {
  static properties = {
    roomId: { type: String, attribute: 'room-id' },
    _roomInput: { state: true },
    _displayName: { state: true },
    _adapter: { state: true },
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
    .room-panel md-outlined-text-field {
      flex: 1 1 190px;
    }
    .room-actions {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      align-items: center;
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
    this._adapter = supabase
      ? createSupabaseSignalingAdapter({ supabase, roomId: this._roomInput })
      : null
    this._toastMessage = null
    this._toastTimer = null
  }

  connectedCallback() {
    super.connectedCallback()
    if (this.roomId) {
      this._roomInput = this.roomId
    }
    this._resolveDisplayName()
  }

  updated(changed) {
    if (changed.has('roomId') && this.roomId) {
      this._roomInput = this.roomId
    }
  }

  disconnectedCallback() {
    super.disconnectedCallback()
    this._adapter?.disconnect?.()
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
    this._showToast(`Nova sala criada: ${code}`)
  }

  _copyInviteLink() {
    const room = this._roomInput.trim() || randomRoomCode()
    const base = `${location.origin}${location.pathname}`
    const url = `${base}#/reuniao/${encodeURIComponent(room)}`
    if (navigator.clipboard) {
      navigator.clipboard.writeText(url).then(() => {
        this._showToast('Link de convite copiado!')
      })
    }
  }

  render() {
    const useRealtime = Boolean(supabase && this._adapter)
    const cleanRoom = this._roomInput.trim() || 'estudo-biblico'

    return html`
      <div class="header-row">
        <h1>
          <md-icon>video_call</md-icon>
          Reunião online
        </h1>
      </div>
      <p class="subtitle">
        Converse por vídeo, áudio e chat com outra pessoa para estudar a Bíblia juntos ou alinhar
        pregações. Compartilhe o link da sala para que o outro participante entre com você.
      </p>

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

      <fzl-webrtc-call
        hide-signaling-picker
        signaling-mode=${useRealtime ? 'custom' : 'manual'}
        .signalingAdapter=${useRealtime ? this._adapter : null}
        room-id=${cleanRoom}
        display-name=${this._displayName.trim() || 'Participante'}
        enable-chat
        enable-screen-share
      ></fzl-webrtc-call>

      ${this._toastMessage ? html`<div class="toast">${this._toastMessage}</div>` : ''}
    `
  }
}

customElements.define('meeting-view', MeetingView)
