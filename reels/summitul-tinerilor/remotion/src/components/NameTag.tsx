import React from 'react';
import {T} from '../tokens';
import {pop} from '../util';

export const NameTag: React.FC<{name: string; sub: string; frame: number; start: number; end: number}> = ({name, sub, frame, start, end}) => {
  const a = pop(frame, start, end);
  const b = pop(frame, start + 3, end);
  return (
    <div style={{position: 'absolute', left: T.safe.left, top: T.name.top, display: 'flex', flexDirection: 'column',
      alignItems: 'flex-start', gap: 6, transform: 'rotate(-2deg)', transformOrigin: '0 50%'}}>
      <div style={{transform: `scale(${a.scale})`, opacity: a.opacity, transformOrigin: '0 50%', background: T.color.violet,
        color: T.color.white, fontFamily: T.font.display, fontWeight: 900, fontStyle: 'italic', fontSize: T.name.size,
        textTransform: 'uppercase', padding: `2px ${T.plate.padX}px`, borderRadius: T.plate.radius, lineHeight: 1.05}}>
        {name}
      </div>
      <div style={{transform: `scale(${b.scale})`, opacity: b.opacity, transformOrigin: '0 50%', background: T.color.white,
        color: T.color.violet, fontFamily: T.font.body, fontWeight: 700, fontSize: T.name.subSize,
        padding: `4px 16px`, borderRadius: T.plate.radius}}>
        {sub}
      </div>
    </div>
  );
};
