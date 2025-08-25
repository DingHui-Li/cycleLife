<template>
  <div class="add-record">
    <div class="back" @click="back">
      <uni-icons type='arrow-left' color="#fff" size="30"></uni-icons>
    </div>
    <div class="emoji">{{ cycleData.icon }}</div>
    <div class="bg">{{ cycleData.icon }}</div>
    <div class="mask"></div>
    <div class="title">
      添加「{{ cycleData.event }}」的记录
    </div>
    <div class="form">
      <div class="item date">
        <div class="label">日期时间</div>
        <div class="input">
          <div class="block" style="opacity: 0.5;">
            <div class="text">日期</div>
            <div class="value">{{ new Date(form.date).format('yyyy年M月d日') }}</div>
          </div>
          <div style="flex: 1;">
            <picker mode="time" :value="new Date(form.date).format('hh:mm')" @change="onTimeChange">
              <div class="block time" @click="handleChooseTime">
                <div class="icon">⏰</div>
                <div class="text" style="display: flex;align-items: center;">时间
                  <uni-icons type="right" size="15" color="#1b1b1b" style="margin-left: 10rpx;"></uni-icons>
                </div>
                <div class="value">{{ new Date(form.date).format('hh:mm:ss') }}</div>
              </div>
            </picker>
          </div>
        </div>
      </div>
      <div class="item consume">
        <div class="label">基础消耗</div>
        <div class="input">
          <div class="block" style="margin-bottom: 30rpx;margin-right: 0;">
            <div class="icon">💰</div>
            <div class="text">金钱</div>
            <div class="value"><uni-number-box v-model="form.consume.money"></uni-number-box>
              <div class="unit">元</div>
            </div>
          </div>
          <div class="block">
            <div class="icon">🕞</div>
            <div class="text">耗时</div>
            <div class="value">
              <uni-number-box :step="10" v-model="form.consume.time"></uni-number-box>
              <div class="unit">分钟</div>
            </div>
          </div>
        </div>
      </div>
      <!-- <div class="item location">
        <div class="label">位置</div>
        <div class="input">
          <div class="block" @click="handleChooseLocation">
            <div style="flex: 1;overflow: hidden;">
              <div class="value">
                <div v-if="form.location.name">{{ form.location.name }}</div>
                <div v-else style="color: #999;font-size: 28rpx;">选择位置</div>
              </div>
            </div>
            <uni-icons type="right" size="15" color="#fff" style="margin-left: 30rpx;"></uni-icons>
          </div>
        </div>
      </div> -->
      <div class="item remark">
        <div class="label">备注</div>
        <div class="input">
          <div class="block">
            <div class="value">
              <textarea v-model="form.remark" :maxlength="100" rows="3" style="width: 100%;"
                placeholder="100字以内"></textarea>
            </div>
          </div>
        </div>
      </div>
      <div class="record-btn" @click="handleAddRecord">添加</div>
      <div class="tip">
        ✳ 所有数据均存储在本地，删除小程序将会清空数据
      </div>
    </div>
  </div>
</template>
<script setup>
import { ref } from 'vue'
import { getCycleStatus } from './util'

const cycleData = ref(getApp().globalData.cycleTempData || {})
const form = ref({
  date: new Date().getTime(),
  consume: {
    time: 0,
    money: 0
  },
  // location: {
  //   address: "",
  //   name: "",
  //   latitude: 0,
  //   longitude: 0
  // },
  remark: ""
})

function onTimeChange(e) {
  form.value.date = new Date(`${new Date(form.value.date).format('yyyy/MM/dd')} ${e.detail.value}`).getTime()
}
function handleChooseLocation() {
  uni.chooseLocation({
    success: res => {
      delete res.errMsg
      form.value.location = res
    }
  })
}
function handleAddRecord() {
  let d = { ...form.value, expectedDate: cycleData.value.statusInfo?.next || form.value.date }
  if (cycleData.value.record) {
    cycleData.value.record.unshift(d)
  } else {
    cycleData.value.record = [d]
  }
  let t = uni.getStorageSync('cycle-list')
  let index = t.findIndex(item => item.event == cycleData.value.event)
  t[index] = { ...cycleData.value, statusInfo: getCycleStatus(cycleData.value) }
  getApp().globalData.cycleTempData = t[index]

  uni.setStorageSync('cycle-list', t)
  uni.showModal({
    title: "添加记录成功",
    showCancel: false,
    success: () => {
      back()
    }
  })
}
function back() {
  uni.navigateBack()
}
</script>
<style lang="scss" scoped>
.add-record {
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
    z-index: -2;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%) scale(6);
    font-size: 500rpx;
    filter: blur(20px);
  }

  .emoji {
    position: fixed;
    z-index: -1;
    top: 0;
    right: -30rpx;
    font-size: 300rpx;
  }

  .mask {
    position: fixed;
    z-index: 0;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background-color: rgba(0, 0, 0, 0.2);
  }

  .title {
    position: relative;
    z-index: 1;
    font-size: 50rpx;
    font-weight: bold;
    color: #fff;
    margin-top: 30rpx;
    margin-left: 30rpx;
    margin-bottom: 30rpx;
  }

  .form {
    position: relative;
    z-index: 1;
    background-color: #efefef;
    // background: linear-gradient(to bottom, rgba(255, 255, 255, 0.7) 10%, rgba(255, 255, 255, 1));
    border-radius: 30rpx 30rpx 0 0;
    min-height: 100vh;

    .item {
      padding: 30rpx;
      border-radius: 30rpx;
      // background-color: #fff;

      .label {
        font-size: 28rpx;
        color: #999;
        margin-bottom: 20rpx;
      }

      .input {
        display: flex;

        .block {
          position: relative;
          padding: 30rpx;
          border-radius: 30rpx;
          font-size: 28rpx;
          color: #1b1b1b;
          background-color: #fff;
          margin-right: 20rpx;
          overflow: hidden;

          &::before {
            content: '';
            position: absolute;
            z-index: 1;
            width: 100%;
            height: 100%;
            top: 0;
            left: 0;
            background: linear-gradient(to right, #fff, transparent);
          }

          .text {
            position: relative;
            z-index: 2;
            font-size: 40rpx;
            font-weight: bold;
          }

          .icon {
            position: absolute;
            z-index: 0;
            right: -40rpx;
            top: -40rpx;
            font-size: 200rpx;
          }

          &:last-child {
            margin-right: 0
          }

          &.time {
            &:active {
              opacity: 0.8;
            }
          }

          .value {
            position: relative;
            z-index: 2;
            display: flex;
            align-items: center;
            font-size: 32rpx;
            color: #1b1b1b;
            margin-top: 30rpx;

            .unit {
              font-size: 26rpx;
              margin-left: 10rpx;
              white-space: nowrap;
            }
          }

          &:deep(.uni-numbox) {

            .uni-numbox__value,
            .uni-numbox-btns {
              height: 60rpx !important;
              border-radius: 10rpx;
              background-color: rgba(0, 0, 0, 0.05) !important;
              padding: 0 40rpx !important;
            }
          }
        }
      }

      &.consume {
        .input {
          display: block !important;
        }
      }

      &.location {
        .block {
          width: 100%;

          .value {
            margin-top: 0 !important;
          }

          &:active {
            opacity: 0.8;
          }
        }
      }

      &.remark {
        .block {
          width: 100%;
          padding-top: 0;
          background-color: #fff;
        }
      }
    }
  }

  .record-btn {
    text-align: center;
    padding: 35rpx 30rpx;
    text-align: center;
    background: linear-gradient(135deg, #4361ee 0%, #3a0ca3 100%);
    border-radius: 20rpx;
    color: #fff;
    margin: 30rpx;

    &:active {
      opacity: 0.8;
    }
  }

  .tip {
    font-size: 26rpx;
    color: #999;
    text-align: center;
  }
}
</style>