import { useEffect, useState } from 'react';

// Jan 1, 2027 24:00 IST (midnight at the end of 1st Jan) = 2027-01-02T00:00:00+05:30
export const NEW_YEAR_FLASH_SALE_END_MS = Date.parse('2027-01-02T00:00:00+05:30');

export interface IstCountdownState {
  ready: boolean;
  expired: boolean;
  hours: string;
  minutes: string;
  seconds: string;
  compact: string;
}

function computeCountdown(targetMs: number, nowMs: number): IstCountdownState {
  const diff = Math.max(0, targetMs - nowMs);
  if (diff <= 0) {
    return {
      ready: true,
      expired: true,
      hours: '00',
      minutes: '00',
      seconds: '00',
      compact: '00h : 00m : 00s',
    };
  }

  const totalSeconds = Math.floor(diff / 1000);
  const hoursNum = Math.floor(totalSeconds / 3600);
  const minutesNum = Math.floor((totalSeconds % 3600) / 60);
  const secondsNum = totalSeconds % 60;

  const hours = String(hoursNum).padStart(2, '0');
  const minutes = String(minutesNum).padStart(2, '0');
  const seconds = String(secondsNum).padStart(2, '0');

  return {
    ready: true,
    expired: false,
    hours,
    minutes,
    seconds,
    compact: `${hours}h : ${minutes}m : ${seconds}s`,
  };
}

const INITIAL_STATE: IstCountdownState = {
  ready: false,
  expired: false,
  hours: '--',
  minutes: '--',
  seconds: '--',
  compact: '--h : --m : --s',
};

export function useIstCountdown(targetMs: number = NEW_YEAR_FLASH_SALE_END_MS): IstCountdownState {
  const [countdown, setCountdown] = useState<IstCountdownState>(INITIAL_STATE);

  useEffect(() => {
    const update = () => setCountdown(computeCountdown(targetMs, Date.now()));
    update();
    const timer = window.setInterval(update, 1000);
    return () => window.clearInterval(timer);
  }, [targetMs]);

  return countdown;
}

export default useIstCountdown;
