/**
 * 场景加载与切换管理器。
 * 场景数据由外部服务层注入，当前可来自 sceneConfig，后续可直接切到 API。
 */
import * as THREE from 'three'
import Animations from '@/utils/animations'
import { debug } from '@/config/debug'

export default class SceneManager {
  constructor(scene, camera, controls, sceneRegistry = {}) {
    this.scene = scene
    this.camera = camera
    this.controls = controls
    this.sceneRegistry = sceneRegistry
    this.rooms = {}
    this.currentRoomId = null
  }

  loadRooms() {
    const cubeTextureLoader = new THREE.CubeTextureLoader()
    const sceneList = Object.values(this.sceneRegistry).sort((a, b) => (a.order || 0) - (b.order || 0))

    // 预加载所有场景立方体贴图，避免切换时黑屏
    return Promise.all(sceneList.map((sceneMeta) => this._loadSingleRoom(sceneMeta, cubeTextureLoader))).then(() => undefined)
  }

  async _loadSingleRoom(sceneMeta, cubeTextureLoader) {
    if (!sceneMeta) {
      return
    }

    try {
      const cubeTexture = await new Promise((resolve, reject) => {
        cubeTextureLoader.load(sceneMeta.panoramaImages, resolve, undefined, reject)
      })

      this.rooms[sceneMeta.id] = {
        ...sceneMeta,
        background: cubeTexture,
      }

      debug.loader(`场景 ${sceneMeta.name} 加载完成`)
    } catch (error) {
      debug.error(`加载场景 ${sceneMeta.name} 失败:`, error)
      throw new Error(`加载场景 ${sceneMeta.name} 失败: ${error.message}`)
    }
  }

  async switchToRoom(roomId, animate = true, duration = 1600) {
    if (this.currentRoomId === roomId) {
      debug.scene('已在目标场景，无需切换')
      return
    }

    const targetRoom = this.rooms[roomId]
    if (!targetRoom) {
      throw new Error(`场景 ${roomId} 不存在`)
    }

    debug.scene(`切换到场景：${targetRoom.name}`)

    // 无相机或禁用动画时直接替换背景
    if (!animate || !this.camera || !this.controls) {
      this.scene.background = targetRoom.background
      this.currentRoomId = roomId
      this._updateZoomLimits()
      return
    }

    if (this.currentRoomId) {
      await this._animateFromCurrentRoom(roomId, duration)
    } else {
      await this._animateIntoRoom(roomId, duration)
    }
  }

  _animateCamera(position, target, duration) {
    return new Promise((resolve) => {
      Animations.animateCamera(this.camera, this.controls, position, target, duration, resolve)
    })
  }

  _getCameraConfig(roomId, type) {
    const room = this.rooms[roomId] || this.sceneRegistry[roomId]
    const cameraConfig = room?.camera?.[type]

    if (!cameraConfig) {
      throw new Error(`场景 ${roomId} 缺少 camera.${type} 配置`)
    }

    return cameraConfig
  }

  async _animateFromCurrentRoom(roomId, duration) {
    const leaveConfig = this._getCameraConfig(this.currentRoomId, 'leave')
    const enterConfig = this._getCameraConfig(roomId, 'enter')

    debug.animation('第一步：移动到当前场景离开视角', leaveConfig)
    await this._animateCamera(leaveConfig.position, leaveConfig.target, duration / 2)

    debug.animation('第二步：切换到目标场景进入视角', enterConfig)
    // 切换背景后再进入新场景视角
    this.scene.background = this.rooms[roomId].background
    await this._animateCamera(enterConfig.position, enterConfig.target, duration / 2)

    this.currentRoomId = roomId
    this._updateZoomLimits()
  }

  async _animateIntoRoom(roomId, duration) {
    const enterConfig = this._getCameraConfig(roomId, 'enter')

    // 首次进入场景时直接应用背景再做视角动画
    this.scene.background = this.rooms[roomId].background
    await this._animateCamera(enterConfig.position, enterConfig.target, duration)
    this.currentRoomId = roomId
    this._updateZoomLimits()
  }

  getCurrentRoomId() {
    return this.currentRoomId
  }

  getAllRooms() {
    return this.rooms
  }

  getRoom(roomId) {
    return this.rooms[roomId] || null
  }

  getScene() {
    return this.scene
  }

  getCamera() {
    return this.camera
  }

  _updateZoomLimits() {
    if (!this.camera || !this.controls) {
      return
    }

    // 按当前镜头与目标距离设置缩放范围，避免穿模或过度拉远
    const distance = this.camera.position.distanceTo(this.controls.target)
    if (!Number.isFinite(distance) || distance <= 0) {
      return
    }

    this.controls.maxDistance = distance
    this.controls.minDistance = Math.max(0.2, distance * 0.2)
    this.controls.update()
  }

  dispose() {
    Object.values(this.rooms).forEach((room) => {
      room.background?.dispose?.()
    })

    this.rooms = {}
    this.currentRoomId = null
  }
}
