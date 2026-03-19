/**
 * Three.js 场景 composable。
 * 这里仅负责渲染器、相机、控制器和基础事件，不持有业务场景数据。
 */

import { ref } from 'vue'
import * as THREE from 'three'
import { OrbitControls } from '@/utils/OrbitControls.js'
import { getDefaultSceneId, getSceneCameraPosition } from '@/config/sceneConfig'

export function useThreeScene(options = {}) {
  const canvasRef = ref(null)

  let scene = null
  let camera = null
  let renderer = null
  let controls = null
  let raycaster = null

  const initialSceneId = options.initialRoomId || options.initialSceneId || getDefaultSceneId()

  const sizes = ref({
    width: window.innerWidth,
    height: window.innerHeight,
  })

  const mouse = ref(new THREE.Vector2())

  // 初始化 renderer/scene/camera/controls，返回是否成功
  const init = async (canvas) => {
    const targetCanvas = canvas || canvasRef.value

    if (!targetCanvas) {
      console.error('Canvas element not available')
      return false
    }

    // 释放旧 renderer，避免 WebGL 上下文泄漏
    if (renderer) {
      renderer.dispose()
      renderer.forceContextLoss()
      renderer = null
    }

    await new Promise((resolve) => requestAnimationFrame(resolve))

    try {
      renderer = new THREE.WebGLRenderer({
        canvas: targetCanvas,
        antialias: true,
        alpha: true,
        preserveDrawingBuffer: false,
        powerPreference: 'high-performance',
      })

      renderer.setSize(sizes.value.width, sizes.value.height)
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))

      scene = new THREE.Scene()

      camera = new THREE.PerspectiveCamera(
        65,
        sizes.value.width / sizes.value.height,
        0.1,
        1000,
      )

      const initialPos = getSceneCameraPosition(initialSceneId, 'enter')
      camera.position.set(initialPos.position.x, initialPos.position.y, initialPos.position.z)

      scene.add(camera)

      controls = new OrbitControls(camera, renderer.domElement)
      controls.target.set(initialPos.target.x, initialPos.target.y, initialPos.target.z)
      controls.enableDamping = true
      controls.enablePan = false
      controls.enableZoom = true
      const initialDistance = camera.position.distanceTo(controls.target)
      controls.maxDistance = initialDistance
      controls.minDistance = Math.max(0.2, initialDistance * 0.2)
      controls.minPolarAngle = 0
      controls.maxPolarAngle = Math.PI
      controls.update()

      // 用于热点射线检测
      raycaster = new THREE.Raycaster()

      window.addEventListener('resize', onResize)
      window.addEventListener('mousemove', onMouseMove)

      return true
    } catch (error) {
      console.error('❌ [Three.js] 创建渲染器失败:', error)
      return false
    }
  }

  // 维护画布尺寸与相机比例
  const onResize = () => {
    sizes.value.width = window.innerWidth
    sizes.value.height = window.innerHeight

    if (camera && renderer) {
      camera.aspect = sizes.value.width / sizes.value.height
      camera.updateProjectionMatrix()
      renderer.setSize(sizes.value.width, sizes.value.height)
    }
  }

  // 记录鼠标 NDC 坐标（-1 ~ 1）
  const onMouseMove = (event) => {
    mouse.value.x = (event.clientX / sizes.value.width) * 2 - 1
    mouse.value.y = -(event.clientY / sizes.value.height) * 2 + 1
  }

  const getScene = () => scene
  const getCamera = () => camera
  const getRenderer = () => renderer
  const getControls = () => controls
  const getRaycaster = () => raycaster
  const getMouse = () => mouse.value
  const getSizes = () => sizes.value
  const getCurrentRoom = () => initialSceneId

  // 释放事件与 WebGL 资源
  const dispose = () => {
    window.removeEventListener('resize', onResize)
    window.removeEventListener('mousemove', onMouseMove)

    if (renderer) {
      renderer.dispose()
    }

    if (controls) {
      controls.dispose()
    }
  }

  return {
    canvasRef,
    init,
    getScene,
    getCamera,
    getRenderer,
    getControls,
    getRaycaster,
    getMouse,
    getSizes,
    getCurrentRoom,
    dispose,
  }
}

export default useThreeScene
