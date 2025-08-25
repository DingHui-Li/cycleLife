<template>
  <div class="container">
    <div class="logo-showcase">
      <div class="logo-card">
        <div class="logo-container">
          <div class="abstract-logo">
            <div class="cycle-element element-1"></div>
            <div class="cycle-element element-2"></div>
            <div class="cycle-element element-3"></div>
            <div class="cycle-element element-4"></div>
          </div>
          <div class="version">v-1.0.7</div>
        </div>
      </div>
    </div>
  </div>
</template>
<script setup>

</script>
<style lang="scss" scoped>
.container {
  max-width: 1200px;
  width: 100%;
  text-align: center;
  position: fixed;
  z-index: 0;
  bottom: 5vh;
  opacity: 0.2;
}

.version {
  font-weight: bold;
  color: #000;
}

.logo-showcase {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 40px;
  margin: 60px 0;
}

.logo-container {
  width: 200px;
  height: 200px;
  margin: 0 auto 25px;
  position: relative;
}

.abstract-logo {
  position: relative;
  width: 100%;
  height: 100%;
}

/* 抽象循环元素 */
.cycle-element {
  position: absolute;
  border-radius: 50%;
  transform-origin: center;
}

.element-1 {
  width: 180px;
  height: 180px;
  border: 8px solid transparent;
  border-top-color: #000;
  // border-right-color: #000;
  animation: rotate 12s linear infinite;
}

.element-2 {
  width: 140px;
  height: 140px;
  top: 30px;
  left: 30px;
  border: 8px solid transparent;
  border-bottom-color: #000;
  // border-left-color: #000;
  animation: rotate 8s linear infinite reverse;
}

.element-3 {
  width: 100px;
  height: 100px;
  top: 50px;
  left: 50px;
  border: 8px solid transparent;
  border-top-color: #000;
  // border-right-color: #000;
  animation: rotate 6s linear infinite;
}

.element-4 {
  width: 60px;
  height: 60px;
  top: 70px;
  left: 70px;
  background: #000;
  border-radius: 50%;
  display: flex;
  justify-content: center;
  align-items: center;
}

.element-4::before {
  content: "";
  width: 20px;
  height: 20px;
  background: white;
  border-radius: 50%;
  animation: pulse 2s infinite;
}

.logo-name {
  font-size: 1.8rem;
  font-weight: 700;
  color: #212529;
  margin-top: 15px;
}

.logo-type {
  font-size: 1rem;
  color: #6c757d;
  font-weight: 500;
  margin-top: 8px;
}

/* 动画 */
@keyframes rotate {
  from {
    transform: rotate(0deg);
  }

  to {
    transform: rotate(360deg);
  }
}

@media (max-width: 768px) {
  .logo-showcase {
    flex-direction: column;
    align-items: center;
  }

  .logo-card {
    width: 100%;
    max-width: 320px;
  }

  .design-section {
    padding: 30px 20px;
  }
}
</style>