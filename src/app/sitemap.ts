import type { MetadataRoute } from 'next'
import { careerPathsData } from '@/constants/careerPathsData'
import { SITE_ORIGIN } from '@/constants/siteMetadata'

export default function sitemap(): MetadataRoute.Sitemap {
  const coursePaths = Object.keys(careerPathsData).map(slug => `/kierunki/${slug}`)
  return ['/', '/kierunki', ...coursePaths].map(path => ({ url: `${SITE_ORIGIN}${path}` }))
}
