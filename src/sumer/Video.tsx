import React from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from "remotion";
import { CUT, FPS } from "./beats";
import { Captions } from "./Captions";
import { loadFonts } from "./fonts";
import { BarleyTurn, Ledger, SHATTER, Share, WheatFall } from "./scenes/Climax";
import { Doubt, God, Scribe, TABLET_RECT } from "./scenes/Myth";
import { Delta, TheEyes } from "./scenes/Delta";
import { Kitchen, Wall } from "./scenes/Hook";
import { waterPath } from "./primitives";
import { clamp, inn, io, mix, out } from "./motion";
import { Block, Drink, Earth, LENS, River } from "./scenes/Mechanism";
import { Canal, City, Desert } from "./scenes/Setup";

loadFonts();

export const SumerVideo: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const storyIn = io(t, CUT.god - 0.08, CUT.god + 0.34);
  return (
    <AbsoluteFill style={{ backgroundColor: "#12083C" }}>
      <Audio src={staticFile("sumer/soundtrack.mp3")} />
      <svg viewBox="0 0 1080 1920" width="100%" height="100%">
        {t < CUT.kitchen ? <Wall t={t} /> : null}
        {t >= CUT.kitchen && t < CUT.desert ? <Kitchen t={t} /> : null}
        {t >= CUT.desert && t < CUT.canal + 0.3 ? <Desert t={t} /> : null}
        {t >= CUT.canal - 0.16 && t < CUT.city ? <Canal t={t} /> : null}
        {t >= CUT.city && t < CUT.river + 0.36 ? <City t={t} /> : null}
        {/* nước kênh dâng lên nuốt cả khung hình → xuống lòng sông */}
        {t >= CUT.river - 0.12 && t < CUT.drink + 0.34 ? (
          <g>
            {t >= CUT.drink ? <Drink t={t} /> : null}
            <clipPath id="flood">
              {t < CUT.drink ? (
                <path d={waterPath(t, mix(1690, -160, io(t, CUT.river - 0.12, CUT.river + 0.34)), 26)} />
              ) : (
                <circle
                  cx={mix(540, LENS.x, out(t, CUT.drink, CUT.drink + 0.32))}
                  cy={mix(900, LENS.y, out(t, CUT.drink, CUT.drink + 0.32))}
                  r={mix(1300, LENS.r, out(t, CUT.drink, CUT.drink + 0.32))}
                />
              )}
            </clipPath>
            <g clipPath="url(#flood)" opacity={1 - inn(t, CUT.drink + 0.2, CUT.drink + 0.34)}>
              <River t={t} />
            </g>
          </g>
        ) : null}
        {t >= CUT.drink + 0.34 && t < CUT.sun + 0.3 ? (
          <g transform={`translate(0 ${-1920 * io(t, CUT.sun - 0.16, CUT.sun + 0.3)})`}>
            <Drink t={t} />
          </g>
        ) : null}
        {t >= CUT.sun - 0.16 && t < CUT.block - 0.12 ? (
          <g transform={`translate(0 ${1920 * (1 - io(t, CUT.sun - 0.16, CUT.sun + 0.3))})`}>
            <clipPath id="earthIn">
              <rect x={-10} y={0} width={1100} height={1930} />
            </clipPath>
            <g clipPath="url(#earthIn)">
              <Earth t={t} />
            </g>
          </g>
        ) : null}
        {t >= CUT.block - 0.12 && t < CUT.wheat + 0.4 ? <Block t={t} /> : null}
        {/* vòng sóng từ cú rơi của gói muối quét ra cảnh lúa mì */}
        {t >= CUT.wheat - 0.06 && t < CUT.share + 0.4 ? (
          <g>
            <clipPath id="ring">
              <circle cx={540} cy={760} r={mix(0, 1500, inn(t, CUT.wheat - 0.12, CUT.wheat + 0.34))} />
            </clipPath>
            <g clipPath={t < CUT.wheat + 0.36 ? "url(#ring)" : undefined}>
              <WheatFall t={t} />
            </g>
            {t < CUT.wheat + 0.36 ? (
              <circle cx={540} cy={760} r={mix(0, 1500, inn(t, CUT.wheat - 0.12, CUT.wheat + 0.34))} fill="none" stroke="#FFFFFF" strokeWidth={46} />
            ) : null}
          </g>
        ) : null}
        {t >= CUT.share - 0.02 && t < CUT.barley + 0.12 ? (
          <g>
            <clipPath id="shareIn">
              <circle cx={820} cy={1200} r={mix(0, 1900, inn(t, CUT.share - 0.04, CUT.share + 0.26))} />
            </clipPath>
            <g clipPath={t < CUT.share + 0.3 ? "url(#shareIn)" : undefined}>
              <Share t={t} />
            </g>
          </g>
        ) : null}
        {t >= CUT.barley - 0.02 && t < SHATTER ? (
          <g opacity={clamp((t - CUT.barley + 0.05) / 0.1)}>
            <BarleyTurn t={t} />
          </g>
        ) : null}
        {t >= SHATTER && t < CUT.scribe + 0.34 ? <Doubt t={t} /> : null}
        {t >= CUT.ledger - 0.1 && t < CUT.doubt + 0.6 ? <Ledger t={t} /> : null}
        {/* bong bóng thoại vàng nở kín khung → căn phòng vàng của người chép sử */}
        {t >= CUT.scribe - 0.1 && t < CUT.god + 0.36 ? (
          <g>
            <clipPath id="bubbleIn">
              <circle cx={mix(262, 540, inn(t, CUT.scribe - 0.12, CUT.scribe + 0.26))} cy={mix(500, 900, inn(t, CUT.scribe - 0.12, CUT.scribe + 0.26))} r={mix(150, 1500, inn(t, CUT.scribe - 0.12, CUT.scribe + 0.26))} />
            </clipPath>
            <g clipPath={t < CUT.scribe + 0.28 ? "url(#bubbleIn)" : undefined}>
              <Scribe t={t} />
            </g>
          </g>
        ) : null}
        {/* phiến đất sét mở ra thành cảnh trong truyện */}
        {t >= CUT.god - 0.08 && t < CUT.delta + 0.02 ? (
          <g>
            <clipPath id="storyIn">
              <rect
                x={mix(TABLET_RECT.x, -20, storyIn)}
                y={mix(TABLET_RECT.y, -20, storyIn)}
                width={mix(TABLET_RECT.w, 1120, storyIn)}
                height={mix(TABLET_RECT.h, 1960, storyIn)}
                rx={mix(40, 0, storyIn)}
              />
            </clipPath>
            <g clipPath={storyIn < 1 ? "url(#storyIn)" : undefined}>
              <g transform={`translate(${mix(TABLET_RECT.x + TABLET_RECT.w / 2, 540, storyIn)} ${mix(TABLET_RECT.y + TABLET_RECT.h / 2, 960, storyIn)}) scale(${mix(0.47, 1, storyIn)}) translate(-540 -960)`}>
                <God t={t} />
              </g>
            </g>
          </g>
        ) : null}
        {t >= CUT.delta - 0.02 && t < CUT.eyes + 0.12 ? <Delta t={t} /> : null}
        {t >= CUT.eyes + 0.02 ? <TheEyes t={t} /> : null}
        <Captions t={t} />
      </svg>
    </AbsoluteFill>
  );
};
