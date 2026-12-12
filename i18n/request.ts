import { getRequestConfig } from 'next-intl/server';

export default getRequestConfig(async () => ({
  locale: 'en-GB',
  messages: {},
  timeZone: 'UTC',
  formats: {
    dateTime: {
      date: {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      },
      exact: {
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        month: 'short',
        timeZoneName: 'short',
        year: 'numeric',
      },
      chartHour: {
        hour: 'numeric',
      },
      chartDay: {
        day: 'numeric',
        month: 'short',
      },
      chartMonth: {
        month: 'short',
        year: '2-digit',
      },
    },
    number: {
      credits: {
        maximumFractionDigits: 4,
      },
      percentChange: {
        maximumFractionDigits: 1,
        signDisplay: 'exceptZero',
        style: 'percent',
      },
      chartTick: {
        maximumSignificantDigits: 3,
      },
      chartValue: {
        maximumFractionDigits: 1,
      },
      currency: {
        currency: 'USD',
        maximumFractionDigits: 2,
        style: 'currency',
      },
      percent: {
        maximumFractionDigits: 0,
        style: 'percent',
      },
      smallPercent: {
        maximumFractionDigits: 1,
        style: 'percent',
      },
      points: {
        maximumFractionDigits: 1,
        signDisplay: 'exceptZero',
      },
      rating: {
        maximumFractionDigits: 1,
        minimumFractionDigits: 1,
      },
    },
  },
}));
