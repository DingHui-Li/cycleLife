<template>
  <div :class="['tip-card-container', loading && 'loading']">
    <div class="bg-gradient" v-show="loading"></div>
    <div class="tip-card">
      <div class="bg">
        <div class="halo-core">
        </div>
      </div>
      <div class="title">根据最近50次记录分析:</div>
      <div v-if="data.record?.length > 0">
        <div class="item">
          <div class="label">📊 整体表现</div>
          <div class="value">{{ analyzeResult.overall || '...' }}</div>
        </div>
        <div class="item">
          <div class="label">📈 近期趋势</div>
          <div class="value">{{ analyzeResult.trends || '...' }}</div>
        </div>
        <div class="item">
          <div class="label">⚠️ 主要问题</div>
          <div class="value">{{ analyzeResult.question || '...' }}</div>
        </div>
        <div class="item">
          <div class="label">💡 改进建议</div>
          <div class="value">{{ analyzeResult.suggest || '...' }}</div>
        </div>
        <div class="footer" v-if="loading">
          <span>分析中，请稍后...</span>
        </div>
      </div>
      <div class="empty" v-else>等待数据中</div>
    </div>
  </div>
</template>
<script setup>
import { ref, watch } from 'vue'
import { aiConfig } from '@/store/sys'

const props = defineProps({
  data: Object
})

const analyzeResult = ref({})
let loading = ref(false)

watch(() => props.data, () => {
  getAIAnalyze()
}, { deep: true })

function getAIAnalyze() {
  if (loading.value) return;
  let cycleData = JSON.parse(JSON.stringify(props.data))
  if (!props.data.event || !props.data.record?.length) return;
  cycleData['周期'] = cycleData.cycle + '天'
  cycleData['智能预测'] = cycleData.autoCycle
  cycleData['容忍期'] = cycleData.tolerance + '天'
  delete cycleData.cycle
  delete cycleData.autoCycle
  delete cycleData.tolerance
  delete cycleData.statusInfo
  delete cycleData.icon

  let cache = uni.getStorageSync(`${cycleData.event}-analyze-result`)

  cycleData.record = cycleData.record.slice(0, 50).sort((a, b) => a.date - b.date).map(item => {
    item.date = new Date(item.date).format('yyyy/MM/dd hh:mm')
    item.expectedDate = new Date(item.expectedDate).format('yyyy/MM/dd')
    delete item.expectedDate
    item['消耗'] = {
      "时间": item.consume.time + '分钟',
      "金钱": item.consume.money + '元',
    }
    delete item.consume
    return item
  })

  if (cache?.up2date && new Date(cache?.up2date).format('yyyy/MM/dd hh:mm') == new Date(props.data.record[0].date).format('yyyy/MM/dd hh:mm') && cache.result && cache.result?.overall != '整体表现') {
    analyzeResult.value = cache.result
    return
  }

  loading.value = true
  uni.request({
    url: aiConfig.baseUrl,
    method: 'POST',
    data: {
      messages: [
        {
          "role": "user",
          "content": `
              [任务]
              你是一个时间管理大师，擅长用专业严谨摆出数据的风格进行回答；
              根据以下用户的周期记录数据,进行分析;

              [要求]
              分析时注意结合事件类型,季节性关联,记录异常,容忍期等因素;

              [系统信息]
              当前时间：${new Date().format('yyyy/MM/dd hh:mm')};

              [输入数据]
              ${JSON.stringify(cycleData)}

              [输出规范]
              严格按照以下json格式输出,不要输出任何多余内容，仅输出json格式数据，不要输出任何注释,示例:
              {
                "overall":"整体表现",
                "trends": "近期趋势",
                "question":"主要问题",
                "suggest":"改进建议"
              }
              `
        }
      ],
      model: "zai-org/GLM-4.5-Air" || aiConfig.model,
    },
    header: {
      'Authorization': 'Bearer ' + aiConfig.key,
      'Content-Type': 'application/json'
    },
    timeout: 60000 * 5,
    success: res => {
      try {
        let jsonStr = res.data.choices[0].message.content.replace('```json', '').replace('```', '')
        let jsonObj = JSON.parse(jsonStr)
        console.log(jsonObj)
        analyzeResult.value = jsonObj
        uni.setStorageSync(`${cycleData.event}-analyze-result`, {
          up2date: new Date(props.data.record[0].date).format('yyyy/MM/dd hh:mm'),
          result: jsonObj
        })
      } catch (err) {
        console.log(err)
      }
    },
    fail: (err) => {
      console.error('Deepseek分析失败:', err)
    },
    complete: () => {
      loading.value = false
    }
  })
}
</script>
<style lang="scss" scoped>
.tip-card-container {
  position: relative;
  padding: 0;
  overflow: hidden;
  margin-top: 30rpx;
  border-radius: 30rpx;
  transition: all .3s;

  &.loading {
    padding: 10rpx;
  }
}

.tip-card {
  position: relative;
  z-index: 1;
  padding: 30rpx;
  border-radius: 30rpx;
  overflow: hidden;
  background-color: #fff;

  .empty {
    text-align: center;
    font-size: 30rpx;
    font-weight: bold;
    color: #999;
    padding: 60rpx 0;
    opacity: 0.5;
  }

  .bg {
    position: absolute;
    z-index: -1;
    top: 0;
    left: 0;
    width: 100%;
    aspect-ratio: 1;
    background-color: #fff;

    &::after {
      content: "";
      position: absolute;
      width: 100%;
      height: 100%;
      background-color: rgba(255, 255, 255, 0.5);
      filter: blur(10px);
    }

    .halo-core {
      position: absolute;
      top: 0;
      left: p;
      width: 100%;
      height: 100%;
      border-radius: 50%;
      min-width: 150rpx;
      min-height: 150rpx;
      background: radial-gradient(circle at 50% 50%, #4361ee90 0%, transparent 70%);
      border-radius: 50%;
      transform: translate(-50%, -50%);
      pointer-events: none;
    }
  }

  .title {
    font-size: 40rpx;
    font-weight: bold;
    margin-bottom: 30rpx;
    color: #1b1b1b;
  }

  .item {
    margin-bottom: 30rpx;

    .label {
      font-size: 28rpx;
      color: #777;
      margin-bottom: 5rpx;
    }

    .value {
      font-size: 30rpx;
      color: #000;
    }
  }

  .footer {
    text-align: right;
    padding-top: 30rpx;
    border-top: 1px solid #eeeeee80;
    font-size: 24rpx;
    font-weight: normal;
    color: #999;
  }
}

.bg-gradient {
  position: absolute;
  top: 0;
  left: 0;
  overflow: hidden;
  border-radius: 13px;
  inset: -7px;
  z-index: 0;
  opacity: 0.3;
  transition: all 0.5s linear;
  filter: blur(10px);
  transform: scale(2);
}

.bg-gradient::before {
  content: "";
  position: absolute;
  inset: -4px;
  margin: auto;
  aspect-ratio: 1;
  background-image: linear-gradient(90deg,
      #0d3fe4,
      #ff52e2,
      #fd4845,
      #f7d35b,
      #50f77d,
      #25e1e4);
  animation: spin 2s linear infinite;
}

@keyframes spin {
  0% {
    transform: rotate(0deg);
  }

  100% {
    transform: rotate(360deg);
  }
}
</style>