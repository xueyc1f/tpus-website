'use client';

import { useEffect, useId, useState } from 'react';
import Image from 'next/image';
import { ArrowUpRight } from 'lucide-react';
import { site } from '@/lib/site-content';
import { useMotionPreferences } from './motion-provider';

export function FooterContact() {
  const tooltipId = useId();
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const { motionAllowed } = useMotionPreferences();
  const open = (hovered || focused) && !dismissed;

  useEffect(() => {
    if (!open) return;

    const dismiss = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setDismissed(true);
    };
    document.addEventListener('keydown', dismiss);
    return () => document.removeEventListener('keydown', dismiss);
  }, [open]);

  return (
    <div
      className="footer-contact"
      data-motion={motionAllowed ? 'on' : 'off'}
      onMouseEnter={() => {
        setHovered(true);
        setDismissed(false);
      }}
      onMouseLeave={() => setHovered(false)}
    >
      <a
        href={`mailto:${site.contactEmail}`}
        aria-describedby={open ? tooltipId : undefined}
        onFocus={() => {
          setFocused(true);
          setDismissed(false);
        }}
        onBlur={() => setFocused(false)}
      >
        联系我们 <ArrowUpRight size={14} aria-hidden="true" />
      </a>
      <span
        id={tooltipId}
        role="tooltip"
        className="footer-contact-popover"
        aria-hidden={!open}
      >
        <span className="footer-contact-card">
          <Image
            src="/tpqq.jpg"
            alt="联系我们二维码"
            width={216}
            height={216}
            unoptimized
            className="footer-contact-image"
          />
        </span>
      </span>
    </div>
  );
}
