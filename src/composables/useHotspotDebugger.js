import { computed, onBeforeUnmount, onMounted, reactive, ref, watchEffect } from 'vue'
import * as THREE from 'three'
import debugTools from '@/config/debug'

function formatVector(vector) {
  return `${vector.x.toFixed(2)}, ${vector.y.toFixed(2)}, ${vector.z.toFixed(2)}`
}

function buildCameraSnippet(camera, target) {
  return `{ position: { x: ${camera.x.toFixed(2)}, y: ${camera.y.toFixed(2)}, z: ${camera.z.toFixed(2)} }, target: { x: ${target.x.toFixed(2)}, y: ${target.y.toFixed(2)}, z: ${target.z.toFixed(2)} } }`
}

function vectorToPlain(vector) {
  return vector instanceof THREE.Vector3
    ? { x: Number(vector.x.toFixed(4)), y: Number(vector.y.toFixed(4)), z: Number(vector.z.toFixed(4)) }
    : null
}

function hotspotToPlain(hotspot) {
  return {
    id: hotspot.id,
    type: hotspot.type,
    roomId: hotspot.roomId,
    title: hotspot.title,
    description: hotspot.description,
    icon: hotspot.icon,
    targetRoomId: hotspot.targetRoomId,
    direction: vectorToPlain(hotspot.direction),
    position: vectorToPlain(hotspot.position),
    payload: hotspot.payload || null,
    actions: hotspot.actions || [],
    tooltip: hotspot.tooltip || null,
    meta: hotspot.meta || {},
    style: hotspot.style || {},
  }
}

function buildHotspotSnippet(hotspot) {
  const directionText = hotspot.direction instanceof THREE.Vector3
    ? `${hotspot.direction.x.toFixed(4)}, ${hotspot.direction.y.toFixed(4)}, ${hotspot.direction.z.toFixed(4)}`
    : null

  const payloadLine = hotspot.payload
    ? `  payload: ${JSON.stringify(hotspot.payload, null, 2).replace(/\n/g, '\n  ')},\n`
    : ''
  const actionsLine = hotspot.actions?.length
    ? `  actions: ${JSON.stringify(hotspot.actions, null, 2).replace(/\n/g, '\n  ')},\n`
    : ''
  const styleLine = hotspot.style
    ? `  style: ${JSON.stringify(hotspot.style, null, 2).replace(/\n/g, '\n  ')},\n`
    : ''

  return `{
  id: '${hotspot.id}',
  type: '${hotspot.type}',
  title: '${hotspot.title}',
  description: '${hotspot.description}',
  icon: '${hotspot.icon}',
  targetRoomId: ${hotspot.targetRoomId ? `'${hotspot.targetRoomId}'` : 'null'},
  ${directionText ? `direction: new THREE.Vector3(${directionText}),` : ''}
${payloadLine}${actionsLine}${styleLine}}`
}

function buildSceneSnippet(scene, roomHotspots) {
  const hotspotSnippet = roomHotspots.map((hotspot) => buildHotspotSnippet(hotspot)).join(',\n')

  return `${scene.id}: {
  id: '${scene.id}',
  name: '${scene.name}',
  order: ${scene.order || 0},
  panoramaImages: ${JSON.stringify(scene.panoramaImages, null, 2)},
  position: ${JSON.stringify(scene.position)},
  rotation: ${JSON.stringify(scene.rotation)},
  camera: ${JSON.stringify(scene.camera, null, 2)},
  hotspots: [
${hotspotSnippet.split('\n').map((line) => `    ${line}`).join('\n')}
  ],
}`
}

async function copyText(text) {
  if (!text) return false

  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    const textarea = document.createElement('textarea')
    textarea.value = text
    textarea.style.position = 'fixed'
    textarea.style.opacity = '0'
    document.body.appendChild(textarea)
    textarea.select()
    const success = document.execCommand('copy')
    document.body.removeChild(textarea)
    return success
  }
}

export function useHotspotDebugger(options = {}) {
  const {
    currentRoom,
    rooms,
    hotspotSource,
    hotspots,
    vrViewer,
    getSceneDetail,
    onSwitchRoom,
  } = options

  const debugPanelVisible = ref(debugTools.isPanelVisible('hotspot'))
  const markerDragging = ref(false)

  const debugState = ref({
    total: 0,
    current: 0,
    shown: 0,
    source: 'none',
    items: [],
  })

  const debugCamera = ref({
    positionText: 'n/a',
    targetText: 'n/a',
    enterSnippet: '',
    leaveSnippet: '',
    fullCameraSnippet: '',
    sceneSnippet: '',
    sceneJson: '',
  })

  const debugEditor = reactive({
    active: false,
    hotspotId: '',
    x: 0,
    y: 0,
    markerX: 0,
    markerY: 0,
    directionText: '',
    directionSnippet: '',
    hotspotSnippet: '',
    hotspotJson: '',
  })

  const currentEditingHotspot = computed(() => hotspots.value.find((item) => item.id === debugEditor.hotspotId) || null)

  function updateWindowBindings() {
    if (typeof window === 'undefined') {
      return
    }

    window.hotspotDebug = {
      getState: () => debugState.value,
      getHotspots: () => hotspots.value,
      getSource: () => hotspotSource.value,
      getEditor: () => ({ ...debugEditor }),
      beginEdit,
      stopEdit,
      copyCamera: () => copyCameraSnippet('full'),
      copyHotspot: (hotspotId = debugEditor.hotspotId) => copyHotspotSnippet(hotspotId),
      copyHotspotJson: (hotspotId = debugEditor.hotspotId) => copyHotspotJson(hotspotId),
      copyScene: (roomId = currentRoom.value) => copySceneSnippet(roomId),
      copySceneJson: (roomId = currentRoom.value) => copySceneJson(roomId),
      togglePanel: (visible) => {
        const nextVisible = typeof visible === 'boolean' ? visible : !debugPanelVisible.value
        debugPanelVisible.value = debugTools.setPanelVisible('hotspot', nextVisible)
        return debugPanelVisible.value
      },
    }
  }

  watchEffect(() => {
    const allHotspots = hotspots.value || []
    const roomItems = allHotspots.filter((item) => item.roomId === currentRoom.value)
    const camera = vrViewer.value?.getCamera?.()
    const controls = vrViewer.value?.getControls?.()
    const scene = typeof getSceneDetail === 'function' ? getSceneDetail(currentRoom.value) : null

    if (camera && controls) {
      const sceneJson = scene
        ? JSON.stringify({ ...scene, hotspots: roomItems.map((item) => hotspotToPlain(item)) }, null, 2)
        : ''

      debugCamera.value = {
        positionText: formatVector(camera.position),
        targetText: formatVector(controls.target),
        enterSnippet: `enter: ${buildCameraSnippet(camera.position, controls.target)},`,
        leaveSnippet: `leave: ${buildCameraSnippet(camera.position, controls.target)},`,
        fullCameraSnippet: `camera: {\n  enter: ${buildCameraSnippet(camera.position, controls.target)},\n  leave: ${buildCameraSnippet(camera.position, controls.target)},\n}`,
        sceneSnippet: scene ? buildSceneSnippet(scene, roomItems) : '',
        sceneJson,
      }
    }

    debugState.value = {
      total: allHotspots.length,
      current: roomItems.length,
      shown: roomItems.filter((item) => item.isVisible).length,
      source: hotspotSource.value,
      items: roomItems.map((item) => ({
        id: item.id,
        title: item.title,
        type: item.type,
        isVisible: !!item.isVisible,
        anchorMode: item._debugAnchorMode || 'position',
        screenX: Number.isFinite(item.screenX) ? item.screenX.toFixed(1) : 'n/a',
        screenY: Number.isFinite(item.screenY) ? item.screenY.toFixed(1) : 'n/a',
        ndcZ: Number.isFinite(item._debugNdcZ) ? item._debugNdcZ.toFixed(3) : 'n/a',
        direction: item.direction ? `${item.direction.x.toFixed(4)}, ${item.direction.y.toFixed(4)}, ${item.direction.z.toFixed(4)}` : '',
      })),
    }

    updateWindowBindings()
  })

  watchEffect(() => {
    const hotspot = currentEditingHotspot.value
    if (!debugEditor.active || !hotspot) {
      return
    }

    debugEditor.x = hotspot.screenX || 0
    debugEditor.y = hotspot.screenY || 0
    debugEditor.markerX = hotspot.screenX || 0
    debugEditor.markerY = hotspot.screenY || 0

    if (hotspot.direction instanceof THREE.Vector3) {
      const directionText = `${hotspot.direction.x.toFixed(4)}, ${hotspot.direction.y.toFixed(4)}, ${hotspot.direction.z.toFixed(4)}`
      debugEditor.directionText = directionText
      debugEditor.directionSnippet = `direction: new THREE.Vector3(${directionText})`
      debugEditor.hotspotSnippet = buildHotspotSnippet(hotspot)
      debugEditor.hotspotJson = JSON.stringify(hotspotToPlain(hotspot), null, 2)
    }
  })

  function applyProbeResult(result) {
    if (!result) {
      return
    }

    debugEditor.directionText = `${result.direction.x.toFixed(4)}, ${result.direction.y.toFixed(4)}, ${result.direction.z.toFixed(4)}`
    debugEditor.directionSnippet = result.directionSnippet

    const hotspot = currentEditingHotspot.value
    if (hotspot?.direction instanceof THREE.Vector3) {
      hotspot.direction.copy(result.direction)
      debugEditor.hotspotSnippet = buildHotspotSnippet(hotspot)
      debugEditor.hotspotJson = JSON.stringify(hotspotToPlain(hotspot), null, 2)
    }
  }

  function updateEditorByOffset() {
    const result = window.debugThree?.probeHotspot({
      offsetX: debugEditor.markerX,
      offsetY: debugEditor.markerY,
      marker: false,
    })

    applyProbeResult(result)
  }

  function beginEdit(hotspotId) {
    const hotspot = hotspots.value.find((item) => item.id === hotspotId)
    if (!hotspot) {
      return
    }

    debugEditor.active = true
    debugEditor.hotspotId = hotspotId
    debugEditor.markerX = hotspot.screenX || 0
    debugEditor.markerY = hotspot.screenY || 0
    debugEditor.hotspotSnippet = buildHotspotSnippet(hotspot)
    debugEditor.hotspotJson = JSON.stringify(hotspotToPlain(hotspot), null, 2)
  }

  function syncEditorToCurrent() {
    if (debugEditor.hotspotId) {
      beginEdit(debugEditor.hotspotId)
    }
  }

  function stopEdit() {
    markerDragging.value = false
    debugEditor.active = false
    debugEditor.hotspotId = ''
    debugEditor.directionText = ''
    debugEditor.directionSnippet = ''
    debugEditor.hotspotSnippet = ''
    debugEditor.hotspotJson = ''
  }

  function startMarkerDrag(event) {
    markerDragging.value = true
    event.preventDefault()
  }

  function handleMarkerMove(event) {
    if (!markerDragging.value || !debugEditor.active) {
      return
    }

    debugEditor.markerX = event.clientX - window.innerWidth * 0.5
    debugEditor.markerY = event.clientY - window.innerHeight * 0.5
    updateEditorByOffset()
  }

  function stopMarkerDrag() {
    markerDragging.value = false
  }

  function handlePanelVisibility(event) {
    if (event.detail?.panel === 'hotspot') {
      debugPanelVisible.value = !!event.detail.visible
    }
  }

  async function copyCameraSnippet(mode = 'full') {
    const text = mode === 'enter'
      ? debugCamera.value.enterSnippet
      : mode === 'leave'
        ? debugCamera.value.leaveSnippet
        : debugCamera.value.fullCameraSnippet

    return copyText(text)
  }

  async function copyHotspotSnippet(hotspotId) {
    const hotspot = hotspots.value.find((item) => item.id === hotspotId)
    if (!hotspot?.direction) {
      return false
    }

    return copyText(buildHotspotSnippet(hotspot))
  }

  async function copyHotspotJson(hotspotId) {
    const hotspot = hotspots.value.find((item) => item.id === hotspotId)
    if (!hotspot) {
      return false
    }

    return copyText(JSON.stringify(hotspotToPlain(hotspot), null, 2))
  }

  async function copySceneSnippet(roomId = currentRoom.value) {
    const scene = typeof getSceneDetail === 'function' ? getSceneDetail(roomId) : null
    if (!scene) {
      return false
    }

    const roomHotspots = hotspots.value.filter((item) => item.roomId === roomId)
    return copyText(buildSceneSnippet(scene, roomHotspots))
  }

  async function copySceneJson(roomId = currentRoom.value) {
    const scene = typeof getSceneDetail === 'function' ? getSceneDetail(roomId) : null
    if (!scene) {
      return false
    }

    const roomHotspots = hotspots.value.filter((item) => item.roomId === roomId)
    return copyText(JSON.stringify({ ...scene, hotspots: roomHotspots.map((item) => hotspotToPlain(item)) }, null, 2))
  }

  async function switchSceneFromDebug(roomId) {
    if (typeof onSwitchRoom === 'function') {
      await onSwitchRoom(roomId)
    }
  }

  onMounted(() => {
    if (typeof window === 'undefined') {
      return
    }

    window.addEventListener('debug:panel-visibility', handlePanelVisibility)
    window.addEventListener('pointermove', handleMarkerMove)
    window.addEventListener('pointerup', stopMarkerDrag)
    updateWindowBindings()
  })

  onBeforeUnmount(() => {
    if (typeof window === 'undefined') {
      return
    }

    window.removeEventListener('debug:panel-visibility', handlePanelVisibility)
    window.removeEventListener('pointermove', handleMarkerMove)
    window.removeEventListener('pointerup', stopMarkerDrag)
    delete window.hotspotDebug
  })

  return {
    debugPanelVisible,
    debugState,
    debugCamera,
    debugEditor,
    rooms,
    beginEdit,
    syncEditorToCurrent,
    stopEdit,
    startMarkerDrag,
    copyCameraSnippet,
    copyHotspotSnippet,
    copyHotspotJson,
    copySceneSnippet,
    copySceneJson,
    switchSceneFromDebug,
  }
}

export default useHotspotDebugger
