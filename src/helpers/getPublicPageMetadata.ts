import type { Metadata } from 'next'
import { PUBLIC_PAGE_COPY, SITE_OPEN_GRAPH } from '@/constants/siteMetadata'

export function getPublicPageMetadata(path: string, fallback?: Pick<Metadata, 'title' | 'description'>): Metadata {
  const { openGraph, ...copy } = PUBLIC_PAGE_COPY[path] ?? {}

  return {
    ...fallback,
    ...copy,
    alternates: { canonical: path },
    openGraph: { ...SITE_OPEN_GRAPH, ...openGraph, url: path },
  }
}
