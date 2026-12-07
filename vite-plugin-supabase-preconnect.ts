import type { Plugin } from 'vite'

/** Warm the connection to Supabase (media and content) before React starts. */
export function supabasePreconnectPlugin(env: Record<string, string>): Plugin {
  const supabaseUrl = (env.VITE_SUPABASE_URL ?? '').trim().replace(/\/$/, '')
  const origin = JSON.stringify(supabaseUrl)
  const preconnect = supabaseUrl
    ? `<link rel="preconnect" href=${origin} crossorigin /><link rel="dns-prefetch" href=${origin} />`
    : ''

  return {
    name: 'supabase-preconnect',
    transformIndexHtml(html) {
      return html.replace('<!--public-boot-->', preconnect)
    },
  }
}
