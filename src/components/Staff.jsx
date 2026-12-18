import React, { useEffect, useRef } from 'react';
import { Renderer, Stave, StaveNote, Formatter, Accidental } from 'vexflow';

function durationFromBeats(beats = 1) {
  if (beats >= 3.5) return 'w';
  if (beats >= 1.75) return 'h';
  if (beats >= 0.85) return 'q';
  return '8';
}

function parseNoteString(noteStr = 'C4') {
  const match = String(noteStr)
    .replace('♯', '#')
    .replace('♭', 'b')
    .match(/^([A-G])([#b]?)(-?\d+)$/i);
  return {
    letter: match ? match[1].toLowerCase() : 'c',
    accidental: match?.[2] || '',
    octave: match?.[3] || '4'
  };
}

// VexFlow 4 renderer supporting single flashcards OR a scrolling 6-note song phrase window
export default function Staff({ note = 'C4', notes = null, activeIndex = 0, clef = 'treble' }) {
  const host = useRef(null);

  useEffect(() => {
    if (!host.current) return;
    host.current.innerHTML = '';
    try {
      const phrase = Array.isArray(notes) && notes.length > 0 ? notes : [[note, 1]];
      const windowStart = Math.max(0, Math.min(activeIndex - 1, Math.max(0, phrase.length - 6)));
      const slice = phrase.slice(windowStart, windowStart + 6);
      const localActive = activeIndex - windowStart;

      const width = Math.max(440, slice.length * 72 + 95);
      const renderer = new Renderer(host.current, Renderer.Backends.SVG);
      renderer.resize(width, 155);
      const context = renderer.getContext();
      context.setFillStyle('#dce3f1');
      context.setStrokeStyle('#9aa5b7');

      const stave = new Stave(10, 22, width - 22);
      stave.addClef(clef).setContext(context).draw();

      const vfNotes = slice.map(([nStr, beats], idx) => {
        const { letter, accidental, octave } = parseNoteString(nStr);
        const dur = durationFromBeats(beats);
        const sn = new StaveNote({
          keys: [`${letter}/${octave}`],
          duration: dur,
          clef
        });
        if (accidental) {
          sn.addModifier(new Accidental(accidental), 0);
        }
        if (idx === localActive) {
          sn.setStyle({ fillStyle: '#9bafff', strokeStyle: '#9bafff' });
        } else if (idx < localActive) {
          sn.setStyle({ fillStyle: '#8bd8c1', strokeStyle: '#8bd8c1' });
        } else {
          sn.setStyle({ fillStyle: '#dce3f1', strokeStyle: '#dce3f1' });
        }
        return sn;
      });

      Formatter.FormatAndDraw(context, stave, vfNotes);
    } catch {
      host.current.textContent = `${clef === 'treble' ? 'Treble' : 'Bass'} clef · ${note}`;
    }
  }, [note, notes, activeIndex, clef]);

  return (
    <div
      ref={host}
      className="staff-svg"
      role="img"
      aria-label={`${clef} clef notation`}
    />
  );
}
