// TRẮNG là màu để dành: chỉ muối được dùng trắng tinh.
// Chữ, vải, mắt… dùng kem — riêng lòng trắng mắt là ngoại lệ bắt buộc.
export const C = {
  salt: "#FFFFFF",
  saltShade: "#CFE3F7",
  saltDeep: "#9FC0E6",
  cream: "#FFF0CF",
  creamDim: "#F0D3A0",
  ink: "#1A0F3C",
  inkSoft: "#33205F",

  // da & người
  skinA: "#C9774A",
  skinB: "#A85A38",
  skinC: "#E39A66",
  hair: "#2A1330",

  // nước
  water: "#2CC3F5",
  waterDark: "#1694DB",
  waterDeep: "#0D6BB3",
  waterLite: "#9BEBFF",

  // lúa
  wheat: "#FFC73B",
  wheatDark: "#F0982A",
  // xanh ngọc chứ không phải xanh lá: tách khỏi vàng lúa mì cả với mắt mù màu (ΔE 18)
  barley: "#22A37A",
  barleyDark: "#17805F",

  // đất
  clay: "#E08A55",
  clayDark: "#B95C3E",
  clayDeep: "#8C3E38",

  gold: "#FFB52E",
  red: "#F2415A",
} as const;

export const W = 1080;
export const H = 1920;
export const FONT = "BalooVN, BalooLatin, 'Baloo 2', sans-serif";
