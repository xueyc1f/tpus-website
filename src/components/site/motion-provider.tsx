'use client';

import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  domAnimation,
  LazyMotion,
  MotionConfig,
  useReducedMotion,
} from 'motion/react';

const MotionPreferences = createContext({
  motionAllowed: true,
  isPaused: false,
  reduceMotion: false,
  toggleMotion: () => {},
});

export function MotionProvider({ children }: { children: React.ReactNode }) {
  const preferredReducedMotion = useReducedMotion();
  const [hasHydrated, setHasHydrated] = useState(false);
  // 首次客户端标记必须与静态 HTML 一致；真实偏好在水合后接管。
  // 首帧的动画禁用仍由 GSAP 媒体条件、CSS 与 MotionConfig 共同保护。
  const reduceMotion = hasHydrated && Boolean(preferredReducedMotion);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    setHasHydrated(true);
  }, []);
  const preferences = useMemo(
    () => ({
      motionAllowed: !reduceMotion && !isPaused,
      isPaused,
      reduceMotion,
      toggleMotion: () => setIsPaused((paused) => !paused),
    }),
    [isPaused, reduceMotion]
  );

  useEffect(() => {
    // 仅升级本站旧缓存，不注册新的离线缓存，也不触碰同源其他应用。
    if (!('serviceWorker' in navigator)) return;
    void navigator.serviceWorker
      .getRegistration('/')
      .then((registration) => {
        if (registration?.active?.scriptURL === `${location.origin}/sw.js`) {
          return registration.update();
        }
      })
      .catch((error: unknown) =>
        console.warn('旧官网缓存升级失败，可刷新页面重试。', error)
      );
  }, []);

  return (
    <MotionPreferences.Provider value={preferences}>
      <MotionConfig reducedMotion={isPaused ? 'always' : 'user'}>
        <LazyMotion features={domAnimation} strict>
          {children}
        </LazyMotion>
      </MotionConfig>
    </MotionPreferences.Provider>
  );
}

export function useMotionPreferences() {
  return useContext(MotionPreferences);
}
