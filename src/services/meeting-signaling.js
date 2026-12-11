import { createSupabaseSignalingAdapter as createSharedSupabaseAdapter } from '@fzl/webcomponents-lit/webrtc'

/**
 * Adaptador de sinalização em tempo real usando Supabase Realtime Broadcast
 * com prefixo de canal próprio do BibleReaderApp.
 */
export function createSupabaseSignalingAdapter(options) {
  return createSharedSupabaseAdapter({
    channelPrefix: 'biblereader-meeting',
    ...options,
  })
}
