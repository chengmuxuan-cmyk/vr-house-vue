<template>
  <div class="tips">
    <p>{{ text }}</p>
  </div>
</template>

<script setup>
defineProps({
  text: {
    type: String,
    default: '技术支持：浙江贝基曼巴新材料有限公司 · 400-833-0018',
  },
})
</script>

<style scoped>
.tips {
  position: fixed;
  bottom: 20px;
  left: 50%;
  transform: translateX(-50%);
  background: rgba(0, 0, 0, 0.6);
  backdrop-filter: blur(10px);
  padding: 12px 24px;
  border-radius: 20px;
  border: 1px solid rgba(255, 255, 255, 0.2);
  z-index: 100;
  animation: fadeInUp 0.8s ease-out;
}

@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateX(-50%) translateY(20px);
  }

  to {
    opacity: 1;
    transform: translateX(-50%) translateY(0);
  }
}

.tips p {
  color: rgba(255, 255, 255, 0.9);
  font-size: 13px;
  margin: 0;
  font-weight: 500;
}

@media (max-width: 768px) {
  .tips {
    bottom: 15px;
    padding: 10px 16px;
    max-width: 90%;
  }

  .tips p {
    font-size: 11px;
    text-align: center;
  }
}
</style>
