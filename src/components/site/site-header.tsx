'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useId, useRef, useState } from 'react';
import * as m from 'motion/react-m';
import { ArrowUpRight, Menu, Pause, Play, X } from 'lucide-react';
import { navigation, site } from '@/lib/site-content';
import { useMotionPreferences } from './motion-provider';

export function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const menuId = useId();
  const progressRef = useRef<HTMLSpanElement>(null);
  const menuRef = useRef<HTMLElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const { motionAllowed, isPaused, reduceMotion, toggleMotion } =
    useMotionPreferences();

  useEffect(() => {
    let rafId = 0;
    const syncScroll = () => {
      rafId = 0;
      const y = window.scrollY;
      setScrolled(y > 18);
      const bar = progressRef.current;
      if (!bar) return;
      if (!motionAllowed) {
        bar.style.transform = 'scaleX(0)';
        return;
      }
      const maxScroll =
        document.documentElement.scrollHeight - window.innerHeight;
      const ratio = maxScroll > 0 ? Math.min(1, Math.max(0, y / maxScroll)) : 0;
      bar.style.transform = `scaleX(${ratio})`;
    };

    const onScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(syncScroll);
    };

    syncScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [motionAllowed]);

  useEffect(() => {
    if (!menuOpen) return;
    const oldOverflow = document.body.style.overflow;
    const background = Array.from(
      document.querySelectorAll<HTMLElement>('main, footer')
    );
    const previousInert = background.map((element) => element.inert);
    document.body.style.overflow = 'hidden';
    background.forEach((element) => {
      element.inert = true;
    });

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
        triggerRef.current?.focus();
      }
      if (event.key !== 'Tab') return;
      const links = Array.from(
        menuRef.current?.querySelectorAll<HTMLAnchorElement>('a') ?? []
      );
      const first = triggerRef.current;
      const last = links.at(-1);
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last?.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first?.focus();
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = oldOverflow;
      background.forEach((element, index) => {
        element.inert = previousInert[index];
      });
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [menuOpen]);

  useEffect(() => {
    const desktop = window.matchMedia('(min-width: 800px)');
    const closeOnDesktop = () => {
      if (desktop.matches) setMenuOpen(false);
    };
    desktop.addEventListener('change', closeOnDesktop);
    return () => desktop.removeEventListener('change', closeOnDesktop);
  }, []);

  return (
    <header className="site-header" data-scrolled={scrolled ? 'true' : 'false'}>
      <div className="site-container header-inner">
        <Link
          href="/"
          className="brand"
          aria-label="Tpus 首页"
          onClick={() => setMenuOpen(false)}
        >
          <Image src="/tpus.svg" alt="" width={32} height={32} priority />
          <span translate="no">
            Tpus<span className="brand-period">.</span>
          </span>
        </Link>
        <nav className="desktop-nav" aria-label="主导航">
          {navigation.map((item) => (
            <Link href={item.href} key={item.href}>
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="header-actions">
          <button
            className="motion-toggle"
            type="button"
            onClick={toggleMotion}
            aria-label={
              reduceMotion
                ? '系统已启用减少动态效果'
                : isPaused
                  ? '开启动态效果'
                  : '暂停动态效果'
            }
            aria-pressed={isPaused}
            disabled={reduceMotion}
            title={
              reduceMotion
                ? '尊重系统的减少动态效果设置'
                : isPaused
                  ? '开启动态效果'
                  : '暂停动态效果'
            }
          >
            {motionAllowed ? (
              <Pause size={15} aria-hidden="true" />
            ) : (
              <Play size={15} aria-hidden="true" />
            )}
          </button>
          <a
            className="button button-small header-cta"
            href={site.gettingStartedUrl}
            target="_blank"
            rel="noreferrer"
          >
            阅读安装指南 <ArrowUpRight size={15} aria-hidden="true" />
          </a>
          <m.button
            ref={triggerRef}
            type="button"
            className="menu-trigger"
            onClick={() => setMenuOpen((open) => !open)}
            aria-label={menuOpen ? '关闭导航菜单' : '打开导航菜单'}
            aria-expanded={menuOpen}
            aria-controls={menuId}
            whileTap={motionAllowed ? { scale: 0.92 } : undefined}
          >
            {menuOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
          </m.button>
        </div>
      </div>
      <span ref={progressRef} className="header-progress" aria-hidden="true" />
      <nav
        ref={menuRef}
        id={menuId}
        className="mobile-nav"
        aria-label="移动导航"
        hidden={!menuOpen}
      >
        <div className="site-container mobile-nav-inner">
          {navigation.map((item, index) => (
            <Link
              href={item.href}
              key={item.href}
              onClick={() => setMenuOpen(false)}
            >
              <span className="mobile-nav-number" aria-hidden="true">
                0{index + 1}
              </span>
              {item.label}
              <ArrowUpRight size={24} aria-hidden="true" />
            </Link>
          ))}
          <a
            href={site.gettingStartedUrl}
            target="_blank"
            rel="noreferrer"
            className="mobile-nav-download"
            onClick={() => setMenuOpen(false)}
          >
            阅读安装指南 <ArrowUpRight size={24} aria-hidden="true" />
          </a>
        </div>
      </nav>
    </header>
  );
}
