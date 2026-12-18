import React, { useRef } from 'react';
import { isBlack, midiToNote } from '../lib/music';

export default function Keyboard({
  start = 48,
  count = 25,
  active = [],
  onPlay,
  onStop,
  highlight = [],
  target = []
}) {
  const pressedByPointer = useRef(new Set());
  const keys = Array.from({ length: count }, (_, i) => start + i);
  const white = keys.filter((k) => !isBlack(k));
  const blackWidthPct = Math.min(6.4, (100 / Math.max(1, white.length)) * 0.64);

  function handleDown(e, midi) {
    e.preventDefault();
    if (e.currentTarget.setPointerCapture && e.pointerId !== undefined) {
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // ignore pointer capture issues
      }
    }
    pressedByPointer.current.add(midi);
    onPlay?.(midi, 0.82);
  }

  function handleUp(midi) {
    if (pressedByPointer.current.has(midi)) {
      pressedByPointer.current.delete(midi);
      onStop?.(midi);
    }
  }

  return (
    <div className="keyboard-wrap">
      <div className="keyboard" style={{ '--white-count': white.length }}>
        {white.map((k) => {
          const isAct = active.includes(k);
          const isTgt = target.includes(k);
          const isHi = highlight.includes(k);
          const cls = [
            'white-key',
            isAct ? 'key-active' : '',
            !isAct && isTgt ? 'key-target' : '',
            !isAct && !isTgt && isHi ? 'key-guide' : ''
          ]
            .filter(Boolean)
            .join(' ');
          return (
            <button
              type="button"
              key={k}
              className={cls}
              onPointerDown={(e) => handleDown(e, k)}
              onPointerUp={() => handleUp(k)}
              onPointerCancel={() => handleUp(k)}
              onLostPointerCapture={() => handleUp(k)}
              aria-label={midiToNote(k)}
            >
              <span>{midiToNote(k)}</span>
            </button>
          );
        })}
        {keys.filter(isBlack).map((k) => {
          const leftCount = white.filter((w) => w < k).length;
          const isAct = active.includes(k);
          const isTgt = target.includes(k);
          const isHi = highlight.includes(k);
          const cls = [
            'black-key',
            isAct ? 'key-active' : '',
            !isAct && isTgt ? 'key-target' : '',
            !isAct && !isTgt && isHi ? 'key-guide' : ''
          ]
            .filter(Boolean)
            .join(' ');
          return (
            <button
              type="button"
              key={k}
              className={cls}
              style={{
                width: `${blackWidthPct}%`,
                left: `calc(${leftCount} * (100% / var(--white-count)) - ${blackWidthPct / 2}%)`
              }}
              onPointerDown={(e) => handleDown(e, k)}
              onPointerUp={() => handleUp(k)}
              onPointerCancel={() => handleUp(k)}
              onLostPointerCapture={() => handleUp(k)}
              aria-label={midiToNote(k)}
            >
              <span>{midiToNote(k)}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
