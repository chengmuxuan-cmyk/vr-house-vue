/**
 * 热点管理 composable。
 * 负责热点数据初始化、投影和遮挡检测。
 */
import { computed, ref } from 'vue'
import * as THREE from 'three'

// 遮挡检测节流：避免每帧都做射线检测影响性能
const OCCLUSION_INTERVAL = 100
// 仅指定方向的热点，会在相机前方该距离处创建锚点
const DIRECTION_RENDER_DISTANCE = 10

// 克隆热点数据，避免运行时直接改写原始配置
function cloneHotspot(point, roomId) {
  return {
    ...point,
    roomId: roomId || point.roomId || 'unknown',
    position: point.position?.clone?.() || null,
    direction: point.direction?.clone?.() || null,
    payload: point.payload ? { ...point.payload } : null,
    style: point.style ? { ...point.style } : undefined,
    worldPosition: point.position?.clone?.() || null,
    screenX: 0,
    screenY: 0,
    isVisible: false,
    _occluded: false,
  }
}

export function useHotspots(options = {}) {
  const {
    getCamera,
    getScene,
    getRaycaster,
    getSizes,
    getCurrentRoom,
    initialHotspots = [],
  } = options

  const hotspots = ref([])
  let lastOcclusionCheck = 0

  function initHotspotsFromData(hotspotData, roomId) {
    const currentRoomId = roomId || getCurrentRoom?.()
    hotspots.value = hotspotData.map((point) => cloneHotspot(point, currentRoomId))
  }

  function updateHotspotData(newHotspotData, roomId) {
    const currentRoomId = roomId || getCurrentRoom?.()
    hotspots.value = newHotspotData.map((point) => cloneHotspot(point, currentRoomId))
  }

  if (initialHotspots.length > 0) {
    initHotspotsFromData(initialHotspots)
  }

  // 仅渲染当前房间的热点
  const visibleHotspots = computed(() => hotspots.value.filter((hotspot) => hotspot.roomId === getCurrentRoom?.()))

  function initHotspots(roomsData) {
    const allHotspots = []

    roomsData.forEach((room) => {
      ;(room.hotspots || []).forEach((point) => {
        const hotspot = cloneHotspot(point, room.id)
        hotspot.worldPosition = point.position?.clone?.()
          ? new THREE.Vector3(
              room.position.x + point.position.x,
              room.position.y + point.position.y,
              room.position.z + point.position.z,
            )
          : null
        allHotspots.push(hotspot)
      })
    })

    hotspots.value = allHotspots
  }

  function updateHotspots() {
    const camera = getCamera()
    const scene = getScene()
    const raycaster = getRaycaster()
    const sizes = getSizes()

    if (!camera || !scene || !raycaster || !sizes) {
      return
    }

    const currentRoomId = getCurrentRoom?.()
    const roomHotspots = hotspots.value.filter((hotspot) => hotspot.roomId === currentRoomId)

    camera.updateMatrixWorld()

    const now = performance.now()
    const shouldCheckOcclusion = now - lastOcclusionCheck >= OCCLUSION_INTERVAL
    if (shouldCheckOcclusion) {
      lastOcclusionCheck = now
    }

    roomHotspots.forEach((point) => {
      // 方向型热点：不固定在场景坐标，固定在相机前方
      const hasDirectionAnchor = point.direction instanceof THREE.Vector3
      const anchorDirection = hasDirectionAnchor ? point.direction.clone().normalize() : null
      const anchor = hasDirectionAnchor
        ? camera.position.clone().add(anchorDirection.multiplyScalar(DIRECTION_RENDER_DISTANCE))
        : (point.worldPosition || point.position)

      if (!anchor) {
        point.isVisible = false
        return
      }

      // NDC -> 屏幕坐标映射
      const ndc = anchor.clone().project(camera)
      const isOutsideFrustum = ndc.z < -1 || ndc.z > 1 || Math.abs(ndc.x) > 1 || Math.abs(ndc.y) > 1

      let isOccluded = point._occluded || false
      // 仅对“位置型热点”做遮挡检测，方向型热点不检测
      if (!hasDirectionAnchor && !isOutsideFrustum && shouldCheckOcclusion) {
        const direction = anchor.clone().sub(camera.position).normalize()
        const pointDistance = anchor.distanceTo(camera.position)
        raycaster.set(camera.position, direction)
        raycaster.far = pointDistance

        const intersects = raycaster
          .intersectObjects(scene.children, true)
          .filter((hit) => !hit.object?.userData?.__debugHotspotMarker)

        isOccluded = intersects.length > 0 && intersects[0].distance < pointDistance - 0.05
        point._occluded = isOccluded
      }

      point.isVisible = !isOutsideFrustum && !isOccluded
      point.screenX = ndc.x * sizes.width * 0.5
      point.screenY = -ndc.y * sizes.height * 0.5
      point._debugNdcZ = ndc.z
      point._debugAnchorMode = hasDirectionAnchor ? 'direction' : 'position'
    })
  }

  function addHotspot(hotspot) {
    hotspots.value.push(cloneHotspot(hotspot, hotspot.roomId || getCurrentRoom?.()))
  }

  function removeHotspot(hotspotId) {
    const index = hotspots.value.findIndex((hotspot) => hotspot.id === hotspotId)
    if (index !== -1) {
      hotspots.value.splice(index, 1)
    }
  }

  function clearHotspots() {
    hotspots.value = []
  }

  return {
    hotspots,
    visibleHotspots,
    initHotspots,
    initHotspotsFromData,
    updateHotspotData,
    updateHotspots,
    addHotspot,
    removeHotspot,
    clearHotspots,
  }
}

export default useHotspots
