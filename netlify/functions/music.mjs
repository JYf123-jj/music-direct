// 网易云中转后端：搜索 + 拿播放地址（Netlify Functions）
// 前端调用：GET /api/music?keywords=周杰伦
import pkg from 'NeteaseCloudMusicApi'
const { search, song_url_v1 } = pkg

const CORS = { 'Access-Control-Allow-Origin': '*' }
const LIMIT = 20

export default async (req) => {
  const u = new URL(req.url)

  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: CORS })
  }

  const keywords = (u.searchParams.get('keywords') || '').trim()
  if (!keywords) {
    return Response.json({ ok: false, songs: [] }, { headers: CORS })
  }

  try {
    const res = await search({ keywords, limit: LIMIT, type: 1 })
    const raw = (res && res.body && res.body.result && res.body.result.songs) || []
    if (!raw.length) {
      return Response.json({ ok: true, songs: [] }, { headers: CORS })
    }

    const metas = raw.map((s) => ({
      id: String(s.id),
      name: s.name,
      artistName: (s.artists || []).map((a) => a.name).join(' / '),
      artworkUrl100: (s.album && s.album.picUrl) || '',
      duration: s.duration || 0,
    }))

    let urlMap = {}
    try {
      const ur = await song_url_v1({
        id: metas.map((m) => m.id).join(','),
        level: 'standard',
      })
      const data = (ur && ur.body && ur.body.data) || []
      data.forEach((it) => {
        if (it && it.url) urlMap[String(it.id)] = it.url
      })
    } catch (err) {
      urlMap = {}
    }

    const songs = metas
      .filter((m) => urlMap[m.id])
      .map((m) => ({
        trackName: m.name,
        artistName: m.artistName,
        artworkUrl100: m.artworkUrl100,
        previewUrl: urlMap[m.id],
        trackTimeMillis: m.duration,
      }))

    return Response.json({ ok: true, songs }, { headers: CORS })
  } catch (err) {
    return Response.json(
      { ok: false, error: String((err && err.message) || err) },
      { headers: CORS },
    )
  }
}
