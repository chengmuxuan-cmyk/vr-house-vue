import {
  getAppHeader,
  getDefaultSceneId,
  getSceneHotspots,
  normalizeHotspot,
  normalizeScene,
  sceneConfig,
  sceneAppConfig,
} from '@/config/sceneConfig'

// 数据源可切换：config(本地) 或 api(远端)
const DATA_SOURCE = import.meta.env.VITE_SCENE_DATA_SOURCE || 'config'
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api/vr'

// 统一的 API 请求封装
async function requestJson(path, init) {
  const response = await fetch(`${API_BASE_URL}${path}`, init)
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`)
  }
  return response.json()
}

// 本地配置组装为运行时结构
function buildLocalRuntimeConfig() {
  return {
    source: 'config',
    defaultSceneId: getDefaultSceneId(),
    header: sceneAppConfig.header,
    scenes: sceneConfig,
  }
}

// 远端配置拉取与标准化
async function fetchApiRuntimeConfig() {
  const payload = await requestJson('/runtime-config')
  const apiScenes = Object.fromEntries(
    (payload.scenes || []).map((scene) => [scene.id, normalizeScene(scene)]),
  )

  return {
    source: 'api',
    defaultSceneId: payload.defaultSceneId || Object.keys(apiScenes)[0],
    header: payload.header || sceneAppConfig.header,
    scenes: apiScenes,
  }
}

// 根据数据源加载运行时配置，失败时回退到本地配置
export async function loadSceneRuntimeConfig() {
  if (DATA_SOURCE !== 'api') {
    return buildLocalRuntimeConfig()
  }

  try {
    return await fetchApiRuntimeConfig()
  } catch (error) {
    console.warn('API 场景配置获取失败，已回退到本地 sceneConfig:', error)
    return buildLocalRuntimeConfig()
  }
}

// 加载指定场景的热点数据
export async function loadSceneHotspots(sceneId, sceneRegistry = sceneConfig) {
  if (DATA_SOURCE !== 'api') {
    return getSceneHotspots(sceneId, sceneRegistry)
  }

  try {
    const payload = await requestJson(`/scenes/${sceneId}/hotspots`)
    return (payload.hotspots || []).map((hotspot) => normalizeHotspot(sceneId, hotspot))
  } catch (error) {
    console.warn(`API 热点获取失败，场景 ${sceneId} 已回退到本地配置:`, error)
    return getSceneHotspots(sceneId, sceneRegistry)
  }
}

// 加载场景头部文案
export async function loadSceneHeader(sceneId, sceneRegistry = sceneConfig) {
  if (DATA_SOURCE !== 'api') {
    return getAppHeader(sceneId, sceneRegistry)
  }

  try {
    const payload = await requestJson(`/scenes/${sceneId}/header`)
    return {
      title: payload.title,
      subtitle: payload.subtitle,
    }
  } catch (error) {
    console.warn(`API 头部配置获取失败，场景 ${sceneId} 已回退到本地配置:`, error)
    return getAppHeader(sceneId, sceneRegistry)
  }
}

export function getSceneDataSource() {
  return DATA_SOURCE
}

export default {
  loadSceneRuntimeConfig,
  loadSceneHotspots,
  loadSceneHeader,
  getSceneDataSource,
}
