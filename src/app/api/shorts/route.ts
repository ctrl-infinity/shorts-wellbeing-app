import { NextResponse } from 'next/server'
import type { ShortVideo } from '@/types'

const YT_API_BASE = 'https://www.googleapis.com/youtube/v3'

function parseDurationSeconds(iso: string): number {
  const match = iso.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/)
  if (!match) return 60

  return (
    (parseInt(match[1] ?? '0', 10) * 3600) +
    (parseInt(match[2] ?? '0', 10) * 60) +
    parseInt(match[3] ?? '0', 10)
  )
}

interface SearchResponseItem {
  id?: { videoId?: string }
  snippet?: { title?: string; channelTitle?: string }
}

interface VideosResponseItem {
  id?: string
  contentDetails?: { duration?: string }
}

export async function GET(request: Request): Promise<NextResponse> {
  const apiKey = process.env.YOUTUBE_API_KEY
  if (!apiKey) {
    return NextResponse.json({ error: 'YOUTUBE_API_KEY not configured' }, { status: 500 })
  }

  const { searchParams } = new URL(request.url)
  const query = searchParams.get('q') ?? '#shorts'
  const pageToken = searchParams.get('pageToken') ?? ''

  const searchUrl = new URL(`${YT_API_BASE}/search`)
  searchUrl.searchParams.set('part', 'snippet')
  searchUrl.searchParams.set('q', query)
  searchUrl.searchParams.set('type', 'video')
  searchUrl.searchParams.set('videoDuration', 'short')
  searchUrl.searchParams.set('maxResults', '20')
  searchUrl.searchParams.set('safeSearch', 'moderate')
  searchUrl.searchParams.set('key', apiKey)
  if (pageToken) searchUrl.searchParams.set('pageToken', pageToken)

  const searchRes = await fetch(searchUrl.toString(), { cache: 'no-store' })
  if (!searchRes.ok) {
    return NextResponse.json(
      { error: `Search failed: ${await searchRes.text()}` },
      { status: searchRes.status },
    )
  }

  const searchData = (await searchRes.json()) as { items?: SearchResponseItem[]; nextPageToken?: string }
  const items = searchData.items ?? []

  if (items.length === 0) {
    return NextResponse.json({ videos: [], nextPageToken: null })
  }

  const videoIds = items
    .map((item) => item.id?.videoId)
    .filter((id): id is string => Boolean(id))
    .join(',')

  if (!videoIds) {
    return NextResponse.json({ videos: [], nextPageToken: searchData.nextPageToken ?? null })
  }

  const videosUrl = new URL(`${YT_API_BASE}/videos`)
  videosUrl.searchParams.set('part', 'contentDetails')
  videosUrl.searchParams.set('id', videoIds)
  videosUrl.searchParams.set('key', apiKey)

  const videosRes = await fetch(videosUrl.toString(), { cache: 'no-store' })
  if (!videosRes.ok) {
    return NextResponse.json(
      { error: `Videos fetch failed: ${await videosRes.text()}` },
      { status: videosRes.status },
    )
  }

  const videosData = (await videosRes.json()) as { items?: VideosResponseItem[] }

  const durationMap: Record<string, string> = {}
  for (const item of videosData.items ?? []) {
    if (item.id) {
      durationMap[item.id] = item.contentDetails?.duration ?? 'PT60S'
    }
  }

  const videos: ShortVideo[] = items
    .map((item) => {
      const videoId = item.id?.videoId
      const title = item.snippet?.title
      const channelTitle = item.snippet?.channelTitle

      if (!videoId || !title || !channelTitle) {
        return null
      }

      return {
        videoId,
        title,
        channelTitle,
        durationSeconds: Math.max(parseDurationSeconds(durationMap[videoId] ?? 'PT60S'), 1),
      }
    })
    .filter((video): video is ShortVideo => video !== null)
    .filter((video) => video.durationSeconds <= 180)

  return NextResponse.json({
    videos,
    nextPageToken: searchData.nextPageToken ?? null,
  })
}
