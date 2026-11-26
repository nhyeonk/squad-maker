// FC온라인 공식 스쿼드메이커의 신규 특성(8강) 아이콘 번호와 한국어 명칭.
export const TRAITS = new Map([
  [51, "크로스 포쳐"], [50, "아크로바틱 피니셔"], [56, "파이터"],
  [52, "라인 브레이커"], [53, "와일드 태클러"], [55, "2개의 심장"], [54, "체이서"],
  [57, "GK 빠른 반응"], [63, "스피드스터"], [64, "타이탄"], [65, "트릭스터"],
  [66, "레이저 슈터"], [67, "프레데터"], [68, "GK 데드아이"],
  [59, "커맨더"], [62, "블로커"], [60, "GK 공중볼 장악"],
]);

export function traitSlots(values) {
  const slots = [0, 1].map((i) => Array.isArray(values) && TRAITS.has(values[i]) ? values[i] : null);
  if (slots[1] === slots[0]) slots[1] = null;
  return slots;
}
