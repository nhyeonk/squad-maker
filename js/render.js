// 화면 그리기 (탭 전환, 상단 상태 표시)
import { S } from "./state.js";
import { api } from "./store.js";
import { $ } from "./utils.js";
import { filterLineupMembers, viewLineup, viewSelbar } from "./views/lineup.js";
import { viewMatchList, viewMatch } from "./views/matches.js";
import { viewPlayers } from "./views/players.js";
import { openSettings } from "./views/modals.js";
import { layoutPitchMarkers } from "./pitch-markers.js";

function renderChrome() {
  const sync = $("#sync");
  if (S.mode === "local") [sync.className, sync.textContent] = ["sync", "이 폰에만 저장"];
  else if (S.isAdmin) [sync.className, sync.textContent] = ["sync live", "● 실시간 · 🛡️ 관리자"];
  else if (S.canEdit) [sync.className, sync.textContent] = ["sync live", "● 실시간 · 회원"];
  else [sync.className, sync.textContent] = ["sync ro", "● 실시간 · 보기 전용"];

  document.body.classList.toggle("ro", !S.canEdit); // 로그인 전: 입력 버튼 숨김
  document.body.classList.toggle("notadmin", !S.isAdmin); // 관리자 전용 버튼 숨김
  document.querySelectorAll(".tabs button").forEach((b) => b.classList.toggle("on", b.dataset.v === S.ui.tab));

  $("#banner").innerHTML =
    S.mode === "remote" && !S.canEdit
      ? `<div class="banner"><span class="sp">보기 전용이에요. 구글로 로그인하면 바로 기록할 수 있어요.</span><button class="btn sm ghost" data-act="settings">로그인</button></div>`
      : "";

  $("#foot").innerHTML =
    S.mode === "local"
      ? `기록은 이 폰(브라우저)에만 저장돼요. 친구들과 같이 보려면 ⚙️ 설정에서 서버를 연결하세요.<br>
         <button class="btn sm ghost" data-act="export">백업 파일 저장</button> <button class="btn sm ghost" data-act="import" data-admin>백업 불러오기</button>`
      : `기록이 서버에 저장되고 같은 링크를 연 모두에게 실시간으로 보여요.<br>
         <button class="btn sm ghost" data-act="share">공유 링크 복사</button> <button class="btn sm ghost" data-act="export">백업 파일 저장</button>`;
}

export function render() {
  renderChrome();
  const app = $("#app");
  if (S.mode === "remote" && (!S.ready || !S.directoryReady)) {
    app.innerHTML = `<div class="card empty">${S.ready ? "관리자가 로그인하면 기존 선수 명단을 준비해요." : "기록을 불러오는 중…"}</div>`;
    $("#selbar").innerHTML = "";
    if (S.ui.settingsOpen) openSettings();
    layoutPitchMarkers([]);
    return;
  }
  if (S.ui.tab === "lineup") {
    const scrollLeft = app.querySelector(".all-pitches")?.scrollLeft || 0;
    app.innerHTML = viewLineup();
    const comparison = app.querySelector(".all-pitches");
    if (comparison && scrollLeft) comparison.scrollLeft = scrollLeft;
    const search = app.querySelector("[data-lineup-member-search]");
    if (search?.value) filterLineupMembers(search);
  } else if (S.ui.tab === "matches") {
    const m = S.ui.matchId && S.matches[S.ui.matchId];
    app.innerHTML = m ? viewMatch(m) : viewMatchList();
  } else app.innerHTML = viewPlayers();
  layoutPitchMarkers(app.querySelectorAll(".pitch"));
  $("#selbar").innerHTML = viewSelbar();
  // 로그인·권한이 바뀌면 열려 있는 설정 창도 새로 그려요
  if (S.ui.settingsOpen && !document.activeElement?.closest?.("#modal input")) openSettings();
}

/** 실시간 업데이트가 와도 입력 중이면 기다렸다가 다시 그려요 (입력 끊김 방지) */
let pending = false;
export function scheduleRender() {
  const a = document.activeElement;
  if (a && /INPUT|TEXTAREA|SELECT/.test(a.tagName) && a.closest("#app,#modal")) {
    pending = true;
    return;
  }
  render();
}
document.addEventListener("focusout", () =>
  setTimeout(() => {
    if (pending) {
      pending = false;
      scheduleRender();
    }
  }, 50)
);

/** 라인업 변경 저장 + 선택 해제 + 다시 그리기 */
export function commitLineup() {
  S.ui.sel = null;
  api.putLineup();
  render();
}
