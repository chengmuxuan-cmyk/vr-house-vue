/**
 * 统一资源配置。
 * 新增场景时，优先在 sceneConfig 中补齐 panoramaImages，预加载会自动跟随。
 */
import { appUiConfig } from './appConfig.js'
import { getAllPanoramaImages } from './sceneConfig.js'

const IMAGE_BASE = '/img'

export const getRoomPanoramaImages = (roomPrefix, format = 'jpg') => [
  `${IMAGE_BASE}/${roomPrefix}.right.${format}`,
  `${IMAGE_BASE}/${roomPrefix}.left.${format}`,
  `${IMAGE_BASE}/${roomPrefix}.top.${format}`,
  `${IMAGE_BASE}/${roomPrefix}.bottom.${format}`,
  `${IMAGE_BASE}/${roomPrefix}.front.${format}`,
  `${IMAGE_BASE}/${roomPrefix}.back.${format}`,
]

export const uiIcons = {
  sceneArrow: '/icon_arrow-d93e5a7d.png',
  hotspotPulse: '/interactive-5a591ffc.png',
  splashLogo: appUiConfig.brand.logo,
}

export const preloadResources = [
  ...new Set([
    ...getAllPanoramaImages(),
    uiIcons.sceneArrow,
    uiIcons.hotspotPulse,
    uiIcons.splashLogo,
  ]),
]

export const resourceTypes = {
  image: ['jpg', 'jpeg', 'png', 'webp', 'gif', 'svg'],
  json: ['json'],
  audio: ['mp3', 'wav', 'ogg'],
  video: ['mp4', 'webm'],
}

export function getResourceType(url) {
  const match = url.match(/[^.]+$/)
  if (!match) return null

  const extension = match[0].toLowerCase()

  for (const [type, extensions] of Object.entries(resourceTypes)) {
    if (extensions.includes(extension)) {
      return type
    }
  }

  return 'unknown'
}

export default {
  getRoomPanoramaImages,
  uiIcons,
  preloadResources,
  resourceTypes,
  getResourceType,
}
