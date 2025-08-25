<template>
  <div class="cycle-trend">
    <div class="title">周期节奏</div>
    <div class="legend">
      <div class="item">
        <div class="line" style="background-color: #4caf50;"></div>
        提前记录
      </div>
      <div class="item">
        <div class="line" style="background-color: #e53935;"></div>
        延迟记录
      </div>
    </div>
    <div class="chart" v-if="statistic.trend.length">
      <div class="item" v-for="item in statistic.trend">
        <div v-if="item.deviation < 0" class="deviation lead" :style="`width:${Math.abs(item.deviation) * 50}rpx`">
        </div>
        <div class="cycle" :style="`width:calc(100% - ${Math.abs(item.deviation) * 50}rpx)`">
        </div>
        <div v-if="item.deviation > 0" class="deviation delay" :style="`width:${Math.abs(item.deviation) * 50}rpx`">
        </div>
      </div>
    </div>
    <div class="empty" v-else>
      等待数据中
    </div>
  </div>
</template>
<script setup>
import { ref } from 'vue'

const props = defineProps({
  statistic: Object
})
</script>
<style lang="scss" scoped>
.cycle-trend {
  position: relative;
  width: 100%;

  .title {
    font-size: 40rpx;
    font-weight: bold;
    color: #1b1b1b;
    margin-top: 10rpx;
    margin-bottom: 30rpx;
  }

  .legend {
    display: flex;
    align-items: center;
    margin-bottom: 20rpx;

    .item {
      flex: 1;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 26rpx;
      color: #1b1b1b;

      .line {
        width: 50rpx;
        height: 2px;
        border-radius: 30px;
        background-color: #1b1b1b;
        margin-right: 10rpx;
      }
    }
  }

  .chart {
    .item {
      display: flex;
      margin-bottom: 1px;

      .deviation {
        height: 2px;
        border-radius: 30px;
        max-width: calc(100% - 30rpx);

        &.lead {
          background: linear-gradient(135deg, #4caf50, #8bc34a);
          margin-right: 5rpx
        }

        &.delay {
          background: linear-gradient(135deg, #e53935, #d32f2f);
          margin-left: 5rpx;
        }
      }

      .cycle {
        background: rgba(0, 0, 0, 0.1);
        height: 2px;
        border-radius: 30px;
        min-width: 30rpx;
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
}
</style>