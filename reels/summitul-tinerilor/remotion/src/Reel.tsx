import React, {useEffect, useState} from 'react';
import {AbsoluteFill, Easing, cancelRender, continueRender, delayRender, interpolate, useCurrentFrame} from 'remotion';
import {Captions, buildPages} from './components/Captions';
import {EndCard} from './components/EndCard';
import {NameTag} from './components/NameTag';
import {PlateStack} from './components/PlateStack';
import {SpeakerVideo} from './components/SpeakerVideo';
import {waitForFonts} from './fonts';
import {OVERLAYS} from './reels';
import {T} from './tokens';
import type {Prep, Spec} from './types';
import {fr, resolveCue, sec} from './util';

export type ReelProps = {spec: Spec; prep: Prep; layers?: {video?: boolean; overlays?: boolean; bare?: boolean; bg?: string}};

export const Reel: React.FC<ReelProps> = ({spec, prep, layers = {}}) => {
  const [handle] = useState(() => delayRender('fonturi reel'));
  const [ready, setReady] = useState(false);
  useEffect(() => {
    waitForFonts().then(() => setReady(true)).catch((e) => cancelRender(e));
  }, []);
  useEffect(() => {
    if (ready) continueRender(handle);
  }, [ready, handle]);

  const f = useCurrentFrame();
  if (!ready) return null;

  const cue = (name: string) => resolveCue(spec.cues[name], prep);
  const showVideo = layers.video !== false;
  const showOver = layers.overlays !== false;
  const t = sec(f);
  const speechEnd = prep.speechFrames;
  const hookEnd = fr(resolveCue(spec.hook.until, prep));
  const Overlay = OVERLAYS[spec.id];
  const pages = buildPages(prep, spec);
  const impact = Boolean((spec.hook as {impact?: boolean}).impact);

  return (
    <AbsoluteFill style={{backgroundColor: showVideo ? T.color.ink : (layers.bg ?? 'transparent')}}>
      {showVideo && (
        // impact pe hook: scuturare scurtă a imaginii în primele cadre
        <AbsoluteFill style={{transform: impact && f < 9 ? `translate(${Math.round(16 * Math.sin(f * 2.6) * (1 - f / 9))}px, ${Math.round(10 * Math.cos(f * 3.1) * (1 - f / 9))}px) scale(1.03)` : undefined}}>
          <SpeakerVideo prep={prep} />
        </AbsoluteFill>
      )}
      {showVideo && impact && f < 7 && (
        <div style={{position: 'absolute', inset: 0, background: T.color.white, opacity: 0.32 * (1 - f / 7)}} />
      )}
      {showOver && (
        <>
          {/* voal discret în spatele subtitrărilor (omis în modul „bare” al verificării) */}
          {!layers.bare && <div style={{position: 'absolute', left: 0, right: 0, top: T.caption.scrimFrom, height: 520,
            background: 'linear-gradient(180deg, rgba(12,8,24,0) 0%, rgba(12,8,24,0.42) 40%, rgba(12,8,24,0.42) 75%, rgba(12,8,24,0) 100%)'}} />}
          {Overlay && <Overlay spec={spec} prep={prep} cue={cue} />}
          {f < hookEnd && (
            <div style={{position: 'absolute', left: T.hook.left, top: T.hook.top, transformOrigin: '35% 50%',
              transform: impact ? `scale(${interpolate(f, [0, 4, 8], [1.14, 0.98, 1], {extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)})})` : undefined}}>
              {spec.hook.kicker && (
                <div style={{display: 'inline-block', marginBottom: 12, marginLeft: 4, background: T.color.pink, color: T.color.white,
                  fontFamily: T.font.body, fontWeight: 700, fontSize: T.hook.kickerSize, padding: '2px 16px', borderRadius: 999,
                  transform: 'rotate(-2deg)'}}>{spec.hook.kicker}</div>
              )}
              <PlateStack lines={spec.hook.lines} frame={f} start={0} end={hookEnd} instant maxWidth={T.hook.maxWidth} />
            </div>
          )}
          <NameTag name={spec.name.text} sub={spec.name.sub} frame={f}
            start={fr(resolveCue(spec.name.from, prep))} end={fr(resolveCue(spec.name.to, prep))} />
          {f < speechEnd && <Captions pages={pages} t={t} hidden={(spec.captionHide as [number, number][]) ?? []} />}
          <EndCard spec={spec} frame={f} start={speechEnd} bare={layers.bare} />
        </>
      )}
    </AbsoluteFill>
  );
};
