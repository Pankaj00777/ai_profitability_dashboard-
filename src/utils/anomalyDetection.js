// Anomaly detection utilities for business data analysis

/**
 * Detect outliers using the Interquartile Range (IQR) method
 * @param {Array} data - Array of numerical values
 * @param {number} multiplier - IQR multiplier (default: 1.5)
 * @returns {Object} Object containing outliers and statistics
 */
export const detectOutliersIQR = (data, multiplier = 1.5) => {
  if (data.length < 4) {
    return { outliers: [], statistics: {}, method: 'IQR' };
  }

  const sortedData = [...data].sort((a, b) => a - b);
  const q1 = calculatePercentile(sortedData, 25);
  const q3 = calculatePercentile(sortedData, 75);
  const iqr = q3 - q1;
  
  const lowerBound = q1 - (multiplier * iqr);
  const upperBound = q3 + (multiplier * iqr);
  
  const outliers = data.filter(value => value < lowerBound || value > upperBound);
  
  return {
    outliers,
    statistics: {
      q1,
      q3,
      iqr,
      lowerBound,
      upperBound,
      mean: calculateMean(data),
      median: calculatePercentile(sortedData, 50),
      standardDeviation: calculateStandardDeviation(data)
    },
    method: 'IQR'
  };
};

/**
 * Detect outliers using Z-score method
 * @param {Array} data - Array of numerical values
 * @param {number} threshold - Z-score threshold (default: 3)
 * @returns {Object} Object containing outliers and statistics
 */
export const detectOutliersZScore = (data, threshold = 3) => {
  if (data.length < 2) {
    return { outliers: [], statistics: {}, method: 'Z-Score' };
  }

  const mean = calculateMean(data);
  const stdDev = calculateStandardDeviation(data);
  
  if (stdDev === 0) {
    return { outliers: [], statistics: { mean, stdDev }, method: 'Z-Score' };
  }
  
  const zScores = data.map(value => (value - mean) / stdDev);
  const outliers = data.filter((value, index) => Math.abs(zScores[index]) > threshold);
  
  return {
    outliers,
    statistics: {
      mean,
      stdDev,
      zScores,
      threshold
    },
    method: 'Z-Score'
  };
};

/**
 * Detect anomalies in time series data using moving average
 * @param {Array} data - Array of time series values
 * @param {number} windowSize - Size of moving average window
 * @param {number} threshold - Threshold for anomaly detection (default: 2)
 * @returns {Object} Object containing anomalies and analysis
 */
export const detectTimeSeriesAnomalies = (data, windowSize, threshold = 2) => {
  if (data.length < windowSize * 2) {
    return { anomalies: [], analysis: {}, method: 'Moving Average' };
  }

  const movingAverages = calculateMovingAverage(data, windowSize);
  const residuals = [];
  
  // Calculate residuals (difference between actual and moving average)
  for (let i = windowSize - 1; i < data.length; i++) {
    residuals.push(data[i] - movingAverages[i - windowSize + 1]);
  }
  
  const residualStdDev = calculateStandardDeviation(residuals);
  const anomalies = [];
  
  for (let i = 0; i < residuals.length; i++) {
    const zScore = Math.abs(residuals[i] / residualStdDev);
    if (zScore > threshold) {
      anomalies.push({
        index: i + windowSize - 1,
        value: data[i + windowSize - 1],
        residual: residuals[i],
        zScore: zScore,
        movingAverage: movingAverages[i]
      });
    }
  }
  
  return {
    anomalies,
    analysis: {
      movingAverages,
      residuals,
      residualStdDev,
      threshold,
      windowSize
    },
    method: 'Moving Average'
  };
};

/**
 * Detect seasonal anomalies using seasonal decomposition
 * @param {Array} data - Array of time series values
 * @param {number} seasonLength - Length of season
 * @param {number} threshold - Threshold for anomaly detection (default: 2)
 * @returns {Object} Object containing seasonal anomalies and analysis
 */
export const detectSeasonalAnomalies = (data, seasonLength, threshold = 2) => {
  if (data.length < seasonLength * 2) {
    return { anomalies: [], analysis: {}, method: 'Seasonal Decomposition' };
  }

  const seasonalPatterns = [];
  const deseasonalized = [];
  
  // Calculate seasonal patterns
  for (let i = 0; i < seasonLength; i++) {
    let sum = 0;
    let count = 0;
    
    for (let j = i; j < data.length; j += seasonLength) {
      sum += data[j];
      count++;
    }
    
    seasonalPatterns.push(sum / count);
  }
  
  // Remove seasonal component
  for (let i = 0; i < data.length; i++) {
    const seasonIndex = i % seasonLength;
    deseasonalized.push(data[i] - seasonalPatterns[seasonIndex]);
  }
  
  // Detect anomalies in deseasonalized data
  const anomalies = [];
  const deseasonalizedStdDev = calculateStandardDeviation(deseasonalized);
  
  for (let i = 0; i < deseasonalized.length; i++) {
    const zScore = Math.abs(deseasonalized[i] / deseasonalizedStdDev);
    if (zScore > threshold) {
      anomalies.push({
        index: i,
        originalValue: data[i],
        deseasonalizedValue: deseasonalized[i],
        seasonalComponent: seasonalPatterns[i % seasonLength],
        zScore: zScore
      });
    }
  }
  
  return {
    anomalies,
    analysis: {
      seasonalPatterns,
      deseasonalized,
      deseasonalizedStdDev,
      threshold,
      seasonLength
    },
    method: 'Seasonal Decomposition'
  };
};

/**
 * Detect trend changes in time series data
 * @param {Array} data - Array of time series values
 * @param {number} windowSize - Size of trend detection window
 * @param {number} sensitivity - Sensitivity for trend change detection (default: 0.1)
 * @returns {Object} Object containing trend changes and analysis
 */
export const detectTrendChanges = (data, windowSize, sensitivity = 0.1) => {
  if (data.length < windowSize * 3) {
    return { trendChanges: [], analysis: {}, method: 'Trend Change Detection' };
  }

  const trends = [];
  const trendChanges = [];
  
  // Calculate rolling trends
  for (let i = windowSize - 1; i < data.length; i++) {
    const window = data.slice(i - windowSize + 1, i + 1);
    const trend = calculateLinearTrend(window);
    trends.push(trend);
  }
  
  // Detect trend changes
  for (let i = 1; i < trends.length; i++) {
    const trendChange = Math.abs(trends[i] - trends[i - 1]);
    const relativeChange = trendChange / Math.abs(trends[i - 1]);
    
    if (relativeChange > sensitivity) {
      trendChanges.push({
        index: i + windowSize - 1,
        previousTrend: trends[i - 1],
        currentTrend: trends[i],
        change: trendChange,
        relativeChange: relativeChange
      });
    }
  }
  
  return {
    trendChanges,
    analysis: {
      trends,
      sensitivity,
      windowSize
    },
    method: 'Trend Change Detection'
  };
};

/**
 * Detect business metric anomalies
 * @param {Object} metrics - Object containing business metrics
 * @param {Object} thresholds - Object containing threshold values
 * @returns {Object} Object containing metric anomalies
 */
export const detectBusinessMetricAnomalies = (metrics, thresholds) => {
  const anomalies = [];
  
  Object.keys(metrics).forEach(metric => {
    const value = metrics[metric];
    const threshold = thresholds[metric];
    
    if (threshold && typeof threshold === 'object') {
      if (threshold.min !== undefined && value < threshold.min) {
        anomalies.push({
          metric,
          value,
          threshold: threshold.min,
          type: 'below_minimum',
          severity: 'high'
        });
      }
      
      if (threshold.max !== undefined && value > threshold.max) {
        anomalies.push({
          metric,
          value,
          threshold: threshold.max,
          type: 'above_maximum',
          severity: 'high'
        });
      }
      
      if (threshold.expected !== undefined) {
        const deviation = Math.abs((value - threshold.expected) / threshold.expected);
        if (deviation > (threshold.tolerance || 0.1)) {
          anomalies.push({
            metric,
            value,
            expected: threshold.expected,
            deviation: deviation,
            type: 'unexpected_value',
            severity: deviation > 0.2 ? 'high' : 'medium'
          });
        }
      }
    }
  });
  
  return {
    anomalies,
    totalAnomalies: anomalies.length,
    highSeverity: anomalies.filter(a => a.severity === 'high').length,
    mediumSeverity: anomalies.filter(a => a.severity === 'medium').length
  };
};

// Helper functions

const calculatePercentile = (sortedData, percentile) => {
  const index = (percentile / 100) * (sortedData.length - 1);
  const lower = Math.floor(index);
  const upper = Math.ceil(index);
  
  if (lower === upper) {
    return sortedData[lower];
  }
  
  const weight = index - lower;
  return sortedData[lower] * (1 - weight) + sortedData[upper] * weight;
};

const calculateMean = (data) => {
  return data.reduce((sum, value) => sum + value, 0) / data.length;
};

const calculateStandardDeviation = (data) => {
  const mean = calculateMean(data);
  const squaredDifferences = data.map(value => Math.pow(value - mean, 2));
  const variance = squaredDifferences.reduce((sum, value) => sum + value, 0) / data.length;
  return Math.sqrt(variance);
};

const calculateMovingAverage = (data, windowSize) => {
  const result = [];
  for (let i = windowSize - 1; i < data.length; i++) {
    const sum = data.slice(i - windowSize + 1, i + 1).reduce((acc, val) => acc + val, 0);
    result.push(sum / windowSize);
  }
  return result;
};

const calculateLinearTrend = (data) => {
  const n = data.length;
  const x = Array.from({ length: n }, (_, i) => i);
  const y = data;
  
  const sumX = x.reduce((acc, val) => acc + val, 0);
  const sumY = y.reduce((acc, val) => acc + val, 0);
  const sumXY = x.reduce((acc, val, i) => acc + val * y[i], 0);
  const sumXX = x.reduce((acc, val) => acc + val * val, 0);
  
  const slope = (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX);
  return slope;
};
