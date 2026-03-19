import * as THREE from 'three'
import { appUiConfig } from './appConfig.js'

// 默认视角：当场景缺失 enter/leave 配置时兜底
export const DEFAULT_CAMERA = {
  position: { x: 0, y: 0, z: 2 },
  target: { x: 0, y: 0, z: 0 },
}

// 热点样式默认值（可被单个热点覆盖）
export const HOTSPOT_STYLE_BY_TYPE = {
  info: {
    size: 80,
    color: '#49e56f',
    pulseColor: 'rgba(73, 229, 111, 0.95)',
  },
  sensor: {
    size: 68,
    color: '#34a4ff',
    pulseColor: 'rgba(52, 164, 255, 0.95)',
  },
  control: {
    size: 74,
    color: '#ff9f3f',
    pulseColor: 'rgba(255, 159, 63, 0.95)',
  },
}

export const sceneAppConfig = {
  defaultSceneId: 'office',
  header: appUiConfig.header,
}

// 本地场景配置源（若启用 API，可由服务端覆盖）
const rawSceneConfig = {
  office: {
    id: 'office',
    name: '312 办公室',
    order: 1,
    panoramaImages: [
      '/img/312.right.jpg',
      '/img/312.left.jpg',
      '/img/312.top.jpg',
      '/img/312.bottom.jpg',
      '/img/312.front.jpg',
      '/img/312.back.jpg',
    ],
    position: { x: 0, y: 0, z: 0 },
    rotation: { x: 0, y: Math.PI, z: 0 },
    camera: {
      enter: {
        position: { x: -1.9, y: 0.01, z: 0.62 },
        target: { x: 0, y: 0, z: 0 },
      },
      leave: {
        position: { x: 1.93, y: 0.04, z: 0.5 },
        target: { x: 0, y: 0, z: 0 },
      },
    },
    hotspots: [
      {
        id: 'door',
        type: 'info',
        title: '门',
        description: '前往走廊',
        icon: '🚪',
        targetRoomId: 'corridor',
        direction: new THREE.Vector3(-0.901, -0.1196, -0.4171),
      },
      {
        id: 'sensor',
        type: 'sensor',
        title: '温湿度传感器',
        description: '实时监测办公室环境数据',
        icon: '🌡️',
        direction: new THREE.Vector3(-0.8458, -0.397, 0.3564),
        payload: {
          deviceId: 'sensor-office-01',
          deviceType: 'sensor',
          temperature: 24.5,
          humidity: 55,
          status: '正常',
          sampling: '实时',
        },
      },
      {
        id: 'ac-panel',
        type: 'control',
        title: '空调控制面板',
        description: '预留空调控制入口',
        icon: '🎛️',
        direction: new THREE.Vector3(-0.9943, -0.0982, 0.0404),
        payload: {
          deviceId: 'ac-office-01',
          deviceType: 'airConditioner',
          online: true,
          state: {
            power: 'off',
            mode: 'cool',
            temperature: 26,
            windSpeed: 'auto',
          },
        },
        actions: [
          { id: 'toggle-power', label: '开关机', command: 'togglePower' },
          { id: 'set-temperature', label: '调温', command: 'setTemperature' },
        ],
      },
    ],
  },
  corridor: {
    id: 'corridor',
    name: '走廊',
    order: 2,
    panoramaImages: [
      '/img/312-1.right.jpg',
      '/img/312-1.left.jpg',
      '/img/312-1.top.jpg',
      '/img/312-1.bottom.jpg',
      '/img/312-1.front.jpg',
      '/img/312-1.back.jpg',
    ],
    position: { x: -100, y: 0, z: 0 },
    rotation: { x: 0, y: Math.PI / 2, z: 0 },
    camera: {
      enter: {
        position: { x: -98.02, y: -0.22, z: 0.25 },
        target: { x: -100, y: 0, z: 0 },
      },
      leave: {
        position: { x: -101.88, y: 0.34, z: 0.61 },
        target: { x: -100, y: 0, z: 0 },
      },
    },
    hotspots: [
      {
        id: 'back-to-office',
        type: 'info',
        title: '312 办公室',
        description: '返回办公室',
        icon: '🚪',
        targetRoomId: 'office',
        direction: new THREE.Vector3(0.8431, -0.2199, -0.4908),
      },
    ],
  },
}

export function cloneVector3(value) {
  return value instanceof THREE.Vector3 ? value.clone() : null
}

// 统一热点字段与默认值，兼容多来源数据结构
export function normalizeHotspot(sceneId, hotspot) {
  const type = hotspot.type || 'info'
  const style = {
    ...HOTSPOT_STYLE_BY_TYPE[type],
    ...(hotspot.style || {}),
  }

  return {
    id: hotspot.id,
    type,
    roomId: hotspot.roomId || sceneId,
    title: hotspot.title || hotspot.id,
    description: hotspot.description || '',
    icon: hotspot.icon || (type === 'control' ? '🎛️' : '•'),
    targetRoomId: hotspot.targetRoomId || null,
    direction: cloneVector3(hotspot.direction),
    position: cloneVector3(hotspot.position),
    payload: hotspot.payload ? { ...hotspot.payload } : (hotspot.data ? { ...hotspot.data } : null),
    actions: Array.isArray(hotspot.actions) ? hotspot.actions.map((action) => ({ ...action })) : [],
    tooltip: hotspot.tooltip ? { ...hotspot.tooltip } : null,
    meta: hotspot.meta ? { ...hotspot.meta } : {},
    style,
  }
}

// 将场景中的热点全部标准化
export function normalizeScene(scene) {
  return {
    ...scene,
    hotspots: (scene.hotspots || []).map((hotspot) => normalizeHotspot(scene.id, hotspot)),
  }
}

// 将场景配置转为 { [id]: scene } 结构，便于查找
export function buildSceneRegistry(sourceScenes = rawSceneConfig) {
  return Object.fromEntries(
    Object.entries(sourceScenes).map(([sceneId, scene]) => [sceneId, normalizeScene(scene)]),
  )
}

export const sceneConfig = buildSceneRegistry(rawSceneConfig)

export function getDefaultSceneId() {
  return sceneAppConfig.defaultSceneId || Object.keys(sceneConfig)[0] || null
}

export function getSceneIds() {
  return Object.keys(sceneConfig)
}

export function getSceneList(sceneRegistry = sceneConfig) {
  return Object.values(sceneRegistry)
    .sort((a, b) => (a.order || 0) - (b.order || 0))
    .map((scene) => ({
      id: scene.id,
      name: scene.name,
    }))
}

export function getSceneDetail(sceneId, sceneRegistry = sceneConfig) {
  return sceneRegistry[sceneId] || null
}

export function getAppHeader(sceneId = null, sceneRegistry = sceneConfig) {
  const scene = sceneId ? getSceneDetail(sceneId, sceneRegistry) : null

  return {
    title: scene?.header?.title || sceneAppConfig.header.title,
    subtitle: scene?.header?.subtitle || sceneAppConfig.header.subtitle,
  }
}

export function getSceneCameraPosition(sceneId, type = 'enter', sceneRegistry = sceneConfig) {
  const scene = getSceneDetail(sceneId, sceneRegistry)
  const cameraConfig = scene?.camera?.[type]

  if (!cameraConfig) {
    console.warn(`未找到场景 ${sceneId} 的 ${type} 视角配置，已回退到默认相机位置`)
    return DEFAULT_CAMERA
  }

  return cameraConfig
}

export function getSceneHotspots(sceneId, sceneRegistry = sceneConfig) {
  const scene = getSceneDetail(sceneId, sceneRegistry)
  return Array.isArray(scene?.hotspots)
    ? scene.hotspots.map((hotspot) => ({
        ...hotspot,
        direction: cloneVector3(hotspot.direction),
        position: cloneVector3(hotspot.position),
        payload: hotspot.payload ? { ...hotspot.payload } : null,
        actions: hotspot.actions?.map((action) => ({ ...action })) || [],
        tooltip: hotspot.tooltip ? { ...hotspot.tooltip } : null,
        meta: hotspot.meta ? { ...hotspot.meta } : {},
        style: { ...(hotspot.style || {}) },
      }))
    : []
}

export function getAllPanoramaImages(sceneRegistry = sceneConfig) {
  return Object.values(sceneRegistry).flatMap((scene) => scene.panoramaImages || [])
}

// 基础配置校验，辅助在开发期发现缺失配置
export function validateSceneConfig(sceneRegistry = sceneConfig) {
  const errors = []

  Object.values(sceneRegistry).forEach((scene) => {
    if (!scene.id || !scene.name) {
      errors.push(`场景缺少 id 或 name: ${JSON.stringify(scene)}`)
    }

    if (!Array.isArray(scene.panoramaImages) || scene.panoramaImages.length !== 6) {
      errors.push(`场景 ${scene.id} 的 panoramaImages 必须是 6 张立方体贴图`)
    }

    ;(scene.hotspots || []).forEach((hotspot) => {
      if (!hotspot.id || !hotspot.type) {
        errors.push(`场景 ${scene.id} 中存在缺少 id/type 的热点`)
      }

      if (!(hotspot.direction instanceof THREE.Vector3) && !(hotspot.position instanceof THREE.Vector3)) {
        errors.push(`场景 ${scene.id} 的热点 ${hotspot.id} 缺少 direction 或 position`)
      }
    })
  })

  return {
    valid: errors.length === 0,
    errors,
  }
}

export default sceneConfig
