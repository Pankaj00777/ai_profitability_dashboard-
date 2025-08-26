// Utility functions for formatting data in the dashboard

/**
 * Format currency values
 * @param {number} value - Numeric value to format
 * @param {string} currency - Currency code (default: 'USD')
 * @param {string} locale - Locale for formatting (default: 'en-US')
 * @returns {string} Formatted currency string
 */
export const formatCurrency = (value, currency = 'USD', locale = 'en-US') => {
  if (value === null || value === undefined || isNaN(value)) {
    return 'N/A';
  }

  try {
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency: currency,
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    }).format(value);
  } catch (error) {
    // Fallback formatting
    return `${currency} ${value.toLocaleString(locale)}`;
  }
};

/**
 * Format large numbers with abbreviations (K, M, B)
 * @param {number} value - Numeric value to format
 * @param {number} decimals - Number of decimal places (default: 1)
 * @returns {string} Formatted number string
 */
export const formatLargeNumber = (value, decimals = 1) => {
  if (value === null || value === undefined || isNaN(value)) {
    return 'N/A';
  }

  const absValue = Math.abs(value);
  const sign = value < 0 ? '-' : '';

  if (absValue >= 1e12) {
    return `${sign}${(absValue / 1e12).toFixed(decimals)}T`;
  } else if (absValue >= 1e9) {
    return `${sign}${(absValue / 1e9).toFixed(decimals)}B`;
  } else if (absValue >= 1e6) {
    return `${sign}${(absValue / 1e6).toFixed(decimals)}M`;
  } else if (absValue >= 1e3) {
    return `${sign}${(absValue / 1e3).toFixed(decimals)}K`;
  } else {
    return value.toString();
  }
};

/**
 * Format percentage values
 * @param {number} value - Numeric value to format (0-1 or 0-100)
 * @param {number} decimals - Number of decimal places (default: 1)
 * @param {boolean} isDecimal - Whether the input is already a decimal (default: false)
 * @returns {string} Formatted percentage string
 */
export const formatPercentage = (value, decimals = 1, isDecimal = false) => {
  if (value === null || value === undefined || isNaN(value)) {
    return 'N/A';
  }

  const percentageValue = isDecimal ? value * 100 : value;
  return `${percentageValue.toFixed(decimals)}%`;
};

/**
 * Format date values
 * @param {Date|string|number} date - Date to format
 * @param {string} format - Format style ('short', 'long', 'relative', 'custom')
 * @param {string} locale - Locale for formatting (default: 'en-US')
 * @returns {string} Formatted date string
 */
export const formatDate = (date, format = 'short', locale = 'en-US') => {
  if (!date) return 'N/A';

  try {
    const dateObj = new Date(date);
    
    if (isNaN(dateObj.getTime())) {
      return 'Invalid Date';
    }

    switch (format) {
      case 'short':
        return dateObj.toLocaleDateString(locale, {
          month: 'short',
          day: 'numeric',
          year: 'numeric'
        });
      
      case 'long':
        return dateObj.toLocaleDateString(locale, {
          weekday: 'long',
          year: 'numeric',
          month: 'long',
          day: 'numeric'
        });
      
      case 'relative':
        return formatRelativeDate(dateObj);
      
      case 'custom':
        return dateObj.toLocaleDateString(locale);
      
      default:
        return dateObj.toLocaleDateString(locale);
    }
  } catch (error) {
    return 'Invalid Date';
  }
};

/**
 * Format time values
 * @param {Date|string|number} time - Time to format
 * @param {boolean} includeSeconds - Whether to include seconds (default: false)
 * @param {string} locale - Locale for formatting (default: 'en-US')
 * @returns {string} Formatted time string
 */
export const formatTime = (time, includeSeconds = false, locale = 'en-US') => {
  if (!time) return 'N/A';

  try {
    const timeObj = new Date(time);
    
    if (isNaN(timeObj.getTime())) {
      return 'Invalid Time';
    }

    return timeObj.toLocaleTimeString(locale, {
      hour: '2-digit',
      minute: '2-digit',
      second: includeSeconds ? '2-digit' : undefined,
      hour12: true
    });
  } catch (error) {
    return 'Invalid Time';
  }
};

/**
 * Format file sizes
 * @param {number} bytes - Size in bytes
 * @param {number} decimals - Number of decimal places (default: 2)
 * @returns {string} Formatted file size string
 */
export const formatFileSize = (bytes, decimals = 2) => {
  if (bytes === 0) return '0 Bytes';

  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB', 'PB', 'EB', 'ZB', 'YB'];

  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
};

/**
 * Format phone numbers
 * @param {string} phoneNumber - Phone number string
 * @param {string} format - Format style ('US', 'international', 'simple')
 * @returns {string} Formatted phone number string
 */
export const formatPhoneNumber = (phoneNumber, format = 'US') => {
  if (!phoneNumber) return 'N/A';

  // Remove all non-digit characters
  const cleaned = phoneNumber.replace(/\D/g, '');

  if (cleaned.length === 0) return 'N/A';

  switch (format) {
    case 'US':
      if (cleaned.length === 10) {
        return `(${cleaned.slice(0, 3)}) ${cleaned.slice(3, 6)}-${cleaned.slice(6)}`;
      } else if (cleaned.length === 11 && cleaned[0] === '1') {
        return `+1 (${cleaned.slice(1, 4)}) ${cleaned.slice(4, 7)}-${cleaned.slice(7)}`;
      }
      break;
    
    case 'international':
      if (cleaned.length === 10) {
        return `+1 ${cleaned.slice(0, 3)} ${cleaned.slice(3, 6)} ${cleaned.slice(6)}`;
      } else if (cleaned.length === 11 && cleaned[0] === '1') {
        return `+${cleaned.slice(0, 1)} ${cleaned.slice(1, 4)} ${cleaned.slice(4, 7)} ${cleaned.slice(7)}`;
      }
      break;
    
    case 'simple':
      if (cleaned.length === 10) {
        return `${cleaned.slice(0, 3)}-${cleaned.slice(3, 6)}-${cleaned.slice(6)}`;
      }
      break;
  }

  // Return cleaned number if no format matches
  return cleaned;
};

/**
 * Format credit card numbers (masked)
 * @param {string} cardNumber - Credit card number
 * @param {boolean} showLastFour - Whether to show last 4 digits (default: true)
 * @returns {string} Formatted credit card string
 */
export const formatCreditCard = (cardNumber, showLastFour = true) => {
  if (!cardNumber) return 'N/A';

  const cleaned = cardNumber.replace(/\D/g, '');
  
  if (cleaned.length < 4) return 'Invalid Card';

  if (showLastFour) {
    const lastFour = cleaned.slice(-4);
    const masked = '*'.repeat(cleaned.length - 4);
    return `${masked}${lastFour}`;
  } else {
    return '*'.repeat(cleaned.length);
  }
};

/**
 * Format social security numbers (masked)
 * @param {string} ssn - Social security number
 * @param {boolean} showLastFour - Whether to show last 4 digits (default: false)
 * @returns {string} Formatted SSN string
 */
export const formatSSN = (ssn, showLastFour = false) => {
  if (!ssn) return 'N/A';

  const cleaned = ssn.replace(/\D/g, '');
  
  if (cleaned.length !== 9) return 'Invalid SSN';

  if (showLastFour) {
    return `***-**-${cleaned.slice(-4)}`;
  } else {
    return '***-**-****';
  }
};

/**
 * Format names (title case)
 * @param {string} name - Name string
 * @param {boolean} preserveCase - Whether to preserve original case (default: false)
 * @returns {string} Formatted name string
 */
export const formatName = (name, preserveCase = false) => {
  if (!name) return 'N/A';

  if (preserveCase) {
    return name.trim();
  }

  return name
    .trim()
    .toLowerCase()
    .split(' ')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
};

/**
 * Format addresses
 * @param {Object} address - Address object
 * @param {string} format - Format style ('full', 'short', 'city-state')
 * @returns {string} Formatted address string
 */
export const formatAddress = (address, format = 'full') => {
  if (!address) return 'N/A';

  const { street, city, state, zip, country } = address;

  switch (format) {
    case 'full':
      const parts = [street, city, state, zip, country].filter(Boolean);
      return parts.join(', ');
    
    case 'short':
      return [city, state].filter(Boolean).join(', ');
    
    case 'city-state':
      return [city, state, zip].filter(Boolean).join(', ');
    
    default:
      return [street, city, state, zip, country].filter(Boolean).join(', ');
  }
};

/**
 * Format duration in human-readable format
 * @param {number} milliseconds - Duration in milliseconds
 * @param {boolean} includeSeconds - Whether to include seconds for short durations (default: true)
 * @returns {string} Formatted duration string
 */
export const formatDuration = (milliseconds, includeSeconds = true) => {
  if (!milliseconds || milliseconds < 0) return '0s';

  const seconds = Math.floor(milliseconds / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (days > 0) {
    return `${days}d ${hours % 24}h ${minutes % 60}m`;
  } else if (hours > 0) {
    return `${hours}h ${minutes % 60}m`;
  } else if (minutes > 0) {
    return `${minutes}m ${seconds % 60}s`;
  } else if (includeSeconds) {
    return `${seconds}s`;
  } else {
    return 'Less than 1m';
  }
};

// Helper function for relative date formatting
const formatRelativeDate = (date) => {
  const now = new Date();
  const diffTime = Math.abs(now - date);
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  
  if (diffDays === 0) {
    return 'Today';
  } else if (diffDays === 1) {
    return 'Yesterday';
  } else if (diffDays < 7) {
    return `${diffDays} days ago`;
  } else if (diffDays < 30) {
    const weeks = Math.floor(diffDays / 7);
    return `${weeks} week${weeks > 1 ? 's' : ''} ago`;
  } else if (diffDays < 365) {
    const months = Math.floor(diffDays / 30);
    return `${months} month${months > 1 ? 's' : ''} ago`;
  } else {
    const years = Math.floor(diffDays / 365);
    return `${years} year${years > 1 ? 's' : ''} ago`;
  }
};
