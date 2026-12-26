import React, { useId } from "react";
import { C } from "./theme";
import { blink as blinkAt, range, rnd, wob } from "./motion";
import { Shadow } from "./primitives";

export type V2 = readonly [number, number];
export type MouthKind = "smile" | "grin" | "o" | "flat" | "sad" | "wobble" | "evil" | "smirk" | "none";

// ───────────────────────── khuôn mặt ─────────────────────────

export const Eyes: React.FC<{
  x?: number;
  y?: number;
  s?: number;
  gap?: number;
  look?: V2;
  open?: number;
  rx?: number;
  ry?: number;
  iris?: string;
  brow?: number;
  browY?: number;
  browColor?: string | null;
  lid?: string;
  lidDrop?: number;
}> = ({
  x = 0,
  y = 0,
  s = 1,
  gap = 66,
  look = [0, 0],
  open = 1,
  rx = 25,
  ry = 30,
  iris = C.ink,
  brow = 0,
  browY = 0,
  browColor = C.hair,
  lid,
  lidDrop = 0,
}) => {
  const id = useId();
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {[-1, 1].map((k) => (
        <g key={k} transform={`translate(${(k * gap) / 2} 0)`}>
          <g transform={`scale(1 ${open.toFixed(3)})`}>
            <ellipse rx={rx} ry={ry} fill="#FFFFFF" />
            <g transform={`translate(${(look[0] * rx * 0.36).toFixed(2)} ${(look[1] * ry * 0.36).toFixed(2)})`}>
              <ellipse rx={rx * 0.6} ry={rx * 0.66} fill={iris} />
              <circle cx={-rx * 0.2} cy={-rx * 0.27} r={rx * 0.22} fill="#FFFFFF" />
              <circle cx={rx * 0.22} cy={rx * 0.24} r={rx * 0.11} fill="#FFFFFF" />
            </g>
            {lid ? (
              <>
                <clipPath id={`${id}${k}`}>
                  <ellipse rx={rx + 1.5} ry={ry + 1.5} />
                </clipPath>
                <rect
                  clipPath={`url(#${id}${k})`}
                  x={-rx - 6}
                  y={-ry * 3}
                  width={rx * 2 + 12}
                  height={ry * 2 + ry * 2 * lidDrop}
                  fill={lid}
                />
              </>
            ) : null}
          </g>
          {browColor ? (
            <rect
              x={-rx * 0.95}
              y={-6}
              width={rx * 1.9}
              height={12}
              rx={6}
              fill={browColor}
              transform={`translate(0 ${-ry - 17 + browY}) rotate(${-k * brow})`}
            />
          ) : null}
        </g>
      ))}
    </g>
  );
};

export const Mouth: React.FC<{ x?: number; y?: number; s?: number; kind: MouthKind; line?: string }> = ({
  x = 0,
  y = 0,
  s = 1,
  kind,
  line = "#5A1838",
}) => {
  const id = useId();
  const open = (d: string, tongueY: number, teeth?: React.ReactNode) => (
    <>
      <clipPath id={id}>
        <path d={d} />
      </clipPath>
      <path d={d} fill={line} />
      <g clipPath={`url(#${id})`}>
        <ellipse cx={0} cy={tongueY} rx={20} ry={13} fill="#FF7A8C" />
        {teeth}
      </g>
    </>
  );
  const stroke = (d: string) => <path d={d} fill="none" stroke={line} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {kind === "smile" ? stroke("M-24 -2Q0 22 24 -2") : null}
      {kind === "flat" ? stroke("M-18 4H18") : null}
      {kind === "sad" ? stroke("M-22 12Q0 -12 22 12") : null}
      {kind === "smirk" ? stroke("M-22 6Q6 18 26 -8") : null}
      {kind === "wobble" ? stroke("M-28 4Q-21 -8 -14 4T0 4T14 4T28 4") : null}
      {kind === "o" ? open("M0 -16A15 18 0 1 1 -0.1 -16Z", 20) : null}
      {kind === "grin"
        ? open("M-32 -6Q0 4 32 -6Q30 34 0 36Q-30 34 -32 -6Z", 32, <rect x={-26} y={-12} width={52} height={16} rx={5} fill={C.cream} />)
        : null}
      {kind === "evil"
        ? open(
            "M-50 -10Q0 16 50 -16Q46 32 4 36Q-42 34 -50 -10Z",
            40,
            <path d="M-46 -14L-34 12L-24 -4L-12 16L0 0L12 16L24 -4L35 10L48 -22L48 -40H-46Z" fill={C.cream} />,
          )
        : null}
    </g>
  );
};

export const Blush: React.FC<{ x?: number; y?: number; gap?: number; s?: number; color?: string; o?: number }> = ({
  x = 0,
  y = 0,
  gap = 108,
  s = 1,
  color = "#FF6F8B",
  o = 0.5,
}) => (
  <g fill={color} opacity={o} transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={-gap / 2} rx={16} ry={10} />
    <ellipse cx={gap / 2} rx={16} ry={10} />
  </g>
);

export const Limb: React.FC<{ from: V2; via: V2; to: V2; w: number; color: string; hand?: string; hr?: number }> = ({
  from,
  via,
  to,
  w,
  color,
  hand,
  hr,
}) => (
  <>
    <path
      d={`M${from[0]} ${from[1]}Q${via[0]} ${via[1]} ${to[0]} ${to[1]}`}
      fill="none"
      stroke={color}
      strokeWidth={w}
      strokeLinecap="round"
    />
    <circle cx={to[0]} cy={to[1]} r={hr ?? w * 0.64} fill={hand ?? color} />
  </>
);

// ───────────────────────── hạt muối (phản diện) ─────────────────────────

export type SaltMood = "evil" | "sly" | "sleep" | "wow" | "happy";

export const SaltCube: React.FC<{
  x?: number;
  y?: number;
  s?: number;
  r?: number;
  t?: number;
  seed?: number;
  mood?: SaltMood;
  look?: V2;
  open?: number;
  limbs?: boolean;
  armL?: V2;
  armR?: V2;
  face?: boolean;
  shadow?: boolean;
  sy?: number;
}> = ({
  x = 0,
  y = 0,
  s = 1,
  r = 0,
  t = 0,
  seed = 0,
  mood = "evil",
  look = [0, 0],
  open,
  limbs = true,
  armL = [-128, 62],
  armR = [150, 40],
  face = true,
  shadow = false,
  sy = 1,
}) => {
  const id = useId();
  const op = open ?? (mood === "sleep" ? 0.09 : blinkAt(t, seed + 9));
  const angry = mood === "evil" ? 20 : mood === "sly" ? 13 : mood === "wow" ? -10 : 0;
  return (
    <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s} ${s * sy})`}>
      {shadow ? <Shadow x={14} y={132} rx={120} ry={20} /> : null}
      {limbs ? (
        <g>
          <path d="M-34 96V126M42 96V126" stroke={C.saltDeep} strokeWidth={17} strokeLinecap="round" />
          <ellipse cx={-42} cy={130} rx={23} ry={11} fill={C.saltShade} />
          <ellipse cx={36} cy={130} rx={23} ry={11} fill={C.saltShade} />
          <Limb from={[92, 28]} via={[126, 60]} to={armR} w={17} color={C.saltDeep} hand={C.salt} hr={15} />
        </g>
      ) : null}
      {/* khối lập phương vát góc: mặt bên, mặt trên, mặt trước */}
      <g strokeLinejoin="round" strokeWidth={26}>
        <path d="M78 -56L112 -92V46L78 84Z" fill={C.saltDeep} stroke={C.saltDeep} />
        <path d="M-78 -56L-44 -92H112L78 -56Z" fill={C.saltShade} stroke={C.saltShade} />
        <path d="M-78 -56H78V84H-78Z" fill={C.salt} stroke={C.salt} />
      </g>
      <clipPath id={id}>
        <path d="M-91 -69H91V97H-91Z" />
      </clipPath>
      <g clipPath={`url(#${id})`}>
        <path d="M-100 110V62L100 30V110Z" fill="#E6F1FC" />
        <path d="M-82 -52l22 -8 8 22 -20 8Z" fill="#DCEAF9" />
        <path d="M58 60l20 -6 6 20 -20 6Z" fill={C.saltShade} />
        <path d="M-66 74l14 -5 5 14 -14 5Z" fill={C.saltShade} />
      </g>
      {face ? (
        <g>
          <g>
            {[-1, 1].map((k) => (
              <g key={k} transform={`translate(${k * 37} ${-6}) scale(1 ${op.toFixed(3)})`}>
                <ellipse rx={23} ry={29} fill="#2B1259" />
                <g transform={`translate(${look[0] * 7} ${look[1] * 8})`}>
                  <ellipse rx={13} ry={16} fill="#9A5BFF" cy={4} />
                  <ellipse rx={7.5} ry={10} fill="#1A0A3A" cy={3} />
                  <circle cx={-6} cy={-9} r={6.4} fill="#FFFFFF" />
                  <circle cx={7} cy={8} r={3.2} fill="#FFFFFF" />
                </g>
              </g>
            ))}
            {mood !== "sleep"
              ? [-1, 1].map((k) => (
                  <rect
                    key={k}
                    x={-29}
                    y={-8}
                    width={58}
                    height={mood === "evil" ? 17 : 14}
                    rx={8}
                    fill="#3A1C6E"
                    transform={`translate(${k * 37} ${mood === "wow" ? -52 : mood === "evil" ? -33 : -37}) rotate(${-k * angry})`}
                  />
                ))
              : null}
          </g>
          <Blush y={34} gap={128} s={0.9} color="#B79BFF" o={0.55} />
          <Mouth
            y={mood === "evil" ? 44 : 48}
            s={mood === "evil" ? 0.86 : 0.95}
            line="#2B1259"
            kind={mood === "evil" ? "evil" : mood === "sly" ? "smirk" : mood === "wow" ? "o" : mood === "sleep" ? "flat" : "grin"}
          />
        </g>
      ) : null}
      {limbs ? <Limb from={[-88, 34]} via={[-118, 62]} to={armL} w={17} color={C.saltDeep} hand={C.salt} hr={15} /> : null}
    </g>
  );
};

/** Hạt muối nhỏ không mặt — dùng số lượng lớn */
export const Grain: React.FC<{ x: number; y: number; s?: number; r?: number; o?: number }> = ({ x, y, s = 1, r = 0, o = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`} opacity={o} strokeLinejoin="round" strokeWidth={5}>
    <path d="M10 -8L15 -13V7L10 12Z" fill={C.saltDeep} stroke={C.saltDeep} />
    <path d="M-10 -8L-5 -13H15L10 -8Z" fill={C.saltShade} stroke={C.saltShade} />
    <path d="M-10 -8H10V12H-10Z" fill={C.salt} stroke={C.salt} />
  </g>
);

// ───────────────────────── giọt nước ─────────────────────────

const DROP = "M0 -142C34 -86 96 -30 96 36A96 96 0 0 1 -96 36C-96 -30 -34 -86 0 -142Z";

export const WaterDrop: React.FC<{
  x?: number;
  y?: number;
  s?: number;
  r?: number;
  t?: number;
  seed?: number;
  mouth?: MouthKind;
  brow?: number;
  look?: V2;
  armL?: V2;
  armR?: V2;
  limbs?: boolean;
  load?: number;
  wings?: number;
  color?: string;
  dark?: string;
  lite?: string;
  behind?: React.ReactNode;
}> = ({
  x = 0,
  y = 0,
  s = 1,
  r = 0,
  t = 0,
  seed = 0,
  mouth = "smile",
  brow = -4,
  look = [0, 0],
  armL = [-120, 20],
  armR = [120, 20],
  limbs = true,
  load = 0,
  wings = 0,
  color = C.water,
  dark = C.waterDark,
  lite = C.waterLite,
  behind,
}) => {
  const id = useId();
  const jelly = 1 + 0.025 * wob(t, 1.1, seed * 2);
  return (
    <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s * (2 - jelly)} ${s * jelly})`}>
      {behind}
      {wings
        ? [-1, 1].map((k) => (
            <g key={k} transform={`translate(${k * 74} -36) scale(${k} 1) rotate(${-24 + 22 * wob(t, 5, seed)})`} opacity={wings}>
              <path d="M0 0Q46 -78 104 -66Q112 -30 92 -14Q100 6 70 18Q36 34 0 20Z" fill={lite} />
              <path d="M10 14Q44 -10 92 -14Q100 6 70 18Q36 34 10 14Z" fill="#CDF6FF" opacity={0.7} />
            </g>
          ))
        : null}
      {limbs ? (
        <path d="M-32 118V146M32 118V146" stroke={dark} strokeWidth={16} strokeLinecap="round" />
      ) : null}
      <path d={DROP} fill={color} />
      <clipPath id={id}>
        <path d={DROP} />
      </clipPath>
      <g clipPath={`url(#${id})`}>
        <path d="M120 -60Q70 40 10 90Q-40 124 -110 112V160H140Z" fill={dark} />
        <path d="M-18 -112Q-70 -40 -78 10Q-82 34 -68 36Q-56 36 -52 14Q-44 -40 -4 -86Z" fill={lite} opacity={0.9} />
        <circle cx={-62} cy={62} r={9} fill={lite} opacity={0.9} />
      </g>
      {limbs && load === 0 ? (
        <>
          <Limb from={[-86, 48]} via={[-112, 56]} to={armL} w={16} color={dark} hand={color} hr={14} />
          <Limb from={[86, 48]} via={[112, 56]} to={armR} w={16} color={dark} hand={color} hr={14} />
        </>
      ) : null}
      <Eyes y={16} gap={70} look={look} open={blinkAt(t, seed + 2)} brow={brow} browColor={C.waterDeep} s={0.98} />
      <Blush y={52} gap={134} o={0.55} />
      <Mouth y={58} s={0.92} kind={mouth} line="#0A3A78" />
      {load > 0 ? (
        <g>
          {range(load).map((i) => (
            <Grain key={i} x={(i - (load - 1) / 2) * 38} y={-196 + Math.abs(i - (load - 1) / 2) * 5} s={1.35} r={(rnd(seed + i) - 0.5) * 18} />
          ))}
          <Limb from={[-84, 30]} via={[-128, -60]} to={[-44, -168]} w={16} color={dark} hand={color} hr={14} />
          <Limb from={[84, 30]} via={[128, -60]} to={[44, -168]} w={16} color={dark} hand={color} hr={14} />
        </g>
      ) : null}
    </g>
  );
};

// ───────────────────────── người ─────────────────────────

const HEAD = "M-82 -404C-82 -458 -52 -486 0 -486C52 -486 82 -458 82 -404C82 -346 50 -312 0 -312C-50 -312 -82 -346 -82 -404Z";
const TORSO = "M-64 -304Q-82 -296 -78 -262L-62 -186H62L78 -262Q82 -296 64 -304Q0 -326 -64 -304Z";
const SKIRT = "M-64 -198H64Q88 -124 104 -52Q52 -32 0 -32Q-52 -32 -104 -52Q-88 -124 -64 -198Z";

export type HeadKind = "bald" | "hair" | "beard" | "helmet" | "bun";

export type PersonProps = {
  x?: number;
  y?: number;
  s?: number;
  flip?: boolean;
  r?: number;
  t?: number;
  seed?: number;
  skin?: string;
  skinD?: string;
  look?: V2;
  brow?: number;
  browY?: number;
  mouth?: MouthKind;
  armL?: readonly [V2, V2];
  armR?: readonly [V2, V2];
  holdR?: React.ReactNode;
  holdL?: React.ReactNode;
  headR?: number;
  headY?: number;
  shadow?: boolean;
  blush?: boolean;
};

const PersonHead: React.FC<{
  kind: HeadKind;
  t: number;
  seed: number;
  skin: string;
  skinD: string;
  hair: string;
  band: string;
  look: V2;
  brow: number;
  browY: number;
  mouth: MouthKind;
  blush: boolean;
  front?: React.ReactNode;
  back?: React.ReactNode;
}> = ({ kind, t, seed, skin, skinD, hair, band, look, brow, browY, mouth, blush, front, back }) => {
  const id = useId();
  return (
    <g>
      {back}
      {kind === "bun" || kind === "hair" ? <circle cx={-66} cy={-446} r={36} fill={hair} /> : null}
      <circle cx={-82} cy={-392} r={19} fill={skinD} />
      <circle cx={82} cy={-392} r={19} fill={skinD} />
      <path d={HEAD} fill={skin} />
      <clipPath id={id}>
        <path d={HEAD} />
      </clipPath>
      <path clipPath={`url(#${id})`} d="M90 -500Q58 -400 20 -306H100Z" fill={skinD} opacity={0.45} />
      {kind === "beard" ? (
        <path
          d="M-84 -402Q-92 -318 -52 -272Q-26 -246 0 -244Q26 -246 52 -272Q92 -318 84 -402Q72 -352 40 -356Q0 -372 -40 -356Q-72 -352 -84 -402Z"
          fill={hair}
        />
      ) : null}
      <Eyes y={-402} look={look} open={blinkAt(t, seed)} brow={brow} browY={browY} browColor={hair} />
      {blush ? <Blush y={-364} gap={122} /> : null}
      <Mouth
        y={kind === "beard" ? -334 : -346}
        s={0.9}
        kind={mouth}
        line={kind === "beard" && mouth !== "o" && mouth !== "grin" && mouth !== "evil" ? "#F08A78" : undefined}
      />
      {kind === "hair" || kind === "beard" || kind === "bun" ? (
        <>
          <path d="M-88 -404Q-96 -500 0 -502Q96 -500 88 -404Q78 -452 0 -454Q-78 -452 -88 -404Z" fill={hair} />
          <path d="M-86 -418Q-74 -460 0 -462Q74 -460 86 -418" fill="none" stroke={band} strokeWidth={13} strokeLinecap="round" />
        </>
      ) : null}
      {kind === "helmet" ? (
        <>
          <path d="M-94 -384Q-102 -512 0 -516Q102 -512 94 -384L68 -384Q70 -446 0 -448Q-70 -446 -68 -384Z" fill="#F29A4F" />
          <path d="M36 -510Q102 -490 94 -384L68 -384Q70 -446 24 -447Z" fill="#C96A3C" />
          <path d="M-68 -384Q-70 -446 0 -448Q70 -446 68 -384" fill="none" stroke="#FFD08A" strokeWidth={9} strokeLinecap="round" />
          <circle cx={0} cy={-520} r={13} fill="#FFD08A" />
        </>
      ) : null}
      {front}
    </g>
  );
};

/** Người Sumer: váy lông cừu nhiều tầng, thân trần, mắt to như tượng cúng Tell Asmar */
export const Sumerian: React.FC<
  PersonProps & { kind?: HeadKind; skirt?: V2 | readonly [string, string, string]; sash?: string; band?: string; hair?: string; cape?: string }
> = ({
  x = 0,
  y = 0,
  s = 1,
  flip = false,
  r = 0,
  t = 0,
  seed = 0,
  skin = C.skinA,
  skinD = C.skinB,
  look = [0, 0],
  brow = 0,
  browY = 0,
  mouth = "smile",
  armL = [[-116, -226], [-62, -168]],
  armR = [[116, -226], [62, -168]],
  holdR,
  holdL,
  headR = 0,
  headY = 0,
  shadow = true,
  blush = true,
  kind = "hair",
  skirt = ["#FFE0A3", "#F0B866", "#CF8A47"],
  sash = C.red,
  band = C.gold,
  hair = C.hair,
  cape,
}) => {
  const id = useId();
  const br = wob(t, 0.42, seed * 3) * 2.2;
  const [k1, k2, k3] = skirt as readonly [string, string, string];
  return (
    <g transform={`translate(${x} ${y}) rotate(${r}) scale(${flip ? -s : s} ${s})`}>
      {shadow ? <Shadow rx={118} ry={18} /> : null}
      <path d="M-32 -60V-14M32 -60V-14" stroke={skinD} strokeWidth={28} strokeLinecap="round" />
      <ellipse cx={-38} cy={-8} rx={30} ry={13} fill={skin} />
      <ellipse cx={38} cy={-8} rx={30} ry={13} fill={skin} />
      <g transform={`translate(0 ${br})`}>
        {cape ? <path d="M-62 -300Q-118 -180 -126 -64Q-60 -50 0 -60Q60 -50 126 -64Q118 -180 62 -300Z" fill={cape} /> : null}
        <Limb from={[-66, -276]} via={armL[0]} to={armL[1]} w={31} color={skinD} hand={skinD} hr={20} />
        {holdL ? <g transform={`translate(${armL[1][0]} ${armL[1][1]})`}>{holdL}</g> : null}
        <path d={SKIRT} fill={k1} />
        <clipPath id={id}>
          <path d={SKIRT} />
        </clipPath>
        <g clipPath={`url(#${id})`}>
          {[0, 1, 2].map((row) =>
            range(9).map((i) => (
              <path
                key={`${row}-${i}`}
                transform={`translate(${(i - 4) * 27 + (row % 2) * 13} ${-168 + row * 44}) scale(1.15)`}
                d="M-11 0Q-13 24 0 38Q13 24 11 0Z"
                fill={k2}
              />
            )),
          )}
          <path d="M40 -210Q74 -110 70 -20H130V-210Z" fill={k3} opacity={0.42} />
        </g>
        <rect x={-22} y={-330} width={44} height={44} fill={skinD} />
        <path d={TORSO} fill={skin} />
        <path d="M30 -314Q60 -310 66 -300Q82 -290 78 -262L62 -186H26Q50 -250 30 -314Z" fill={skinD} opacity={0.5} />
        <path d="M-66 -302L-30 -312L66 -196V-184H22Z" fill={sash} />
        <rect x={-66} y={-204} width={132} height={20} rx={10} fill={sash} />
        <circle cx={0} cy={-194} r={9} fill={C.gold} />
        <g transform={`translate(0 ${headY + br * 0.8}) rotate(${headR + wob(t, 0.21, seed) * 1.2} 0 -312)`}>
          <PersonHead {...{ kind, t, seed, skin, skinD, hair, band, look, brow, browY, mouth, blush }} />
        </g>
        {holdR ? <g transform={`translate(${armR[1][0]} ${armR[1][1]})`}>{holdR}</g> : null}
        <Limb from={[68, -276]} via={armR[0]} to={armR[1]} w={31} color={skin} hand={skin} hr={20} />
      </g>
    </g>
  );
};

/** Người thời nay: áo + quần, có thể đội nón lá / đeo kính */
export const Modern: React.FC<
  PersonProps & {
    kind?: HeadKind | "nonla" | "short" | "long" | "grey";
    shirt?: string;
    shirtD?: string;
    pants?: string;
    hair?: string;
    glasses?: boolean;
    scarf?: boolean;
    extra?: React.ReactNode;
  }
> = ({
  x = 0,
  y = 0,
  s = 1,
  flip = false,
  r = 0,
  t = 0,
  seed = 0,
  skin = C.skinC,
  skinD = C.skinA,
  look = [0, 0],
  brow = 0,
  browY = 0,
  mouth = "smile",
  armL = [[-116, -226], [-70, -160]],
  armR = [[116, -226], [70, -160]],
  holdR,
  holdL,
  headR = 0,
  headY = 0,
  shadow = true,
  blush = true,
  kind = "short",
  shirt = "#7A3FC4",
  shirtD = "#5A2A9E",
  pants = "#2C1B57",
  hair = C.hair,
  glasses = false,
  scarf = false,
  extra,
}) => {
  const br = wob(t, 0.4, seed * 3) * 2.2;
  const cap =
    kind === "short" || kind === "grey" ? (
      <path d="M-88 -396Q-100 -504 4 -506Q100 -500 88 -396Q80 -440 52 -456Q10 -436 -48 -462Q-80 -444 -88 -396Z" fill={hair} />
    ) : kind === "long" ? (
      <path d="M-90 -380Q-104 -506 0 -508Q104 -506 90 -380Q84 -436 40 -466Q-30 -444 -72 -440Q-86 -420 -90 -380Z" fill={hair} />
    ) : kind === "nonla" ? (
      <g transform="translate(0 -34)">
        <path d="M-88 -368Q-96 -430 -70 -442H70Q96 -430 88 -368Q82 -408 0 -412Q-82 -408 -88 -368Z" fill={hair} />
        <path d="M0 -572Q10 -572 16 -560L166 -436Q172 -424 152 -420Q0 -388 -152 -420Q-172 -424 -166 -436L-16 -560Q-10 -572 0 -572Z" fill="#FBDD92" />
        <path d="M0 -572Q10 -572 16 -560L166 -436Q172 -424 152 -420Q100 -408 40 -405Q60 -480 0 -572Z" fill="#E0AF5C" />
        <path d="M-52 -530Q0 -514 52 -530M-96 -494Q0 -468 96 -494M-134 -462Q0 -428 134 -462" fill="none" stroke="#C98F45" strokeWidth={5} strokeLinecap="round" />
      </g>
    ) : null;
  return (
    <g transform={`translate(${x} ${y}) rotate(${r}) scale(${flip ? -s : s} ${s})`}>
      {shadow ? <Shadow rx={112} ry={17} /> : null}
      <path d="M-50 -150H50L56 -20H12L0 -104L-12 -20H-56Z" fill={pants} strokeLinejoin="round" stroke={pants} strokeWidth={10} />
      <ellipse cx={-38} cy={-9} rx={30} ry={13} fill={C.hair} />
      <ellipse cx={38} cy={-9} rx={30} ry={13} fill={C.hair} />
      <g transform={`translate(0 ${br})`}>
        <Limb from={[-64, -274]} via={armL[0]} to={armL[1]} w={33} color={shirtD} hand={skinD} hr={20} />
        {holdL ? <g transform={`translate(${armL[1][0]} ${armL[1][1]})`}>{holdL}</g> : null}
        {kind === "long" ? (
          <path
            transform={`translate(0 ${headY + br * 0.8}) rotate(${headR + wob(t, 0.23, seed) * 1.2} 0 -312)`}
            d="M-92 -404Q-116 -300 -98 -246Q-60 -224 0 -230Q60 -224 98 -246Q116 -300 92 -404Z"
            fill={hair}
          />
        ) : null}
        <rect x={-22} y={-334} width={44} height={46} fill={skinD} />
        <path d="M-62 -308Q-84 -300 -80 -262L-68 -132Q0 -112 68 -132L80 -262Q84 -300 62 -308Q0 -324 -62 -308Z" fill={shirt} />
        <path d="M24 -314Q60 -312 62 -308Q84 -300 80 -262L68 -132Q46 -126 24 -123Q46 -220 24 -314Z" fill={shirtD} />
        <path d="M-26 -316L0 -270L26 -316Z" fill={skinD} />
        <path d="M0 -268V-126" stroke={shirtD} strokeWidth={5} />
        {scarf ? (
          <g>
            <path d="M-54 -318Q0 -286 54 -318L58 -296Q0 -258 -58 -296Z" fill={C.cream} />
            <path d="M-46 -308L-34 -284M-20 -298L-14 -272M10 -296L10 -270M34 -302L30 -278" stroke="#3A1C5E" strokeWidth={9} />
            <path d="M14 -284L44 -278L40 -196L16 -200Z" fill={C.cream} />
            <path d="M18 -262H42M18 -236H40M17 -212H40" stroke="#3A1C5E" strokeWidth={9} />
          </g>
        ) : null}
        <g transform={`translate(0 ${headY + br * 0.8}) rotate(${headR + wob(t, 0.23, seed) * 1.2} 0 -312)`}>
          <PersonHead
            {...{ t, seed, skin, skinD, hair, look, brow, browY, mouth, blush }}
            kind={"bald"}
            band={C.gold}
            front={
              <>
                {kind === "grey" ? (
                  <path d="M-46 -352Q0 -378 46 -352Q66 -318 40 -292Q0 -270 -40 -292Q-66 -318 -46 -352ZM-20 -344Q0 -330 20 -344Q24 -326 0 -324Q-24 -326 -20 -344Z" fill={hair} fillRule="evenodd" />
                ) : null}
                {glasses ? (
                  <g fill="none" stroke="#3A1C5E" strokeWidth={8}>
                    <circle cx={-34} cy={-402} r={36} />
                    <circle cx={34} cy={-402} r={36} />
                    <path d="M-70 -406L-86 -410M70 -406L86 -410" strokeLinecap="round" />
                  </g>
                ) : null}
                {cap}
                {extra}
              </>
            }
          />
        </g>
        {holdR ? <g transform={`translate(${armR[1][0]} ${armR[1][1]})`}>{holdR}</g> : null}
        <Limb from={[66, -274]} via={armR[0]} to={armR[1]} w={33} color={shirt} hand={skin} hr={20} />
      </g>
    </g>
  );
};

/** Lính gác: mũ đồng, áo choàng chấm, giáo dài */
export const Guard: React.FC<PersonProps & { spear?: number }> = ({ spear = 0, ...p }) => (
  <Sumerian
    {...p}
    kind="helmet"
    sash="#F2A03D"
    cape="#7E2E7A"
    skirt={["#F3C98A", "#DE9C58", "#A9643F"]}
    armR={p.armR ?? [[132, -232], [112, -196]]}
    holdR={
      <g transform={`rotate(${spear})`}>
        <path d="M0 190V-330" stroke="#8A4A32" strokeWidth={14} strokeLinecap="round" />
        <path d="M0 -430Q30 -370 22 -330H-22Q-30 -370 0 -430Z" fill="#F7B267" />
        <path d="M0 -430Q30 -370 22 -330H0Z" fill="#C9773F" />
      </g>
    }
  />
);
