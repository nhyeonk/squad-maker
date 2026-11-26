// 여러 화면에서 쓰는 작은 조각들
import { S, P, pname } from "../state.js";
import { TRAITS, traitSlots } from "../traits.js";
import { PREF_DETAIL, roleOfLabel } from "../formations.js";
import { TIERS, playerTier, showViewTiers } from "../players.js";
import { esc } from "../utils.js";

export function tierBadge(tier) {
  if (!tier || !showViewTiers()) return "";
  const label = `${tier} 티어 (${TIERS[tier].color})`;
  const content = tier === "Moment" ? `<img src="icons/tier-moment.png" alt="" width="30" height="24" decoding="async">` : tier;
  return `<span class="tier tier-${tier.toLowerCase()}" role="img" aria-label="${label}" title="${label}">${content}</span>`;
}

export const playerName = (pid) =>
  `<span class="player-name">${tierBadge(playerTier(P(pid)))}<span class="player-name-text">${esc(pname(pid))}</span></span>`;

export function tierSelect(p) {
  if (!showViewTiers()) return "";
  const current = playerTier(p);
  return `<select class="in tier-select" data-chg="ptier" data-v="${esc(p.id)}" aria-label="${esc(p.name)} 티어">
    <option value="" ${current ? "" : "selected"}>미지정</option>
    ${Object.keys(TIERS).map((tier) => `<option value="${tier}" ${tier === current ? "selected" : ""}>${tier} 티어</option>`).join("")}
  </select>`;
}

function traitIcon(id) {
  const name = TRAITS.get(id);
  return `<img class="trait-icon" src="icons/traits/trait_icon_${id}.png" width="20" height="20" alt="${name}" title="${name}" draggable="false">`;
}

export function pitchTraits(pid) {
  if (S.isAdmin && S.ui.hideSquadTiers) return "";
  const icons = traitSlots(P(pid)?.publicTraits).filter(Boolean).map(traitIcon).join("");
  return icons ? `<span class="pitch-traits">${icons}</span>` : "";
}

export function traitCells(p, editable) {
  const slots = traitSlots(p.publicTraits);
  return slots.map((id, i) => {
    const icon = id ? traitIcon(id) : "";
    if (!editable) return `<td>${icon} ${TRAITS.get(id) || "미지정"}</td>`;
    const options = [...TRAITS].map(([key, name]) =>
      `<option value="${key}" ${key === id ? "selected" : ""} ${key === slots[1 - i] ? "disabled" : ""}>${name}</option>`).join("");
    return `<td><div class="trait-picker">${icon}<select class="in" data-chg="ptrait" data-v="${esc(p.id)}" data-slot="${i}" aria-label="${esc(p.name)} 특성 ${i + 1}">
      <option value="">미지정</option>${options}</select></div></td>`;
  }).join("");
}

/** 선수의 첫 번째 선호 포지션 배지 */
export const posBadge = (pid) => {
  const r = (P(pid)?.pos || [])[0];
  return `<span class="pb ${r || "none"}">${r || "?"}</span>`;
};

export const dot = (color) => `<span class="dot" style="background:${color}"></span>`;

/**
 * 선수의 선호 포지션을 보여줄 목록 [[글자, 공격/미드/수비/GK]]
 * 선호 순서대로, 한 영역의 세부 포지션을 전부 골랐거나 하나도 안 골랐으면 영역 이름(FW·MF·DF)으로 묶어요.
 * 예: 공격 1순위(5개 전부) + 미드 2순위(CAM, CM) → FW · CAM · CM
 */
export function prefList(p) {
  const detail = p?.detail || [];
  const out = [];
  (p?.pos || []).forEach((role) => {
    const all = PREF_DETAIL[role] || [];
    const mine = detail.filter((d) => roleOfLabel(d) === role);
    if (!all.length || !mine.length || all.every((d) => mine.includes(d))) out.push([role, role]);
    else mine.forEach((d) => out.push([d, role]));
  });
  return out;
}
