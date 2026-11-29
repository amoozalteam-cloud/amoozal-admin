import Vue from 'vue';

/**
 * number
 */
Vue.filter('currency', (value, withDecimal) => {
  if (!value || typeof Number(value) !== 'number') return 0;

  if (Number(value) === value) {
    value = Number(value).toFixed(2);
  } else {
    value = String(value).split(',').join('');
  }

  if (value % 1 !== 0) {
    value = Number(value).toFixed(2);
  } else {
    value = Number(value).toFixed(0);
  }

  if (!withDecimal) {
    value = Math.ceil(Number(value));
  }

  return String(value).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
});

/**
 * number
 */
Vue.filter('uppercase', (value) => {
  if (!value) {
    return '';
  }

  return String(value).toUpperCase();
});

/**
 *
 */
Vue.filter('truncate', (value, { length = 100, ending = '...', disabled = false } = {}) => {
  if (disabled || !value) {
    return value;
  }

  if (value.length > length) {
    return value.substring(0, length - ending.length) + ending;
  } else {
    return value;
  }
});

/**
 * persianDate
 */
Vue.filter('persianDate', (value, { type, local = 'fa' } = {}) => {
  if (!value || value === '-') {
    return value;
  }

  const calendarType = local === 'fa' ? 'fa-IR' : 'en-US';
  const timestamp = typeof value === 'number' ? value : new Date(value.replace(' ', 'T')).getTime();
  let exportDate = '';

  const weekday = (opt) => {
    return Intl.DateTimeFormat(calendarType, { weekday: opt }).format(Number(timestamp));
  };
  const month = (opt) => {
    return Intl.DateTimeFormat(calendarType, { month: opt }).format(Number(timestamp));
  };
  const year = (opt) => {
    return Intl.DateTimeFormat(calendarType, { year: opt }).format(Number(timestamp));
  };
  const day = (opt) => {
    return Intl.DateTimeFormat(calendarType, { day: opt }).format(Number(timestamp));
  };
  const hour = () => {
    const output = Intl.DateTimeFormat(calendarType, { hour: '2-digit' }).format(Number(timestamp));
    if (output.length <= 1) {
      return '۰' + output;
    }
    return output;
  };
  const minute = () => {
    const output = Intl.DateTimeFormat(calendarType, { minute: '2-digit' }).format(Number(timestamp));
    if (output.length <= 1) {
      return '۰' + output;
    }
    return output;
  };

  switch (type) {
    case 'time':
      exportDate = `${hour()}:${minute()}`;
      break;
    case 'weekday':
      exportDate = `${weekday('long')} ${day('2-digit')} ${month('long')}`;
      break;
    case 'weekday-year':
      exportDate = `${weekday('long')} ${day('2-digit')} ${month('long')} ${year('numeric')}`;
      break;
    case 'no-weekday':
      exportDate = `${day('2-digit')} ${month('long')} ${year('numeric')}`;
      break;
    case 'no-weekday-year':
      exportDate = `${day('2-digit')} ${month('long')}`;
      break;
    case 'weekday-time':
      exportDate = `${weekday('long')} ${day('2-digit')} ${month('long')} ${hour()}:${minute()}`;
      break;
    case 'weekday-year-time':
      exportDate = `${weekday('long')} ${day('2-digit')} ${month('long')} ${year('numeric')} ${hour()}:${minute()}`;
      break;
    case 'time-weekday-year':
      exportDate = `${hour()}:${minute()}، ${weekday('long')} ${day('2-digit')} ${month('long')} ${year('numeric')}`;
      break;
    case 'full':
      exportDate = ` ${weekday('long')} ${day('2-digit')} ${month('long')} ${year(
        'numeric'
      )} , ساعت: ${hour()}:${minute()}`;
      break;
    case 'slash-time':
      exportDate = `${year('numeric')}/${month('2-digit')}/${day('2-digit')} ${hour()}:${minute()}`;
      break;
    case 'slash':
      exportDate = `${year('numeric')}/${month('2-digit')}/${day('2-digit')}`;
      break;
    case 'dash':
      exportDate = `${year('numeric')}-${month('2-digit')}-${day('2-digit')}`;
      break;
    default:
      exportDate = `${weekday('long')}، ${day('2-digit')} ${month('long')} ${year('numeric')}`;
      break;
  }

  exportDate.replace(/ه.ش./g, '');
  return exportDate;
});
