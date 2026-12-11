/**
 * Adaptador de sinalização em tempo real usando Supabase Realtime Broadcast
 * para viabilizar chamadas ponto a ponto entre dois usuários em dispositivos diferentes.
 */

export function createSupabaseSignalingAdapter({ supabase, localPeerId, roomId = 'sala' }) {
  const handlers = new Set()
  let channel = null
  let connected = false
  let currentRoomId = roomId
  let ownPeerId = localPeerId

  const dispatch = (msg) => {
    if (!msg || typeof msg !== 'object' || !msg.type) return
    if (msg.senderId === ownPeerId) return
    if (msg.targetId && msg.targetId !== ownPeerId) return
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
    async connect(nextRoomId) {
      if (!supabase) {
        throw new Error('Serviço de sala online indisponível no momento.')
      }
      if (nextRoomId) currentRoomId = nextRoomId
      await this.disconnect()

      await new Promise((resolve, reject) => {
        const ch = supabase.channel(`biblereader-meeting:${currentRoomId}`, {
          config: { broadcast: { self: false } },
        })
        ch.on('broadcast', { event: 'signal' }, ({ payload }) => {
          dispatch(payload)
        })
        ch.subscribe((status) => {
          if (status === 'SUBSCRIBED') {
            channel = ch
            connected = true
            this.send({
              type: 'peer-ready',
              roomId: currentRoomId,
              senderId: ownPeerId,
              timestamp: Date.now(),
            })
            resolve()
          } else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
            reject(new Error('Não foi possível conectar à sala online.'))
          }
        })
      })
    },
    async disconnect() {
      if (channel && supabase) {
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
      if (!channel || !connected) return
      if (message?.senderId && !ownPeerId) ownPeerId = message.senderId
      channel.send({
        type: 'broadcast',
        event: 'signal',
        payload: {
          ...message,
          roomId: message.roomId ?? currentRoomId,
          senderId: message.senderId ?? ownPeerId,
          timestamp: message.timestamp ?? Date.now(),
        },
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
