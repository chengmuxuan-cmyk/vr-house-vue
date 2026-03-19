<template>
  <canvas
    ref="webglCanvas"
    class="webgl"
  />
</template>

<script setup>
import { defineExpose, onBeforeUnmount, onMounted, ref } from 'vue'
import * as THREE from 'three'
import TWEEN from '@tweenjs/tween.js'
import useThreeScene from '@/composables/useThreeScene'
import { getDefaultSceneId } from '@/config/sceneConfig'
import { debug } from '@/config/debug'

const props = defineProps({
  initialRoom: {
    type: String,
    default: getDefaultSceneId(),
  },
})

const emit = defineEmits(['scene-ready'])

const webglCanvas = ref(null)
const threeScene = useThreeScene({ initialRoomId: props.initialRoom })

let animationFrameId = null
let hasLoggedRendererError = false
const frameTasks = new Map()
const testHotspotMarkers = new Set()

function runFrameTasks() {
  frameTasks.forEach((task) => {
    try {
      task?.()
    } catch (error) {
      console.error('帧任务执行失败:', error)
    }
  })
}

function startAnimationLoop() {
  const animate = () => {
    animationFrameId = requestAnimationFrame(animate)
    TWEEN.update()
    runFrameTasks()

    const controls = threeScene.getControls()
    controls?.update()

    const renderer = threeScene.getRenderer()
    const scene = threeScene.getScene()
    const camera = threeScene.getCamera()

    if (!renderer) {
      if (!hasLoggedRendererError) {
        console.error('Renderer 为空，WebGL 上下文可能创建失败')
        hasLoggedRendererError = true
      }
      return
    }

    hasLoggedRendererError = false

    if (!scene || !camera) {
      console.error('渲染失败：缺少 scene 或 camera')
      return
    }

    renderer.clear()
    renderer.render(scene, camera)
  }

  animate()
}

function stopAnimationLoop() {
  if (animationFrameId) {
    cancelAnimationFrame(animationFrameId)
    animationFrameId = null
  }
}

function registerFrameTask(name, task) {
  if (!name || typeof task !== 'function') {
    return false
  }

  frameTasks.set(name, task)
  return true
}

function unregisterFrameTask(name) {
  frameTasks.delete(name)
}

function createTestMarker(scene, position, color = 0xff3b30) {
  const geometry = new THREE.SphereGeometry(0.2, 24, 24)
  const material = new THREE.MeshBasicMaterial({
    color,
    transparent: true,
    opacity: 0.85,
  })
  const marker = new THREE.Mesh(geometry, material)
  marker.position.copy(position)
  marker.userData.__debugHotspotMarker = true
  scene.add(marker)
  testHotspotMarkers.add(marker)
  return marker
}

function removeTestMarkers(scene) {
  testHotspotMarkers.forEach((marker) => {
    if (scene && marker.parent === scene) {
      scene.remove(marker)
    } else if (marker.parent) {
      marker.parent.remove(marker)
    }

    marker.geometry?.dispose()
    marker.material?.dispose()
  })

  testHotspotMarkers.clear()
}

function getPanoramaDirection({ offsetX = 0, offsetY = 0, radius = 10 } = {}) {
  const camera = threeScene.getCamera()
  const controls = threeScene.getControls()
  const sizes = threeScene.getSizes()

  if (!camera || !controls || !sizes) {
    return null
  }

  const ndc = new THREE.Vector3(
    offsetX / (sizes.width * 0.5),
    -offsetY / (sizes.height * 0.5),
    0.5,
  )

  const pointOnRay = ndc.unproject(camera)
  const rayDirection = pointOnRay.sub(camera.position).normalize()
  const center = controls.target.clone()
  const originToCenter = camera.position.clone().sub(center)

  const a = rayDirection.dot(rayDirection)
  const b = 2 * rayDirection.dot(originToCenter)
  const c = originToCenter.dot(originToCenter) - radius * radius
  const discriminant = b * b - 4 * a * c

  if (discriminant < 0) {
    return null
  }

  const sqrt = Math.sqrt(discriminant)
  const t1 = (-b + sqrt) / (2 * a)
  const t2 = (-b - sqrt) / (2 * a)
  const distance = Math.max(t1, t2)
  const anchor = camera.position.clone().add(rayDirection.multiplyScalar(distance))
  const direction = anchor.clone().sub(center).normalize()

  return { center, anchor, direction }
}

function setupDebugTools() {
  if (typeof window === 'undefined') {
    return
  }

  window.debugThree = {
    getCamera: () => threeScene.getCamera(),
    getControls: () => threeScene.getControls(),
    getScene: () => threeScene.getScene(),
    getRenderer: () => threeScene.getRenderer(),
    getRaycaster: () => threeScene.getRaycaster(),
    getSizes: () => threeScene.getSizes(),
    getCoords() {
      const camera = this.getCamera()
      const controls = this.getControls()

      if (!camera || !controls) {
        console.error('Three.js 尚未初始化')
        return null
      }

      const result = {
        camera: camera.position.clone(),
        target: controls.target.clone(),
        snippet: `camera: {\n  enter: { position: { x: ${camera.position.x.toFixed(2)}, y: ${camera.position.y.toFixed(2)}, z: ${camera.position.z.toFixed(2)} }, target: { x: ${controls.target.x.toFixed(2)}, y: ${controls.target.y.toFixed(2)}, z: ${controls.target.z.toFixed(2)} } },\n  leave: { position: { x: ${camera.position.x.toFixed(2)}, y: ${camera.position.y.toFixed(2)}, z: ${camera.position.z.toFixed(2)} }, target: { x: ${controls.target.x.toFixed(2)}, y: ${controls.target.y.toFixed(2)}, z: ${controls.target.z.toFixed(2)} } },\n}`,
      }

      debug.camera(result)
      return result
    },
    probeHotspot(options = {}) {
      const camera = this.getCamera()
      const controls = this.getControls()
      const scene = this.getScene()

      if (!camera || !controls || !scene) {
        console.error('Three.js 尚未初始化')
        return null
      }

      const { offsetX = 0, offsetY = 0, radius = 10, marker = true, color = 0xff3b30 } = options
      const panoramaResult = getPanoramaDirection({ offsetX, offsetY, radius })

      if (!panoramaResult) {
        console.error('无法计算全景锚点')
        return null
      }

      if (marker) {
        createTestMarker(scene, panoramaResult.anchor, color)
      }

      return {
        camera: camera.position.clone(),
        target: controls.target.clone(),
        position: panoramaResult.anchor.clone(),
        direction: panoramaResult.direction.clone(),
        offset: { x: offsetX, y: offsetY },
        directionSnippet: `direction: new THREE.Vector3(${panoramaResult.direction.x.toFixed(4)}, ${panoramaResult.direction.y.toFixed(4)}, ${panoramaResult.direction.z.toFixed(4)})`,
        snippet: `position: new THREE.Vector3(${panoramaResult.anchor.x.toFixed(4)}, ${panoramaResult.anchor.y.toFixed(4)}, ${panoramaResult.anchor.z.toFixed(4)})`,
      }
    },
    placeTestHotspot(options = {}) {
      const result = this.probeHotspot({ marker: true, ...options })
      return result?.position || null
    },
    clearTestHotspots() {
      const scene = this.getScene()
      if (scene) {
        removeTestMarkers(scene)
      }
    },
    setCameraPos(x, y, z) {
      const camera = this.getCamera()
      if (camera) {
        camera.position.set(x, y, z)
      }
    },
    setLookAt(x, y, z) {
      const controls = this.getControls()
      if (controls) {
        controls.target.set(x, y, z)
        controls.update()
      }
    },
  }
}

defineExpose({
  getCamera: () => threeScene.getCamera(),
  getScene: () => threeScene.getScene(),
  getControls: () => threeScene.getControls(),
  getRenderer: () => threeScene.getRenderer(),
  getRaycaster: () => threeScene.getRaycaster(),
  getSizes: () => threeScene.getSizes(),
  getCurrentRoom: () => threeScene.getCurrentRoom(),
  init: threeScene.init,
  startAnimationLoop,
  stopAnimationLoop,
  registerFrameTask,
  unregisterFrameTask,
})

onMounted(() => {
  window.setTimeout(async () => {
    const success = await threeScene.init(webglCanvas.value)
    if (!success) {
      debug.error('Three.js 初始化失败')
      return
    }

    if (webglCanvas.value) {
      webglCanvas.value.style.display = 'block'
      webglCanvas.value.style.width = '100%'
      webglCanvas.value.style.height = '100%'
    }

    setupDebugTools()

    emit('scene-ready', {
      scene: threeScene.getScene(),
      camera: threeScene.getCamera(),
      controls: threeScene.getControls(),
    })
  }, 100)
})

onBeforeUnmount(() => {
  stopAnimationLoop()
  frameTasks.clear()
  threeScene.dispose()

  const renderer = threeScene.getRenderer()
  const scene = threeScene.getScene()

  if (renderer) {
    renderer.dispose()

    const gl = renderer.domElement.getContext('webgl') || renderer.domElement.getContext('webgl2')
    if (gl) {
      const loseContextExt = gl.getExtension('WEBGL_lose_context')
      loseContextExt?.loseContext()
    }

    renderer.forceContextLoss()
  }

  if (scene) {
    removeTestMarkers(scene)

    scene.traverse((object) => {
      object.geometry?.dispose?.()

      if (Array.isArray(object.material)) {
        object.material.forEach((material) => material?.dispose?.())
      } else {
        object.material?.dispose?.()
      }
    })
  }

  if (typeof window !== 'undefined') {
    delete window.debugThree
  }
})
</script>

<style scoped>
.webgl {
  position: fixed;
  top: 0;
  left: 0;
  outline: none;
  z-index: 1;
}
</style>
