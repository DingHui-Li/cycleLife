export function getCycleStatus(cycleData) {
  let cycle = cycleData.cycle
  let next = ''
  let prev = ''
  let status = ''
  if (cycleData.record?.length) {
    next = new Date(cycleData.record[0].date + cycle * 86400000).format('yyyy/MM/dd')
    prev = new Date(cycleData.record[0].date).format('yyyy/MM/dd')
    if (prev == new Date().format('yyyy/MM/dd')) {
      status = '已记录'
    }
  } else {
    status = '待记录'
  }
  if (cycleData.autoCycle) {
    if (cycleData.record?.length > 1) {
      const predictor = new CyclePredictor(cycleData.record.map(item => new Date(item.date)));
      const result = predictor.predict(cycleData.event);
      next = result.prediction.format('yyyy/MM/dd')
      console.log('预测下次时间:', result.prediction.toLocaleDateString());
      console.log('置信度:', result.confidence + '%');
      console.log('使用模型:', result.model);
      console.log('特征值:', result.features);
    }
  }

  let nextToNow = 0
  let prevToNow = 0
  if (next) {
    nextToNow = Math.floor((new Date(next).setHours(0, 0, 0, 0) - new Date().setHours(0, 0, 0, 0)) / 86400000)
    prevToNow = Math.floor((new Date().setHours(0, 0, 0, 0) - new Date(prev).setHours(0, 0, 0, 0)) / 86400000)
    let date1 = new Date(next).setHours(0, 0, 0, 0)
    let now = new Date().getTime()
    if (now >= date1 && status != '已记录') {
      status = '待记录'
    }
  }

  return {
    status,//待记录
    next,//下一次
    nextToNow,//下一次距今天的天数
    prev,//上一次
    prevToNow,//上一次距今天的天数
  }
}

/**
 * 周期预测引擎
 */
class CyclePredictor {
  /**
   * 初始化预测器
   * @param {Array} records - 历史记录数组 (Date 对象或时间戳)
   */
  constructor(records = []) {
    this.records = this._preprocessRecords(records);
  }

  /**
   * 数据预处理
   * @private
   */
  _preprocessRecords(records) {
    // 1. 转换为Date对象并排序
    const sorted = records
      .map(r => r instanceof Date ? r : new Date(r))
      .sort((a, b) => a - b);

    // 2. 计算间隔天数
    const intervals = [];
    for (let i = 1; i < sorted.length; i++) {
      const diff = (sorted[i] - sorted[i - 1]) / (1000 * 60 * 60 * 24);
      intervals.push(diff);
    }

    // 3. 异常值处理 (IQR方法)
    if (intervals.length >= 4) {
      const q1 = this._quantile(intervals, 0.25);
      const q3 = this._quantile(intervals, 0.75);
      const iqr = q3 - q1;
      const lowerBound = q1 - 1.5 * iqr;
      const upperBound = q3 + 1.5 * iqr;

      return sorted.filter((date, i) => {
        if (i === 0) return true;
        const interval = (date - sorted[i - 1]) / (1000 * 60 * 60 * 24);
        return interval >= lowerBound && interval <= upperBound;
      });
    }

    return sorted;
  }

  /**
   * 计算分位数
   * @private
   */
  _quantile(arr, q) {
    const sorted = [...arr].sort((a, b) => a - b);
    const pos = (sorted.length - 1) * q;
    const base = Math.floor(pos);
    const rest = pos - base;

    if (sorted[base + 1] !== undefined) {
      return sorted[base] + rest * (sorted[base + 1] - sorted[base]);
    } else {
      return sorted[base];
    }
  }

  /**
   * 计算特征值
   * @private
   */
  _calculateFeatures() {
    if (this.records.length < 2) return null;

    // 计算间隔天数
    const intervals = [];
    for (let i = 1; i < this.records.length; i++) {
      const diff = (this.records[i] - this.records[i - 1]) / (1000 * 60 * 60 * 24);
      intervals.push(diff);
    }

    // 基础特征
    const mean = intervals.reduce((sum, val) => sum + val, 0) / intervals.length;
    const variance = intervals.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / intervals.length;
    const stdDev = Math.sqrt(variance);
    const cv = (stdDev / mean) * 100; // 变异系数

    // 趋势特征 (最近3次移动平均)
    let trend = 0;
    if (intervals.length >= 3) {
      const lastThree = intervals.slice(-3);
      const prevThree = intervals.slice(-6, -3);
      if (prevThree.length === 3) {
        const lastAvg = lastThree.reduce((s, v) => s + v, 0) / 3;
        const prevAvg = prevThree.reduce((s, v) => s + v, 0) / 3;
        trend = lastAvg - prevAvg;
      }
    }

    return {
      mean,
      stdDev,
      cv,
      lastInterval: intervals[intervals.length - 1],
      trend,
      intervalCount: intervals.length
    };
  }

  /**
   * 加权平均预测法
   * @private
   */
  _weightedAveragePredict() {
    if (this.records.length < 2) return null;

    const intervals = [];
    const weights = [];

    // 计算所有间隔
    for (let i = 1; i < this.records.length; i++) {
      const diff = (this.records[i] - this.records[i - 1]) / (1000 * 60 * 60 * 24);
      intervals.push(diff);

      // 指数衰减权重：最近记录权重最高
      const weight = Math.pow(0.8, this.records.length - i - 1);
      weights.push(weight);
    }

    // 加权平均计算
    const totalWeight = weights.reduce((sum, w) => sum + w, 0);
    let weightedSum = 0;

    for (let i = 0; i < intervals.length; i++) {
      weightedSum += intervals[i] * weights[i];
    }

    const avgInterval = Math.ceil(weightedSum / totalWeight);
    const lastDate = this.records[this.records.length - 1];

    return new Date(lastDate.getTime() + avgInterval * 24 * 60 * 60 * 1000);
  }

  /**
   * 线性回归预测法
   * @private
   */
  _linearRegressionPredict() {
    if (this.records.length < 3) return this._weightedAveragePredict();

    // 准备数据：x = 事件序号, y = 日期时间戳
    const x = [];
    const y = [];

    for (let i = 0; i < this.records.length; i++) {
      x.push(i);
      y.push(this.records[i].getTime());
    }

    // 计算回归系数
    const n = x.length;
    const sumX = x.reduce((s, v) => s + v, 0);
    const sumY = y.reduce((s, v) => s + v, 0);
    const sumXY = x.reduce((s, v, i) => s + v * y[i], 0);
    const sumX2 = x.reduce((s, v) => s + v * v, 0);

    const slope = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX);
    const intercept = (sumY - slope * sumX) / n;

    // 预测下一个点
    const nextX = n;
    const nextY = slope * nextX + intercept;

    return new Date(nextY);
  }

  /**
   * 指数平滑预测法 (Holt-Winters 简化版)
   * @private
   */
  _exponentialSmoothingPredict() {
    if (this.records.length < 4) return this._weightedAveragePredict();

    // 转换为连续时间序列
    const minTime = this.records[0].getTime();
    const series = this.records.map(date => (date - minTime) / (1000 * 60 * 60 * 24));

    // 指数平滑参数
    const alpha = 0.7; // 平滑因子
    let level = series[0];
    let trend = series[1] - series[0];

    // 执行平滑
    for (let i = 1; i < series.length; i++) {
      const prevLevel = level;
      level = alpha * series[i] + (1 - alpha) * (level + trend);
      trend = 0.5 * (level - prevLevel) + 0.5 * trend;
    }

    // 预测下一个值
    const forecast = level + trend;
    const nextDate = minTime + forecast * 24 * 60 * 60 * 1000;

    return new Date(nextDate);
  }

  /**
   * 主预测函数
   * @param {string} eventType - 事件类型
   * @param {Date} lastDate - 最后记录日期
   * @returns {Object} { prediction, confidence, model }
   */
  predict(eventType, lastDate = null) {
    if (!lastDate) {
      lastDate = this.records[this.records.length - 1];
    }

    // 如果没有足够数据
    if (this.records.length < 2) {
      return {
        prediction: null,
        confidence: 0,
        model: 'insufficient_data',
        message: '需要至少2条历史记录才能预测'
      };
    }

    // 计算特征值
    const features = this._calculateFeatures();

    // 选择预测模型
    let prediction;
    let model;

    // 1. 高规律性事件使用加权平均
    if (features.cv < 15) {
      prediction = this._weightedAveragePredict();
      model = 'weighted_average';
    }
    // 2. 有明显趋势时使用线性回归
    else if (Math.abs(features.trend) > features.mean * 0.1) {
      prediction = this._linearRegressionPredict();
      model = 'linear_regression';
    }
    // 3. 其他情况使用指数平滑
    else {
      prediction = this._exponentialSmoothingPredict();
      model = 'exponential_smoothing';
    }

    // 应用季节性调整
    const adjustedPrediction = this._seasonalAdjustment(prediction, eventType);

    // 计算置信度 (0-100)
    const confidence = this._calculateConfidence(features);

    return {
      prediction: adjustedPrediction,
      confidence: Math.round(confidence),
      model,
      features
    };
  }

  /**
   * 季节性调整
   * @private
   */
  _seasonalAdjustment(date, eventType) {
    if (!date) return date;

    const month = date.getMonth() + 1; // 1-12

    switch (eventType) {
      case '宠物驱虫':
        // 夏季（6-8月）提前1周
        if (month >= 6 && month <= 8) {
          return new Date(date.getTime() - 7 * 24 * 60 * 60 * 1000);
        }
        // 冬季（12-2月）延后1周
        else if (month === 12 || month <= 2) {
          return new Date(date.getTime() + 7 * 24 * 60 * 60 * 1000);
        }
        break;

      case '车辆保养':
        // 冬季前加强保养 (10月提前2周)
        if (month === 10) {
          return new Date(date.getTime() - 14 * 24 * 60 * 60 * 1000);
        }
        break;

      case '理发':
        // 夏季（6-8月）缩短周期10%
        if (month >= 6 && month <= 8) {
          const adjustment = 0.9; // 提前10%
          const lastDate = this.records[this.records.length - 1];
          const diff = date - lastDate;
          return new Date(lastDate.getTime() + diff * adjustment);
        }
        break;
    }

    return date;
  }

  /**
   * 计算预测置信度
   * @private
   */
  _calculateConfidence(features) {
    // 基础置信度 (基于数据量)
    let confidence = Math.min(100, 30 + features.intervalCount * 10);

    // 根据变异系数调整
    if (features.cv < 10) {
      confidence += 30;
    } else if (features.cv < 20) {
      confidence += 15;
    } else if (features.cv < 30) {
      confidence += 5;
    }

    // 根据趋势稳定性调整
    if (Math.abs(features.trend) < features.mean * 0.05) {
      confidence += 15;
    } else if (Math.abs(features.trend) < features.mean * 0.1) {
      confidence += 5;
    }

    return Math.min(95, confidence); // 最大95%，避免过度自信
  }
}

//======================================================================================================

//计算整体准时率和每个记录的偏差率
export function calculatePunctuality(events, toleranceDays) {
  // 验证输入
  if (!Array.isArray(events)) throw new Error('输入必须是事件数组');
  if (events.length === 0) throw new Error('事件列表不能为空');
  if (typeof toleranceDays !== 'number' || toleranceDays < 0)
    throw new Error('容忍期必须是非负数');

  // 解析日期函数
  const parseDate = dateStr => {
    return new Date(dateStr);
  };

  // 计算日期差（天数）
  const dateDiff = (date1, date2) => {
    const diffTime = date2.getTime() - date1.getTime();
    return Math.round(diffTime / (1000 * 60 * 60 * 24));
  };

  // 处理每个事件
  let onTimeCount = 0;
  const trend = [];

  for (const event of events) {
    const actualDate = parseDate(event.date);
    const expectedDate = parseDate(event.expectedDate || event.date);

    // 计算原始偏差（实际日期 - 预期日期）
    const deviation = dateDiff(expectedDate, actualDate);

    // 计算归一化偏差率 [-1, 1]
    let normalizedDeviationRate;
    if (toleranceDays > 0) {
      // 在容忍期内：线性映射 [-toleranceDays, toleranceDays] -> [-1, 1]
      // 超出容忍期：限制在 [-1, 1] 边界
      normalizedDeviationRate = Math.max(-1, Math.min(1, deviation / toleranceDays));
    } else {
      // 容忍期为0的特殊情况
      normalizedDeviationRate = deviation === 0 ? 0 : (deviation < 0 ? -1 : 1);
    }

    // 判断准时状态
    let status;
    if (Math.abs(deviation) <= toleranceDays) {
      status = 'on-time';
      onTimeCount++;
    } else if (deviation < 0) {
      status = 'early';
    } else {
      status = 'late';
    }

    // trend.push({
    //   date: actualDate.getTime(),
    //   normalizedDeviationRate,
    //   status
    // });
  }

  // 计算准时率（百分比）
  const rate = Math.round((onTimeCount / events.length) * 1000) / 10;

  return { rate };
}

//=============================================================================================

//计算平均周期天数和周期趋势
export function calculateAverageCycle(records) {
  const dates = records.map(item => new Date(item.date)).sort((a, b) => a - b)
  // 检查输入有效性
  if (!Array.isArray(dates) || dates.length < 2) {
    throw new Error('至少需要两个日期才能计算周期');
  }

  // 计算每个周期长度
  const cycleLengths = [];
  for (let i = 0; i < dates.length - 1; i++) {
    const start = dates[i];
    const end = dates[i + 1];

    // 检查日期顺序
    if (end < start) {
      throw new Error(`日期顺序错误: ${dates[i + 1]} 早于 ${dates[i]}`);
    }

    // 计算天数差 (忽略时间部分)
    const diffTime = end - start;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    cycleLengths.push(diffDays);
  }

  // 计算平均值
  const sum = cycleLengths.reduce((acc, curr) => acc + curr, 0);
  const average = Math.round((sum / cycleLengths.length) * 10) / 10; // 保留一位小数

  // 计算周期趋势（与平均值的偏差）
  const trend = cycleLengths.map(length => {
    const deviation = length - average;
    return {
      length,
      deviation: deviation < 0 ? Math.floor(deviation) : Math.ceil(deviation),
    };
  });

  return {
    avg: average,
    trend,
  };
}