/**
 * 动画工具。
 * 聚合场景切换和基础 DOM 动画，避免在业务层散落 Tween 细节。
 */
import TWEEN from '@tweenjs/tween.js'

function runCallback(callback) {
  if (typeof callback === 'function') {
    callback()
  }
}

const Animations = {
  /**
   * 相机动画：同时移动相机位置和 controls target。
   */
  animateCamera(camera, controls, newPosition, newTarget, duration = 2000, onComplete = null, easing = TWEEN.Easing.Cubic.InOut) {
    const tween = new TWEEN.Tween({
      cameraX: camera.position.x,
      cameraY: camera.position.y,
      cameraZ: camera.position.z,
      targetX: controls.target.x,
      targetY: controls.target.y,
      targetZ: controls.target.z,
    })

    tween
      .to(
        {
          cameraX: newPosition.x,
          cameraY: newPosition.y,
          cameraZ: newPosition.z,
          targetX: newTarget.x,
          targetY: newTarget.y,
          targetZ: newTarget.z,
        },
        duration,
      )
      .easing(easing)
      .onUpdate((state) => {
        camera.position.set(state.cameraX, state.cameraY, state.cameraZ)
        controls.target.set(state.targetX, state.targetY, state.targetZ)
        controls.update()
      })
      .onComplete(() => {
        controls.enabled = true
        controls.update()
        runCallback(onComplete)
      })
      .start()

    return tween
  },

  /**
   * 仅移动相机位置。
   */
  moveCamera(camera, position, duration = 1000, onComplete = null) {
    const tween = new TWEEN.Tween({
      x: camera.position.x,
      y: camera.position.y,
      z: camera.position.z,
    })

    tween
      .to({ x: position.x, y: position.y, z: position.z }, duration)
      .easing(TWEEN.Easing.Cubic.InOut)
      .onUpdate((state) => {
        camera.position.set(state.x, state.y, state.z)
      })
      .onComplete(() => runCallback(onComplete))
      .start()

    return tween
  },

  /**
   * 旋转任意 Object3D。
   */
  rotateObject(object, rotation, duration = 1000, onComplete = null) {
    const tween = new TWEEN.Tween({
      rx: object.rotation.x,
      ry: object.rotation.y,
      rz: object.rotation.z,
    })

    tween
      .to({ rx: rotation.x, ry: rotation.y, rz: rotation.z }, duration)
      .easing(TWEEN.Easing.Cubic.InOut)
      .onUpdate((state) => {
        object.rotation.set(state.rx, state.ry, state.rz)
      })
      .onComplete(() => runCallback(onComplete))
      .start()

    return tween
  },

  fadeIn(element, duration = 300, onComplete = null) {
    element.style.opacity = '0'
    element.style.transition = `opacity ${duration}ms ease-in-out`

    setTimeout(() => {
      element.style.opacity = '1'
      if (onComplete) {
        setTimeout(onComplete, duration)
      }
    }, 50)
  },

  fadeOut(element, duration = 300, onComplete = null) {
    element.style.opacity = '1'
    element.style.transition = `opacity ${duration}ms ease-in-out`

    setTimeout(() => {
      element.style.opacity = '0'
      if (onComplete) {
        setTimeout(onComplete, duration)
      }
    }, 50)
  },

  scaleElement(element, scale, duration = 300, onComplete = null) {
    element.style.transform = `scale(${scale})`
    element.style.transition = `transform ${duration}ms cubic-bezier(0.4, 0, 0.2, 1)`
    if (onComplete) {
      setTimeout(onComplete, duration)
    }
  },

  slideX(element, x, duration = 300, onComplete = null) {
    element.style.transform = `translateX(${x}px)`
    element.style.transition = `transform ${duration}ms cubic-bezier(0.4, 0, 0.2, 1)`
    if (onComplete) {
      setTimeout(onComplete, duration)
    }
  },

  slideY(element, y, duration = 300, onComplete = null) {
    element.style.transform = `translateY(${y}px)`
    element.style.transition = `transform ${duration}ms cubic-bezier(0.4, 0, 0.2, 1)`
    if (onComplete) {
      setTimeout(onComplete, duration)
    }
  },
}

export default Animations
