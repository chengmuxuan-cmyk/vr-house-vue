<template>
  <transition name="splash-fade">
    <div
      v-if="renderVisible"
      class="splash-screen"
      :class="{ 'is-complete': isCompleting }"
    >
      <div class="content-wrapper">
        <div :class="['logo-area', { 'fade-out': hideBrand }]">
          <img
            :src="logoSrc"
            :alt="brandText"
            class="logo-img"
          >
        </div>

        <div :class="['brand-text-wrapper', { 'fade-out': hideBrand }]">
          <p class="brand-text">
            {{ brandText }}
          </p>
        </div>

        <div :class="['sub-text-container', { 'zoom-in-reveal': revealSubText }]">
          <template
            v-for="(segment, index) in controlSegments"
            :key="`${segment}-${index}`"
          >
            <span class="sub-text control-c-color">{{ segment[0] }}</span>
            <span class="sub-text">{{ segment.slice(1) }}</span>
          </template>
        </div>

        <div class="loader-progress-block">
          <div class="loader-percent">
            {{ displayPercent }}%
          </div>
          <div class="loader-progress-track">
            <div
              class="loader-progress-bar"
              :style="{ width: `${displayPercent}%` }"
            />
          </div>
          <p class="loader-message">
            {{ message }}
          </p>
        </div>

        <div class="stars-layer">
          <span class="star-shape s1" />
          <span class="star-shape s2" />
          <span class="star-shape s3" />
          <span class="star-shape s4" />
          <span class="star-shape s5" />
          <span class="star-shape s6" />
          <span class="star-shape s7" />
          <span class="star-shape s8" />
        </div>
      </div>
    </div>
  </transition>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import { appUiConfig } from '@/config/appConfig'

const props = defineProps({
  visible: {
    type: Boolean,
    default: true,
  },
  message: {
    type: String,
    default: '正在加载场景资源...',
  },
  percent: {
    type: Number,
    default: 0,
  },
  logoSrc: {
    type: String,
    default: appUiConfig.brand.logo,
  },
  brandText: {
    type: String,
    default: appUiConfig.brand.fullName,
  },
  controlLabel: {
    type: String,
    default: appUiConfig.brand.controlLabel,
  },
})

const renderVisible = ref(props.visible)
const isCompleting = ref(false)
const hideBrand = ref(false)
const revealSubText = ref(false)
const displayPercent = computed(() => {
  const value = Number.isFinite(props.percent) ? props.percent : 0
  return Math.max(0, Math.min(100, Math.round(value)))
})
const controlSegments = computed(() => props.controlLabel.split(' '))

watch(
  () => props.visible,
  (visible) => {
    if (visible) {
      renderVisible.value = true
      isCompleting.value = false
      hideBrand.value = false
      revealSubText.value = false
      window.setTimeout(() => {
        hideBrand.value = true
        revealSubText.value = true
      }, 2400)
      return
    }

    isCompleting.value = true
    window.setTimeout(() => {
      renderVisible.value = false
    }, 900)
  },
  { immediate: true },
)
</script>

<style scoped>
.splash-screen {
  position: fixed;
  inset: 0;
  z-index: 9999;
  display: flex;
  justify-content: center;
  align-items: center;
  background: #f0ffff;
  overflow: hidden;
}

.content-wrapper {
  display: flex;
  flex-direction: column;
  align-items: center;
  position: relative;
  z-index: 2;
}

.fade-out {
  opacity: 0 !important;
  transition: opacity 0.5s ease-out;
  pointer-events: none;
}

.logo-area {
  margin-bottom: 26px;
  opacity: 0;
  transform: translateY(18px);
  animation: logoReveal 1.5s cubic-bezier(0.23, 1, 0.32, 1) 1.2s forwards;
}

.logo-img {
  width: 96px;
  height: 96px;
  object-fit: contain;
  filter: drop-shadow(0 12px 28px rgba(0, 86, 179, 0.16));
}

.brand-text-wrapper {
  position: relative;
  z-index: 3;
}

.brand-text {
  position: relative;
  margin: 0;
  overflow: hidden;
  font-size: clamp(44px, 8vw, 112px);
  color: #000000;
  font-weight: 600;
  white-space: nowrap;
  opacity: 0;
  letter-spacing: -0.06em;
  filter: blur(20px);
  transform: scale(0.88);
  animation: textReveal 2.5s cubic-bezier(0.23, 1, 0.32, 1) forwards;
}

.brand-text::before {
  content: '';
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, transparent 0%, rgba(240, 255, 255, 0.8) 50%, transparent 100%);
  z-index: 1;
  opacity: 0;
  animation: swipeShadow 2.5s ease-out 0.8s forwards;
}

.sub-text-container {
  display: flex;
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%) scale(1.35);
  opacity: 0;
  white-space: nowrap;
}

.zoom-in-reveal {
  animation: controlCenterZoomIn 1.2s cubic-bezier(0.23, 1, 0.32, 1) 0.2s forwards;
}

.sub-text {
  font-size: clamp(26px, 4vw, 72px);
  color: rgba(0, 0, 0, 0.7);
  font-weight: 700;
  letter-spacing: 0.12em;
  line-height: 1.2;
}

.sub-text:nth-child(2n-1) {
  padding-right: 10px;
}

.sub-text:nth-child(2) {
  padding-right: 28px;
}

.control-c-color {
  color: #0056b3 !important;
  font-weight: 800;
  font-size: clamp(34px, 5vw, 92px);
}

.loader-progress-block {
  position: absolute;
  left: 50%;
  bottom: -126px;
  transform: translateX(-50%);
  width: min(420px, calc(100vw - 48px));
  text-align: center;
}

.loader-percent {
  margin-bottom: 10px;
  font-size: clamp(24px, 4vw, 44px);
  font-weight: 800;
  color: #0056b3;
  text-shadow: 0 10px 20px rgba(0, 86, 179, 0.12);
}

.loader-progress-track {
  height: 10px;
  border-radius: 999px;
  overflow: hidden;
  background: rgba(0, 86, 179, 0.12);
  box-shadow: inset 0 1px 3px rgba(0, 0, 0, 0.08);
}

.loader-progress-bar {
  height: 100%;
  border-radius: inherit;
  background: linear-gradient(90deg, #0056b3, #2e8fff 58%, #87d7ff);
  box-shadow: 0 0 16px rgba(0, 123, 255, 0.3);
  transition: width 0.28s ease;
}

.loader-message {
  margin: 10px 0 0;
  color: rgba(0, 0, 0, 0.52);
  font-size: 14px;
}

.stars-layer {
  position: absolute;
  top: 50%;
  left: 50%;
  width: 150%;
  height: 250%;
  transform: translate(-50%, -50%);
  pointer-events: none;
  z-index: 1;
  opacity: 0;
  animation: starsLayerFadeIn 2s ease-out 2.2s forwards;
}

.star-shape {
  position: absolute;
  width: 6px;
  height: 6px;
  background-color: #007bff;
  box-shadow: 0 0 8px 4px rgba(0, 123, 255, 0.45), 0 0 20px 10px rgba(0, 123, 255, 0.18);
  border-radius: 2px;
  transform: rotate(45deg);
  animation: twinkleShape infinite ease-in-out;
}

.is-complete {
  opacity: 0;
  transition: opacity 0.6s ease;
}

.s1 { top: 10%; left: 20%; animation-duration: 3s; animation-delay: 0s; }
.s2 { top: 25%; left: 85%; width: 7px; height: 7px; animation-duration: 4s; animation-delay: 0.5s; }
.s3 { top: 60%; left: 5%; width: 4px; height: 4px; animation-duration: 2.5s; animation-delay: 1.2s; }
.s4 { top: 75%; left: 70%; width: 6px; height: 6px; animation-duration: 3.2s; animation-delay: 0.2s; }
.s5 { top: -5%; left: 50%; width: 8px; height: 8px; animation-duration: 5s; animation-delay: 2s; }
.s6 { top: 90%; left: 35%; animation-duration: 2.8s; animation-delay: 1.5s; }
.s7 { top: 40%; left: 10%; width: 3px; height: 3px; animation-duration: 2s; animation-delay: 0.8s; }
.s8 { top: 55%; left: 95%; width: 6px; height: 6px; animation-duration: 3.6s; animation-delay: 2.5s; }

.splash-fade-enter-active,
.splash-fade-leave-active {
  transition: opacity 0.3s ease;
}

.splash-fade-enter-from,
.splash-fade-leave-to {
  opacity: 0;
}

@keyframes controlCenterZoomIn {
  0% {
    opacity: 0;
    transform: translate(-50%, -50%) scale(1.35);
  }

  100% {
    opacity: 1;
    transform: translate(-50%, -50%) scale(1);
  }
}

@keyframes textReveal {
  0% {
    opacity: 0;
    letter-spacing: -0.04em;
    filter: blur(20px);
    transform: scale(0.88);
  }

  100% {
    opacity: 1;
    letter-spacing: 0.01em;
    filter: blur(0);
    transform: scale(1);
  }
}

@keyframes swipeShadow {
  0% { left: -100%; opacity: 0; }
  30% { opacity: 0.8; }
  70% { left: 100%; opacity: 0.8; }
  100% { left: 200%; opacity: 0; }
}

@keyframes logoReveal {
  0% {
    opacity: 0;
    transform: translateY(18px) scale(0.8);
    filter: blur(5px);
  }

  100% {
    opacity: 1;
    transform: translateY(0) scale(1);
    filter: blur(0);
  }
}

@keyframes starsLayerFadeIn {
  to { opacity: 1; }
}

@keyframes twinkleShape {
  0%, 100% {
    opacity: 0.2;
    transform: scale(0.7) rotate(45deg);
  }

  50% {
    opacity: 1;
    transform: scale(1.2) rotate(45deg);
  }
}

@media (max-width: 768px) {
  .logo-img {
    width: 72px;
    height: 72px;
  }

  .loader-progress-block {
    bottom: -106px;
  }
}
</style>
