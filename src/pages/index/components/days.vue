<template>
  <div class="publish-count-container">
    <div class="title">{{ selectYear }}年共有 {{ totalCountOfYear }} 次记录
      <div class="year" @click="handleSelectYear">{{ selectYear }}
        <uni-icons type="bottom" color="#333" size="14"></uni-icons>
      </div>
    </div>
    <div class="publish-count">
      <div class="chart">
        <div class="week-chart-container">
          <scroll-view class="week-chart" scroll-x enable-flex :scroll-into-view="'month-' + currentMonth">
            <div class="week-indicate">
              <div class="item">周一</div>
              <div class="item">周四</div>
              <div class="item">周日</div>
            </div>
            <div :class="['week']" :id="'month-' + week[0]?.month"
              v-for="(week, index) in weekListOfYear.filter((item, index) => index <= 17)" @click="handleClick"
              :style="`justify-content: ${index == 0 ? 'flex-end' : 'flex-start'};`">
              <div class="day indicate" v-if="week[0]">
                <span v-if="index == 1 || (index > 0 && weekListOfYear[index - 1][0]?.month != week[0]?.month)">
                  {{ week[0].month }}月
                </span>
              </div>
              <div
                :class="['day', day.date == nextDate && 'next', dataOfDay[day.date] && 'active', new Date(day.date).getMonth() % 2 == 0 && 'stripe']"
                v-for="day in week" @click="jumpDetail(dataOfDay[day.date])">
                <div class="box" :data-date="day.date">
                  {{ new Date(day.date).getDate() }}
                </div>
              </div>
            </div>
          </scroll-view>
        </div>
        <div class="link"></div>
        <div class="week-chart-container">
          <scroll-view class="week-chart" scroll-x enable-flex :scroll-into-view="'month-' + currentMonth">
            <div class="week-indicate">
              <div class="item">周一</div>
              <div class="item">周四</div>
              <div class="item">周日</div>
            </div>
            <div :class="['week']" :id="'month-' + week[0]?.month"
              v-for="(week, index) in weekListOfYear.filter((item, index) => index > 17 & index <= 35)"
              @click="handleClick" :style="`justify-content: ${index == 0 ? 'flex-end' : 'flex-start'};`">
              <div class="day indicate" v-if="week[0]">
                <span v-if="index == 1 || (index > 0 && weekListOfYear[index + 17][0]?.month != week[0]?.month)">
                  {{ week[0].month }}月
                </span>
              </div>
              <div
                :class="['day', day.date == nextDate && 'next', dataOfDay[day.date] && 'active', new Date(day.date).getMonth() % 2 == 0 && 'stripe']"
                v-for="day in week" @click="jumpDetail(dataOfDay[day.date])">
                <div class="box" :data-date="day.date">
                  {{ new Date(day.date).getDate() }}
                </div>
              </div>
            </div>
          </scroll-view>
        </div>
        <div class="link"></div>
        <div class="week-chart-container">
          <scroll-view class="week-chart" scroll-x enable-flex :scroll-into-view="'month-' + currentMonth">
            <div class="week-indicate">
              <div class="item">周一</div>
              <div class="item">周四</div>
              <div class="item">周日</div>
            </div>
            <div :class="['week']" :id="'month-' + week[0]?.month"
              v-for="(week, index) in weekListOfYear.filter((item, index) => index > 35)" @click="handleClick"
              :style="`justify-content: ${index == 0 ? 'flex-end' : 'flex-start'};`">
              <div class="day indicate" v-if="week[0]">
                <span v-if="(index > 0 && weekListOfYear[index + 35][0]?.month != week[0]?.month)">
                  {{ week[0].month }}月
                </span>
              </div>
              <div
                :class="['day', day.date == nextDate && 'next', dataOfDay[day.date] && 'active', new Date(day.date).getMonth() % 2 == 0 && 'stripe']"
                v-for="day in week" @click="jumpDetail(dataOfDay[day.date])">
                <div class="box" :data-date="day.date">
                  {{ new Date(day.date).getDate() }}
                </div>
              </div>
            </div>
          </scroll-view>
        </div>
      </div>
      <!-- <div class="years">
        <div :class="['year', selectYear == year && 'active']" @click="selectYear = year" v-for="year in yearList">
          {{ year }}
        </div>
      </div> -->
    </div>
  </div>
</template>
<script setup>
import { ref, computed, watch } from 'vue'

const props = defineProps({
  data: Array,
  nextDate: String
})

const currentMonth = new Date().getMonth()
let selectYear = ref()
selectYear.value = new Date().getFullYear()

let totalCountOfYear = computed(() => {
  let t = 0
  Object.keys(dataOfDay.value).forEach(date => {
    if (date.includes(selectYear.value)) {
      t++
    }
  })
  return t
})

let yearList = computed(() => {
  let t = []
  let date = new Date()
  for (let i = 0; i <= date.getFullYear() - 2025; i++) {
    t.push(2025 + i)
  }
  return t.reverse()
})

let weekListOfYear = computed(() => {
  let t = []
  let firstDay = new Date(`${selectYear.value}/1/1`)
  let totalDayNum = 0
  for (let i = 1; i <= 12; i++) {
    totalDayNum += getDateLengthOfMonth(selectYear.value, i)
  }
  let week = []
  for (let i = 0; i < totalDayNum; i++) {
    let date = new Date(firstDay.getTime() + i * 86400000)
    week.push({
      date: date.format('yyyy/MM/dd'),
      month: date.getMonth() + 1,
      week: date.getDay()
    })
    if (date.getDay() == 0) {
      t.push(week)
      week = []
    }
  }
  t.push(week)
  // console.log(t)
  return t
})

function handleSelectYear() {
  uni.showActionSheet({
    itemList: yearList.value.map(item => item + ''),
    success: (res) => {
      selectYear.value = yearList.value[res.tapIndex]
    }
  })
}

function getDateLengthOfMonth(year, month) {
  let date = new Date(year, month, 0)
  return date.getDate()
}

const dataOfDay = computed(() => {
  let t = {}
  props.data.forEach((element) => {
    t[new Date(element.date).format('yyyy/MM/dd')] = element
  });
  return t
})

function jumpDetail(data) {
  // if (data?.id) {
  //   uni.navigateTo({
  //     url: `/pages/index/process?id=${data.id}`
  //   })
  // }
}

</script>
<style lang="scss" scoped>
.publish-count-container {
  position: relative;
  z-index: 1;
  // background-color: #fff
  border: 1px solid #ffffff20;
  border-radius: 20rpx;
}

.title {
  font-size: 12px;
  padding: 15px 0;
  padding-bottom: 20rpx;
  display: flex;
  justify-content: space-between;
  align-items: center;
  color: #1b1b1b;

  .year {
    background-color: rgba(0, 0, 0, 0.1);
    padding: 15rpx 30rpx;
    border-radius: 20rpx;

    &:active {
      opacity: 0.8;
    }
  }

}

.publish-count {
  display: flex;
  box-sizing: border-box;
  color: #1b1b1b;


  .week-indicate {
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    font-size: 10px;
    margin-right: 5px;
    padding-top: 46rpx;
    padding-bottom: 6rpx;
    white-space: nowrap;
  }

  .chart {
    width: 100%;
    flex: 1;
    // overflow: hidden;
    // display: flex;
    border-radius: 5px;
    padding-bottom: 20rpx;
    justify-content: center;
    box-sizing: border-box;

    .week-chart-container {
      position: relative;
      padding-bottom: 10rpx;
      border-right: 1px solid #fff;
      border-top-right-radius: 30rpx;
      border-bottom-right-radius: 30rpx;
      background: linear-gradient(to right, transparent 50%, #fff);

      .week-chart {
        position: relative;
        display: flex;
        width: 100%;
        height: 280rpx;
      }

      &:first-child {
        border-top: 1px solid #fff;
        border-bottom: none;
      }

      &:last-child {
        border-bottom: 1px solid #fff;
      }
    }

    .link {
      position: relative;
      left: 0;
      height: 30rpx;
      width: calc(100% - 30rpx);
      border: 1px solid #fff;
      border-right: none;
      border-radius: 30rpx;
      border-top-right-radius: 0;
      border-bottom-right-radius: 0;
      background: linear-gradient(to right, #fff 10%, rgba(255, 255, 255, 0.2));
    }

    .week {
      display: flex;
      flex-direction: column;

      .day {
        position: relative;
        width: 32rpx;
        height: 32rpx;
        padding: 2rpx;

        &.stripe {
          .box {
            border-radius: 50%;
          }
        }

        .box {
          position: relative;
          z-index: 1;
          width: 100%;
          height: 100%;
          background-color: #00000010;
          border-radius: 50%;
          font-size: 14rpx;
          display: flex;
          align-items: center;
          justify-content: center;
          overflow: hidden;
          box-sizing: border-box;
        }

        &.indicate {
          position: relative;
          background-color: transparent;
          font-size: 20rpx;
          margin-top: 10rpx;
          text-align: center;
          white-space: nowrap;
        }

        &.active {
          .box {
            background-color: #1b1b1b;
            color: #fff;
          }
        }

        &.next {
          .box {
            background-color: transparent;
            border: 1px solid #1b1b1b;
            color: #1b1b1b;
          }
        }
      }
    }
  }
}
</style>