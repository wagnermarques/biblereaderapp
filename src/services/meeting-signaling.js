/**
 * Adaptador de sinalização em tempo real usando Supabase Realtime Broadcast
 * para viabilizar chamadas ponto a ponto entre dois usuários em dispositivos diferentes.
 */

export function createSupabaseSignalingAdapter({
  supabase,
  localPeerId,
  roomId = 'sala',
  onLog = null,
}) {
  const handlers = new Set()
  let channel = null
  let connected = false
  let currentRoomId = roomId
  let ownPeerId = localPeerId || `peer-${Math.random().toString(36).slice(2, 10)}`

  const log = (msg) => {
    onLog?.(msg)
  }

  const dispatch = (msg) => {
    if (!msg || typeof msg !== 'object' || !msg.type) return
    if (msg.senderId && msg.senderId === ownPeerId) return
    if (msg.targetId && msg.targetId !== ownPeerId) return
    log(`← sinal recebido: ${msg.type} (de ${msg.senderId || 'desconhecido'})`)
    for (const handler of [...handlers]) {
      handler(msg)
    }
  }

  return {
    kind: 'custom',
    get connected() {
      return connected
    },
    get roomId() {
      return currentRoomId
    },
    get localPeerId() {
      return ownPeerId
    },
    async connect(nextRoomId) {
      if (!supabase) {
        log('ERRO: Supabase não configurado.')
        throw new Error('Serviço de sala online indisponível no momento.')
      }
      if (nextRoomId) currentRoomId = nextRoomId
      await this.disconnect()

      log(`Conectando ao canal da sala "${currentRoomId}" (peerId=${ownPeerId})...`)

      await new Promise((resolve, reject) => {
        let settled = false
        const ch = supabase.channel(`biblereader-meeting:${currentRoomId}`, {
          config: { broadcast: { self: false } },
        })
        ch.on('broadcast', { event: 'signal' }, ({ payload }) => {
          dispatch(payload)
        })
        ch.subscribe((status, err) => {
          log(`Status do canal Realtime: ${status}${err ? ` (${err.message || err})` : ''}`)
          if (status === 'SUBSCRIBED') {
            channel = ch
            connected = true
            this.send({
              type: 'peer-ready',
              roomId: currentRoomId,
              senderId: ownPeerId,
              timestamp: Date.now(),
            })
            if (!settled) {
              settled = true
              resolve()
            }
          } else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
            if (!settled) {
              settled = true
              reject(new Error(`Não foi possível conectar à sala online (${status}).`))
            }
          }
        })
      })
    },
    async disconnect() {
      if (channel && supabase) {
        log(`Desconectando do canal "${currentRoomId}"...`)
        try {
          await supabase.removeChannel(channel)
        } catch {
          // Ignora erro ao remover canal já encerrado
        }
        channel = null
      }
      connected = false
    },
    send(message) {
      if (!channel || !connected) {
        log(`AVISO: tentativa de enviar "${message?.type}" sem canal conectado.`)
        return
      }
      if (message?.senderId && message.senderId !== ownPeerId) {
        ownPeerId = message.senderId
      }
      const payload = {
        ...message,
        roomId: message.roomId ?? currentRoomId,
        senderId: message.senderId ?? ownPeerId,
        timestamp: message.timestamp ?? Date.now(),
      }
      if (payload.type !== 'candidate') {
        log(`→ sinal enviado: ${payload.type}${payload.targetId ? ` (para ${payload.targetId})` : ''}`)
      }
      channel.send({
        type: 'broadcast',
        event: 'signal',
        payload,
      })
    },
    subscribe(handler) {
      handlers.add(handler)
      return () => {
        handlers.delete(handler)
      }
    },
  }
}
