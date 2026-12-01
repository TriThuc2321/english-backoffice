import dayjs from 'dayjs';

export const formatDateTime = (date?: string | Date, format = 'DD/MM/YYYY') =>
  date ? dayjs(date).format(format) : '-';

export const todayLocal = () => dayjs().format('YYYY-MM-DD');
