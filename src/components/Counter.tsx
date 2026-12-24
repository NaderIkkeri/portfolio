'use client';

import { type FocusEvent, useEffect, useRef, useState } from 'react';
import type { products } from '@/content';

/** The shop counter. Pictures first; the 3D scene takes over once it has loaded and drawn. */
export default function Counter({ items }: { items: typeof products }) {
  const root = useRef<HTMLDivElement>(null);
  const [live, setLive] = useState(false);

  useEffect(() => {
    const el = root.current!;
    let stop = () => {};
    let left = false;
    const near = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        near.disconnect();
        import('./counterScene')
          .then(({ start }) => start(el, setLive))
          .then((end) => (left ? end() : (stop = end)))
          .catch(() => {}); // no WebGL: the pictures stay
      },
      { rootMargin: '700px' },
    );
    near.observe(el);
    return () => {
      left = true;
      near.disconnect();
      stop();
    };
  }, []);

  /** Pinned, the page scroll decides which product shows. A link reached by keyboard brings its own up. */
  function show(e: FocusEvent<HTMLUListElement>) {
    if (!e.target.matches(':focus-visible')) return; // a click must not move the link from under the mouse
    const el = root.current!;
    const aisle = el.parentElement!;
    const walk = aisle.offsetHeight - el.offsetHeight;
    if (!walk) return;
    const i = [...e.currentTarget.children].findIndex((li) => li.contains(e.target));
    const start = scrollY + aisle.getBoundingClientRect().top - parseFloat(getComputedStyle(el).top);
    scrollTo({ top: start + (walk * i) / (items.length - 1), behavior: 'instant' });
  }

  return (
    <div className="aisle">
      <div ref={root} className="counter" data-live={live}>
        <canvas aria-hidden="true" />
        <ul onFocus={show}>
          {items.map((p) => (
            <li key={p.name}>
              <div className="spot">
                <img src={p.still} alt="" loading="lazy" />
              </div>
              <h4>{p.name}</h4>
              <p>{p.text}</p>
              {p.demo && (
                <a className="demo" href={p.demo}>
                  Open the live demo
                </a>
              )}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
