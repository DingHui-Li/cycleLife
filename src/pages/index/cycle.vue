<template>
  <div class="cycle-page">
    <div class="back" @click="back">
      <uni-icons type='arrow-left' color="#fff" size="30"></uni-icons>
    </div>
    <div class="title">选择事件类型</div>
    <div class="cycle-list">
      <div :class="['item', item.event == form.event && 'selected']" v-for="item in defaultCycleList"
        @click="form = item">
        <div class="icon">
          {{ item.icon }}
        </div>
        <div class="event">{{ item.event }}</div>
      </div>
      <div :class="['item', customCycle.event == form.event && 'selected']" v-if="customCycle.event"
        @click="form = customCycle">
        <div v-if="!emojiLoading" class="remove" @click.stop="handleRemoveCustomCycle">
          <uni-icons type="closeempty" size="20" color="#1b1b1b"></uni-icons>
        </div>
        <div class="icon" @click="getEmojis">
          <div class="loading" v-if="emojiLoading">
            <uni-icons type="spinner-cycle" size="30" color="#1b1b1b"></uni-icons>
          </div>
          <span v-else>{{ customCycle.icon }}</span>
        </div>
        <div class="event">{{ customCycle.event }}</div>
        <div class="emojis" @click.stop="handleChooseEmoji" v-if="emojiList.length > 1">
          <div class="emoji" v-for="emoji in emojiList">{{ emoji }}</div>
        </div>
      </div>
      <div class="item" @click="addCycle" v-else>
        <div class="icon">
          <uni-icons type="plus" size="30" color="#1b1b1b"></uni-icons>
        </div>
        <div class="event">自定义</div>
      </div>
    </div>
    <div class="title">周期设置</div>
    <div class="setting">
      <div :class="['item']" @click="cyclePopup.open()">
        <div class="icon">
          🔁
        </div>
        <div class="text">周期长度</div>
        <div class="desc">{{ form.cycle }}天</div>
      </div>
      <div :class="['item']" @click="form.autoCycle = !form.autoCycle">
        <div class="icon">
          📅
        </div>
        <div class="text">智能预测</div>
        <div class="desc">基于历史记录</div>
        <div class="check">
          <uni-icons v-if="!form.autoCycle" type="circle" size="25" color="#999"></uni-icons>
          <uni-icons v-else type="checkbox-filled" size="25" color="#1b1b1b"></uni-icons>
        </div>
      </div>
    </div>
    <div class="title">其他设置</div>
    <div class="other-setting">
      <div class="item">
        <div class="icon">🧡</div>
        <div class="text">
          容忍期
          <div class="desc">±容忍期内视为准时</div>
        </div>
        <uni-number-box v-model="form.tolerance" :max="form.cycle"></uni-number-box>
        <div class="unit">天</div>
      </div>
    </div>
    <div :class="['btn', emojiLoading && 'disabled']" @click="handleSave">添加周期</div>
    <div class="tip">
      ✳ 所有数据均存储在本地，删除小程序将会清空数据
    </div>
  </div>
  <uni-popup ref="cyclePopup">
    <div class="cycle-dialog">
      <div class="title">固定周期</div>
      <div class="content">
        <uni-number-box v-model="form.cycle" style="margin-right: 10rpx;" :min="1"></uni-number-box>天
      </div>
      <div class="actions" @click="cyclePopup.close()">
        <div :class="['btn confirm']">确定</div>
      </div>
    </div>
  </uni-popup>
</template>
<script setup>
import { ref } from 'vue'
import { aiConfig } from '@/store/sys'
import {
  onShareAppMessage,
} from "@dcloudio/uni-app";

onShareAppMessage(() => {
  return {
    title: "总忘记上次理发/洗车/换滤芯是什么时候？",
  };
});

const defaultCycleList = [
  {
    event: "理发",
    icon: "✂️",
    cycle: 40,
    tolerance: 3
  },
  {
    event: "信用卡还款",
    icon: "💳",
    cycle: 30,
    tolerance: 2
  },
  {
    event: "健身",
    icon: "💪",
    cycle: 2,
    tolerance: 1
  },
  {
    event: "给猫洗澡",
    icon: "🐱",
    cycle: 60,
    tolerance: 7
  },
  {
    event: "买菜",
    icon: "🛒",
    cycle: 7,
    tolerance: 2
  }
]
const cyclePopup = ref(false)
const customCycle = ref({
  event: "",
  icon: "",
  cycle: 0,
  tolerance: 0
})

const form = ref({ ...defaultCycleList[0], autoCycle: false })

const emojiList = ref([])
const emojiLoading = ref(false)

function addCycle() {
  uni.showModal({
    title: "自定义周期",
    editable: true,
    placeholderText: "18字以内",
    success: res => {
      if (res.confirm && res.content) {
        let input = res.content?.slice(0, 18)
        if (defaultCycleList.findIndex(item => item.event == input) >= 0) {
          uni.showToast({
            title: "该周期已存在",
            icon: "none"
          })
          return
        }
        customCycle.value = {
          event: input,
          icon: "",
          cycle: 1,
          tolerance: 0
        }
        form.value = customCycle.value
        getEmojis()
      }
    }
  })
}
function handleRemoveCustomCycle() {
  customCycle.value = {
    event: "",
    icon: "",
    cycle: 1,
    tolerance: 0
  }
  form.value = defaultCycleList[0]
}
function handleChooseEmoji() {
  uni.showActionSheet({
    itemList: emojiList.value,
    success: res => {
      customCycle.value.icon = emojiList.value[res.tapIndex]
      form.value.icon = customCycle.value.icon
    }
  })
}
function getEmojis() {
  if (form.value.event.length == 0) {
    return
  }
  emojiLoading.value = true
  uni.request({
    url: aiConfig.baseUrl,
    method: 'POST',
    data: {
      messages: [
        {
          "role": "user",
          "content": `
              [任务]
              按照输入的主题，匹配合适的若干个单独emoji，周期时长，容忍期。

              [输入]
              ${form.value.event}

              [输出规范]
              严格按照以下json格式输出,不要输出任何多余内容，仅输出json格式数据，不要输出任何注释,示例:
              {
                "emojis":["💇‍"],
                "cycle": 1,
                "tolerance":0
              }
              `
        }
      ],
      model: "THUDM/GLM-4-32B-0414" || aiConfig.model,
    },
    header: {
      'Authorization': 'Bearer ' + aiConfig.key,
      'Content-Type': 'application/json'
    },
    timeout: 60000 * 5,
    success: res => {
      try {
        let jsonStr = res.data.choices[0].message.content.replace('```json', '').replace('```', '')
        console.log(jsonStr)
        let jsonObj = JSON.parse(jsonStr)
        emojiList.value = jsonObj.emojis
        delete jsonObj.emojis
        customCycle.value.icon = emojiList.value[0]

        customCycle.value = { ...customCycle.value, ...jsonObj }
        form.value = { ...form.value, ...customCycle.value }
      } catch (err) {
        console.log(err)
      }
    },
    fail: (err) => {
      console.error('Deepseek分析失败:', err)
    },
    complete: () => {
      emojiLoading.value = false
    }
  })
}
function back() {
  uni.navigateBack()
}
function handleSave() {
  let t = uni.getStorageSync('cycle-list') || []
  if (t.findIndex(item => item.event == form.value.event) >= 0) {
    uni.showModal({
      title: "该周期已存在",
      content: "请删除原有周期，或修改周期类型",
      showCancel: false,
    })
    return
  }
  t.push(form.value)
  uni.setStorageSync('cycle-list', t)
  uni.showModal({
    title: "周期添加成功",
    showCancel: false,
    success: () => {
      back()
    }
  })
}
</script>
<style lang="scss" scoped>
.cycle-page {
  height: 100vh;
  overflow: auto;
  background: linear-gradient(to bottom, #3C089E, #f3f3f5);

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

  .title {
    font-size: 40rpx;
    font-weight: bold;
    color: #fff;
    margin-top: 30rpx;
    margin-left: 30rpx;
  }

  .cycle-list {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    padding: 30rpx;

    .item {
      position: relative;
      width: calc(33% - 15rpx);
      background-color: #fbfcfd;
      border: 3px solid #f1f2f3;
      border-radius: 30rpx;
      padding: 30rpx;
      box-sizing: border-box;
      display: flex;
      flex-direction: column;
      justify-content: center;
      align-items: center;
      margin-bottom: 30rpx;
      overflow: hidden;

      .remove {
        position: absolute;
        padding: 10rpx;
        top: 0;
        right: 0;
      }

      .icon {
        background-color: #f3f4f5;
        border-radius: 30rpx;
        width: 100rpx;
        height: 100rpx;
        display: flex;
        align-items: center;
        justify-content: center;
        margin-bottom: 20rpx;
        font-size: 50rpx;
      }

      .event {
        font-size: 30rpx;
        color: #1b1b1b;
      }

      &:active {
        opacity: 0.8;
      }

      &.selected {
        border-color: #005FDE;
        background-color: #EFF6FF;

        .icon {
          background-color: #DBEAFE;
        }

        .event {
          color: #005FDE;
        }
      }

      .loading {
        animation: loading 1s linear infinite;
      }

      .emojis {
        position: absolute;
        bottom: 0;
        width: 100%;
        display: flex;
        align-items: center;
        justify-content: flex-end;
        font-size: 24rpx;

        &::before {
          content: '';
          position: absolute;
          width: 100%;
          height: 100%;
          top: 0;
          left: 0;
          background: linear-gradient(to right, transparent, #005FDE20);
        }
      }
    }
  }

  .setting {
    display: flex;
    padding: 30rpx;

    .item {
      position: relative;
      width: calc(33% - 15rpx);
      background-color: #fbfcfd;
      border: 3px solid #f1f2f3;
      border-radius: 30rpx;
      padding: 30rpx;
      box-sizing: border-box;
      display: flex;
      flex-direction: column;
      justify-content: center;
      align-items: center;
      margin-bottom: 30rpx;
      margin-right: 30rpx;
      overflow: hidden;

      .check {
        position: absolute;
        top: 0;
        right: 0;
      }

      .icon {
        background-color: #f3f4f5;
        border-radius: 30rpx;
        width: 100rpx;
        height: 100rpx;
        display: flex;
        align-items: center;
        justify-content: center;
        margin-bottom: 20rpx;
        font-size: 50rpx;
      }

      .text {
        font-size: 30rpx;
        color: #1b1b1b;
      }

      .desc {
        font-size: 24rpx;
        color: #999;
        display: flex;
        align-items: center;
        justify-content: center;
      }

      &:active {
        opacity: 0.8;
      }

      &.selected {
        border-color: #BBF7D0;
        background-color: #F0FDF4;

        .icon {
          background-color: #DCFCE7;
        }

        .event {
          color: #005FDE;
        }
      }
    }
  }

  .other-setting {
    padding: 30rpx;

    .item {
      display: flex;
      align-items: center;
      background-color: #fbfcfd;
      border: 2px solid #f1f2f3;
      border-radius: 30rpx;
      padding: 30rpx;
      box-sizing: border-box;

      .icon {
        font-size: 50rpx;
        margin-right: 20rpx;
      }

      .text {
        flex: 1;
        overflow: hidden;
        font-size: 30rpx;
        font-weight: bold;

        .desc {
          font-size: 24rpx;
          color: #999;
          font-weight: normal;
        }
      }

      .unit {
        font-size: 24rpx;
        color: #999;
        margin-left: 10rpx;
      }
    }
  }

  .btn {
    padding: 30rpx;
    border-radius: 30px;
    background-color: #1b1b1b;
    font-size: 30rpx;
    color: #fff;
    text-align: center;
    margin: 60rpx 30rpx;
    margin-bottom: 10rpx;

    &:active {
      opacity: 0.8;
    }

    &.disabled {
      opacity: 0.7;
      pointer-events: none;
    }
  }

  .tip {
    font-size: 26rpx;
    color: #999;
    text-align: center;
    margin-bottom: 120rpx;
  }
}

.cycle-dialog {
  background-color: #fff;
  border-radius: 16rpx;
  text-align: center;
  width: 80vw;

  .title {
    font-weight: bold;
    padding: 30rpx;
    padding-top: 50rpx;
  }

  .content {
    font-size: 30rpx;
    padding: 0 50rpx;
    color: #00000090;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .actions {
    border-top: 1px solid #eeeeee60;
    margin-top: 50rpx;
    display: flex;

    .btn {
      position: relative;
      flex: 1;
      font-size: 30rpx;
      color: #000;
      padding: 30rpx 0;

      &.confirm {
        color: #E3001B;
      }

      &:first-child {
        border-right: 1px solid #eeeeee60;
      }

      &:active {
        opacity: 0.7;
      }
    }
  }
}

@keyframes loading {
  100% {
    transform: rotate(360deg);
  }
}
</style>