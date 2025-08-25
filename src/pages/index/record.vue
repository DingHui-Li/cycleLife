<template>
  <div class="record-page">
    <div class="bg">{{ cycleData.icon }}</div>
    <div class="back" @click="back">
      <uni-icons type='arrow-left' color="#fff" size="30"></uni-icons>
    </div>
    <div class="content">
      <div class="card">
        <div class="event">
          <div style="flex: 1;overflow: hidden;">
            {{ cycleData.event }}
          </div>
          <div class="status wraning" v-if="cycleData.statusInfo?.status == '待记录'">
            <div class="dot"></div>
            <div>待记录</div>
          </div>
          <div class="status success" v-else-if="cycleData.statusInfo?.status == '已记录'">
            <div class="dot"></div>
            <div>已记录</div>
          </div>
        </div>
        <div class="time">周期：{{ cycleData.autoCycle ? "智能预测" : (cycleData.cycle + '天') }}</div>
        <div class="time">容忍期：±{{ cycleData.tolerance }}天</div>
        <div class="time" v-if="cycleData.statusInfo?.prev">
          上次记录：{{ cycleData.statusInfo.prev }}
          <span v-if="cycleData.statusInfo.prevToNow == 0">（今天）</span>
          <span v-else>
            （{{ cycleData.statusInfo.prevToNow }}天前）
          </span>
        </div>
        <div class="icon">{{ cycleData.icon }}</div>
        <div class="next" v-if="cycleData.statusInfo?.next">预计下次：
          {{ cycleData.statusInfo.next }}
          <span v-if="cycleData.statusInfo.nextToNow >= 0">
            （{{ cycleData.statusInfo.nextToNow == 0 ? '今天' : (cycleData.statusInfo.nextToNow + '天后') }}）
          </span>
          <span v-else>
            （已过期{{ Math.abs(cycleData.statusInfo.nextToNow) }}天）
          </span>
        </div>
        <div class="info">
          <div class="item">
            <div class="label">共记录</div>
            <div class="value">{{ cycleData.record?.length || 0 }}次</div>
          </div>
          <div class="item">
            <div class="label">平均周期</div>
            <div class="value">{{ cycleData.record?.length > 1 ? (cycleStatistic.avg + '天') : "等待数据中" }}</div>
          </div>
          <div class="item">
            <div class="label">准时率</div>
            <div class="value">{{ cycleData.record?.length > 1 ? (punctuality.rate + '%') : "等待数据中" }}</div>
          </div>
        </div>
      </div>
      <comTipCard :data="cycleData" />
      <comDays :data="cycleData.record || []" :nextDate="cycleData.statusInfo?.next" />
      <!-- <comCycleTrend :statistic="cycleStatistic" /> -->
      <!-- <comDeviationChart :trend="punctuality.trend" /> -->
      <div class="title">历史记录</div>
      <div class="list" v-if="cycleData.record?.length">
        <div class="item" v-for="(item, index) in cycleData.record">
          <div class="remove" @click.stop="handleRemoveRecord(item, index)">
            <uni-icons type="closeempty" size="16" color="#fff"></uni-icons>
          </div>
          <div class="date">✅ {{ new Date(item.date).format('yyyy年M月d日 hh:mm') }}</div>
          <div class="info" v-if="item.location?.name || item.consume?.time || item.consume?.money || item.remark">
            <span class="info-item" v-if="item.location?.name">
              📍 {{ item.location?.name }}
            </span>
            <span class="info-item" v-if="item.consume?.time">🕞 {{ item.consume.time }}分钟</span>
            <span class="info-item" v-if="item.consume?.money">💰 {{ item.consume.money }}元</span>
          </div>
          <div class="remark" v-if="item.remark">
            备注: {{ item.remark }}
          </div>
        </div>
      </div>
      <div class="empty" v-else>🪹 这里空空如也...</div>
      <div class="record-btn" @click="toAddRecordPage">
        <uni-icons type="plusempty" size="30" color="#fff"></uni-icons>
      </div>
    </div>
  </div>
</template>
<script setup>
import { onShow } from '@dcloudio/uni-app';
import comDays from './components/days.vue'
import { ref } from 'vue'
import { getCycleStatus, calculatePunctuality, calculateAverageCycle } from './util'
import comDeviationChart from './components/deviationChart.vue'
import comTipCard from './components/tipCard.vue'
import comCycleTrend from './components/cycleTrend.vue'
import {
  onShareAppMessage,
} from "@dcloudio/uni-app";

onShareAppMessage(() => {
  return {
    title: "科学周期管理，让生活井然有序",
  };
});

const cycleData = ref({})
//准确率
const punctuality = ref({
  rate: 0,
})
//平均周期和周期变化趋势
const cycleStatistic = ref({
  avg: 0,
  trend: []
})

onShow(() => {
  cycleData.value = getApp().globalData.cycleTempData
  if (cycleData.value.record?.length > 1) {
    punctuality.value = calculatePunctuality(cycleData.value.record, cycleData.value.tolerance)
    cycleStatistic.value = calculateAverageCycle(cycleData.value.record)
  }
})

function back() {
  uni.navigateBack()
}
function toAddRecordPage() {
  uni.navigateTo({
    url: "/pages/index/addRecord"
  })
}
function handleRemoveRecord(item, index) {
  uni.showModal({
    title: "确定要删除这条记录吗?",
    content: new Date(item.date).format('yyyy年M月d日 hh:mm'),
    success: res => {
      if (res.confirm) {
        cycleData.value.record.splice(index, 1)
        if (cycleData.value.record.length > 1) {
          punctuality.value = calculatePunctuality(cycleData.value.record, cycleData.value.tolerance)
          cycleStatistic.value = calculateAverageCycle(cycleData.value.record)
        }
        cycleData.value.statusInfo = getCycleStatus(cycleData.value)
        let t = uni.getStorageSync('cycle-list')
        let i = t.findIndex(item => item.event == cycleData.value.event)
        t[i] = { ...cycleData.value }
        uni.setStorageSync('cycle-list', t)
        uni.showToast({
          title: "删除成功"
        })
      }
    }
  })
}
</script>
<style lang="scss" scoped>
.record-page {
  position: relative;
  height: 100vh;
  overflow: auto;

  .back {
    position: sticky;
    z-index: 9;
    top: 70rpx;
    padding: 30rpx;
    margin-top: 70rpx;
    margin-left: 10rpx;

    &:active {
      opacity: 0.6;
    }
  }

  .bg {
    position: fixed;
    z-index: -1;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%) scale(6);
    font-size: 500rpx;
    filter: blur(20px);

    &::before {
      content: '';
      position: absolute;
      width: 100%;
      height: 100%;
      background-color: rgba(0, 0, 0, 0.1);
    }
  }

  .content {
    position: relative;
    padding: 30rpx;
    padding-top: 10rpx;
    min-height: 100vh;

    &::before {
      content: '';
      position: absolute;
      z-index: -1;
      width: 100%;
      height: 100%;
      top: 300rpx;
      left: 0;
      background-color: #efefef;
      border-radius: 20rpx 20rpx 0 0;
    }
  }

  .card {
    border-radius: 30rpx;
    border: 1px solid #fff;
    background: linear-gradient(45deg, rgba(255, 255, 255, 0), rgba(255, 255, 255, 0.8));
    backdrop-filter: blur(10px);
    border-right: none;
    border-bottom: none;
    overflow: hidden;

    .event {
      font-size: 60rpx;
      font-weight: bold;
      display: flex;
      align-items: center;
      padding: 30rpx;
      color: #1b1b1b;

      .status {
        position: relative;
        z-index: 2;
        text-align: center;
        color: #1b1b1b;
        font-size: 26rpx;

        .dot {
          display: inline-block;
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
    }

    .icon {
      font-size: 200rpx;
      margin: 0 auto;
      text-align: center;
      margin-bottom: 20rpx;
    }

    .time,
    .next {
      padding: 0 30rpx;
    }

    .time {
      font-size: 28rpx;
    }

    .next {
      padding: 10rpx 30rpx;
      color: #1b1b1b;
      font-weight: bold;
      border-radius: 30px;
      margin: 0 auto;
      width: fit-content;
      font-size: 30rpx;
    }

    .info {
      display: flex;
      margin-top: 30rpx;
      background-color: #1b1b1b;

      .item {
        flex: 1;
        text-align: center;
        padding: 30rpx;

        .label {
          font-size: 30rpx;
          color: #999;
        }

        .value {
          font-size: 30rpx;
          font-weight: bold;
          color: #fff;
        }
      }
    }
  }

  .title {
    font-size: 40rpx;
    font-weight: bold;
    color: #1b1b1b;
    margin-top: 30rpx;
    margin-bottom: 30rpx;
  }

  .list {
    .item {
      position: relative;
      padding: 30rpx;
      border-radius: 20rpx;
      background: linear-gradient(-135deg, rgba(255, 255, 255, 0.1), #fff);
      // box-shadow: 0 0 5px 5px rgba(0, 0, 0, 0.1);
      margin-bottom: 20rpx;
      font-size: 30rpx;
      color: #1b1b1b;

      .remove {
        position: absolute;
        top: 0;
        right: 0;
        padding: 10rpx;
      }

      .info {
        font-size: 28rpx;
        color: #333;
        // border-top: 1px solid #eeeeee90;
        // padding-top: 20rpx;
        margin-top: 20rpx;
        display: flex;
        justify-content: space-between;

        .info-item {
          margin-right: 10rpx;
          flex: 1;
          overflow: hidden;
          text-align: center;
          background-color: #eee;
          padding: 30rpx 20rpx;
          border-radius: 30rpx;
          display: flex;
          align-items: center;
          justify-content: center;

          &:last-child {
            margin-right: 0;
          }

          &:last-child {
            margin-right: 0;
          }
        }
      }

      .remark {
        font-size: 28rpx;
        color: #999;
        border-top: 1px solid #eeeeee90;
        padding-top: 20rpx;
        margin-top: 20rpx;
      }
    }
  }

  .empty {
    padding: 60rpx 30rpx;
    text-align: center;
    font-size: 40rpx;
    font-weight: bold;
    color: #eee;
    background-color: #fff;
    border-radius: 30rpx;
  }

  .record-btn {
    position: fixed;
    z-index: 9;
    width: 120rpx;
    height: 120rpx;
    display: flex;
    align-items: center;
    justify-content: center;
    right: 30rpx;
    bottom: 60rpx;
    text-align: center;
    background: linear-gradient(135deg, #4361ee 0%, #3a0ca3 100%);
    border-radius: 50%;
    color: #fff;
    box-shadow: 0 0 10px 10px rgba(0, 0, 0, 0.05);

    &:active {
      opacity: 0.8;
    }
  }
}
</style>