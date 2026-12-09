'use client';

import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import { useAnimationControls } from 'motion/react';
import * as m from 'motion/react-m';
import { useMotionPreferences } from '@/components/site/motion-provider';

export default function Template({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const controls = useAnimationControls();
  const pageRef = useRef<HTMLDivElement>(null);
  const { motionAllowed } = useMotionPreferences();

  useEffect(() => {
    // 静态 HTML 始终可见；只在已启用脚本的内页导航中增强入场。
    if (pathname === '/' || !motionAllowed) {
      // 中断入场后也必须落到完整可读的终态。
      controls.set({ opacity: 1, y: 0 });
      // Motion 的样式提交在下一动画帧；同步落位可避免这一帧仍然半透明。
      if (pageRef.current) {
        pageRef.current.style.opacity = '1';
        pageRef.current.style.transform = 'none';
      }
      return;
    }
    controls.set({ opacity: 0.65, y: 10 });
    void controls.start({
      opacity: 1,
      y: 0,
      transition: { duration: 0.28, ease: [0.22, 1, 0.36, 1] },
    });
    return () => controls.stop();
  }, [controls, motionAllowed, pathname]);

  return (
    <m.div ref={pageRef} initial={false} animate={controls}>
      {children}
    </m.div>
  );
}
