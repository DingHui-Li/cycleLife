<template>
  <div class="deviation-chart">
    <div class="title">
      记录偏差率
    </div>
    <div class="card">
      <qiun-data-charts type="line" :opts="opts" :chartData="chartData" />
    </div>
  </div>
</template>
<script setup>
import { ref, computed } from 'vue'
import qiunDataCharts from '../../../components/qiun-data-charts/qiun-data-charts.vue'

const props = defineProps({
  trend: Array
})

let chartData = computed(() => {
  console.log(props.trend)
  return {
    series: [
      {
        name: "偏差率",
        linearColor: [
          [
            0,
            "#1890FF"
          ],
          [
            0.25,
            "#00B5FF"
          ],
          [
            0.5,
            "#00D1ED"
          ],
          [
            0.75,
            "#00E6BB"
          ],
          [
            1,
            "#90F489"
          ]
        ],
        data: props.trend.map(item => item.normalizedDeviationRate)
      }]
  }
})
let opts = {
  color: ["#1890FF", "#91CB74", "#FAC858", "#EE6666", "#73C0DE", "#3CA272", "#FC8452", "#9A60B4", "#ea7ccc"],
  padding: [10, 20, 0, 0],
  dataLabel: false,
  dataPointShape: false,
  enableScroll: false,
  enableMarkLine: true,
  legend: {
    show: false
  },
  xAxis: {
    axisLine: false,
    disableGrid: false,
    gridType: "dash",
    dashLength: 1,
    fontSize: 1,
    fontColor: "#ffffff"
  },
  yAxis: {
    axisLine: false,
    disableGrid: false,
    gridType: "dash",
    dashLength: 1,
    data: [
      {
        min: -1,
        max: 1
      }
    ]
  },
  extra: {
    line: {
      type: "curve",
      width: 2,
      activeType: "hollow",
      linearType: "custom"
    },
    markLine: {
      data: [{ value: 0, lineColor: "#000000" }]
    }
  }
}

</script>
<style lang="scss" scoped>
.deviation-chart {
  position: relative;
  width: 100%;

  .title {
    font-size: 40rpx;
    font-weight: bold;
    color: #1b1b1b;
    margin-top: 30rpx;
    margin-bottom: 30rpx;
  }

  .card {
    border-radius: 30rpx;
    background: linear-gradient(45deg, #ffffff50, #fff);
    height: 500rpx;
    padding-top: 30rpx;
  }
}
</style>