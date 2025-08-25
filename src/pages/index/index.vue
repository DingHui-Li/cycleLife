<template>
  <div class="float-btns"
    :style="`top:${menuRect.top}px;right:${menuRect.width - 5}px;height:${menuRect.height - 2}px`">
    <!-- <div class="btn" @click="toSettingPage" style="padding-right: 15rpx;">
      <uni-icons type="gear-filled" :size="20" color="#1b1b1b"></uni-icons>
    </div> -->
    <div class="btn" @click="toBackupPage">
      <uni-icons type="download-filled" :size="20" color="#1b1b1b"></uni-icons>
    </div>
  </div>
  <div class="home-page">
    <div class="header">
      <div class="title">{{ generateTimeGreeting() }}</div>
      <div class="today">{{ today.format('M月d日 · W') }}</div>
      <div class="card">
        <div class="left">
          「个人护理｜宠物驱虫｜日常琐事…所有循环事项，交给周期助手，然后安心忘记」
          <div class="tip">
            <span v-if="!cycleList.length">规律生活，从不错过每一个该在乎的日子</span>
            <span v-else>
              {{ doneText || tipText }}
            </span>
          </div>
        </div>
        <div class="btn" @click="toCyclePage">
          <uni-icons type="plusempty" size="30" color="#fff"></uni-icons>
        </div>
      </div>
    </div>
    <div v-if="!cycleList.length" class="list" style="pointer-events: none;">
      <div :class="['item', 'single']">
        <div class="event">您还没有添加任何周期事件</div>
        <div class="next">点击"+"按钮，开始记录您的第一个周期吧！</div>
        <div class="icon">☝</div>
        <div class="bg">☝</div>
      </div>
    </div>
    <div class="list">
      <div
        :class="['item', (cycleList.length == 1 || item.event.length >= 8 || ((cycleList[index - 1]?.event?.length >= 8 || index == 0) && cycleList[index + 1]?.event?.length >= 8)) && 'single']"
        v-for="(item, index) in cycleList" @click="toRecordPage(item)">
        <div class="remove" @click.stop="handleRemoveCycle(item, index)">
          <uni-icons type="closeempty" size="16" color="#1b1b1b"></uni-icons>
        </div>
        <div class="event">{{ item.event }}</div>
        <div class="status wraning" v-if="item.statusInfo.status == '待记录'">
          <div class="dot"></div>
          待记录
        </div>
        <div class="status success" v-else-if="item.statusInfo.status == '已记录'">
          <div class="dot"></div>
          已记录
        </div>
        <div class="status" v-else>
          <span v-if="item.statusInfo.prevToNow">
            上次记录：{{ item.statusInfo.prevToNow }}天前
          </span>
        </div>
        <div class="next" v-if="item.statusInfo.next">预计下次：
          <span v-if="item.statusInfo.nextToNow >= 0">
            {{ item.statusInfo.nextToNow == 0 ? '今天' :
      (item.statusInfo.nextToNow + "天后")
            }}
          </span>
          <span v-else>已过期{{ Math.abs(item.statusInfo.nextToNow) }}天</span>
        </div>
        <div class="icon">{{ item.icon }}</div>
        <div class="bg">{{ item.icon }}</div>
      </div>
    </div>
    <comLogo />
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { getCycleStatus } from './util'
import {
  onShareAppMessage,
} from "@dcloudio/uni-app";
import comLogo from './components/logo.vue'

onShareAppMessage(() => {
  return {
    title: "所有循环事项，一个管家全搞定",
  };
});

const menuRect = uni.getMenuButtonBoundingClientRect()
const today = new Date()
const todayBecomeCount = ref(0)
const todayDoneCount = ref(0)
const cycleList = ref([])
onShow(() => {
  let t = uni.getStorageSync('cycle-list') || []
  t = t.map((item) => {
    item.statusInfo = getCycleStatus(item)
    return item
  })
  try {
    t = t.sort((a, b) => a.statusInfo.nextToNow - b.statusInfo.nextToNow)
  } catch { }
  cycleList.value = t
})

watch(cycleList, () => {
  let count = 0
  let doneCount = 0
  cycleList.value.forEach(item => {
    if (item.statusInfo.status == '已记录') {
      doneCount++
    }
    if (item.nextToNow <= 0 || item.statusInfo.status == '待记录') {
      count++
    }
    return item
  })
  todayBecomeCount.value = count
  todayDoneCount.value = doneCount
})

const tipText = computed(() => {
  let count = todayBecomeCount.value
  // const numEmoji = ['0️⃣', '1️⃣', '2️⃣', '3️⃣', '4️⃣', '5️⃣', '6️⃣', '7️⃣', '8️⃣', '9️⃣']
  // const countStr = count + ''
  // const emojiCount = countStr.split('').reduce((str, w) => str + numEmoji[w], '')
  switch (true) {
    case count == 0: return "🎉 太棒了！今天没有任何到期事件！";
    case count <= 2: return `📌 今天有 ${count} 件待办事项需要处理。`
    case count <= 6: return `❗ 今天有 ${count} 件待办事项需要关注！`
    default: return `🚩 今日待办事项高达 ${count} 件！`
  }
})
const doneText = computed(() => {
  if (todayBecomeCount.value == 0) {
    switch (true) {
      case todayDoneCount.value == 0: return '';
      case todayDoneCount.value <= 2: return `🌱 今日任务已完成，小目标达成，继续保持哦！`
      case todayDoneCount.value <= 6: return `🌟 太棒了！您今天完成了所有待办事项！生活有序的感觉真好！`
      default: return `🚀 了不起！您今日完成了大量任务！真正的效率大师！`
    }
  }
  return ''
})

function generateTimeGreeting() {
  const now = new Date();
  const hour = now.getHours();

  // 确定问候语和时间段
  let greeting;

  if (hour >= 0 && hour < 6) {
    greeting = "凌晨好";
  } else if (hour >= 6 && hour < 9) {
    greeting = "早上好";
  } else if (hour >= 9 && hour < 12) {
    greeting = "上午好";
  } else if (hour >= 12 && hour < 14) {
    greeting = "中午好";
  } else if (hour >= 14 && hour < 18) {
    greeting = "下午好";
  } else if (hour >= 18 && hour < 20) {
    greeting = "傍晚好";
  } else {
    greeting = "晚上好";
  }

  return greeting
}

function toCyclePage() {
  uni.navigateTo({
    url: '/pages/index/cycle',
  })
}
function toBackupPage() {
  uni.navigateTo({
    url: '/pages/index/backup',
  })
}
function toSettingPage() {
  uni.navigateTo({
    url: '/pages/index/setting',
  })
}
function toRecordPage(data) {
  getApp().globalData.cycleTempData = data
  uni.navigateTo({
    url: '/pages/index/record',
  })
}
function handleRemoveCycle(data, index) {
  uni.showModal({
    title: `确定要删除「${data.event}」周期吗？`,
    content: "该周期的所有记录也会被删除，且无法恢复",
    success: res => {
      if (res.confirm) {
        cycleList.value.splice(index, 1)
        uni.setStorageSync('cycle-list', cycleList.value)
      }
    }
  })
}
</script>

<style lang="scss" scoped>
.float-btns {
  position: fixed;
  z-index: 99;
  border: 1px solid #f1f1f1;
  border-right: none;
  border-radius: 30px 0 0 30px;
  display: flex;
  overflow: hidden;

  .btn {
    display: flex;
    align-items: center;
    background-color: rgba(255, 255, 255, 0.2);
    padding: 0 30rpx;
    padding-right: 50rpx;

    &:active {
      background-color: rgba(0, 0, 0, 0.2);
    }
  }
}

.home-page {
  min-height: 100vh;
  background-color: #1b1b1b;

  .header {
    background-color: #fff;
    border-radius: 0 0 30rpx 30rpx;
    padding: 30rpx;
    padding-top: 90rpx;

    .title {
      font-size: 60rpx;
      font-weight: bold;
      color: #1b1b1b;
    }

    .today {
      font-size: 28rpx;
      color: #000;
      margin-top: 15rpx;
    }

    .card {
      margin-top: 30rpx;
      border-radius: 30rpx;
      background-color: #1b1b1b;
      padding: 30rpx;
      display: flex;
      align-items: center;

      .left {
        flex: 1;
        overflow: hidden;
        font-size: 30rpx;
        color: #fff;
        margin-right: 30rpx;

        .tip {
          border-top: 1px solid #ffffff10;
          margin-top: 20rpx;
          padding-top: 20rpx;
        }
      }

      .btn {
        width: 100rpx;
        height: 100rpx;
        font-size: 22rpx;
        color: #1b1b1b;
        font-weight: bold;
        background: linear-gradient(135deg, #4361ee 0%, #3a0ca3 100%);
        border-radius: 50%;
        text-align: center;
        box-sizing: border-box;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;

        &:active {
          opacity: 0.8;
        }
      }
    }
  }

  .list {
    position: relative;
    z-index: 1;
    display: flex;
    justify-content: space-between;
    flex-wrap: wrap;
    padding: 30rpx;
    padding-bottom: 200rpx;

    .item {
      position: relative;
      width: calc(50% - 15rpx);
      padding: 30rpx;
      box-sizing: border-box;
      border-radius: 30rpx;
      background-color: #fff;
      margin-bottom: 30rpx;
      overflow: hidden;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      aspect-ratio: 4/3;

      .remove {
        position: absolute;
        z-index: 9;
        top: 10rpx;
        right: 10rpx;
        border-radius: 50%;
        width: 50rpx;
        height: 50rpx;
        display: flex;
        align-items: center;
        justify-content: center;
        background: linear-gradient(45deg, transparent, rgba(255, 255, 255, 0.5));
      }

      &.single {
        width: 100%;
        aspect-ratio: 3/1;
      }

      &:active {
        opacity: 0.8;
      }

      .event {
        position: relative;
        z-index: 2;
        font-size: 40rpx;
        font-weight: bold;
      }

      .status {
        position: relative;
        z-index: 2;
        display: flex;
        align-items: center;
        color: #1b1b1b;
        font-size: 26rpx;

        .dot {
          width: 22rpx;
          height: 22rpx;
          margin-right: 10rpx;
          border-radius: 50%;
          background-color: #4CAF50;
          border: 3px solid #fff;
        }

        &.wraning {

          .dot {
            background-color: #FF9800;
          }
        }
      }

      .next {
        position: relative;
        z-index: 2;
        background-color: rgba(255, 255, 255, 0.3);
        backdrop-filter: blur(10px);
        border-radius: 30px;
        font-size: 26rpx;
        text-align: center;
        padding: 4px 10px;
        margin: 0 auto;
        width: fit-content;
      }

      .icon {
        position: absolute;
        z-index: 1;
        bottom: -30rpx;
        right: -30rpx;
        font-size: 200rpx;
      }

      .bg {
        position: absolute;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%) scale(4);
        font-size: 200rpx;
        filter: blur(10px);

        &::before {
          content: '';
          position: absolute;
          width: 100%;
          height: 100%;
          background-color: rgba(0, 0, 0, 0.1);
        }
      }
    }
  }
}
</style>
