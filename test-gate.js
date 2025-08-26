// test-gate.js — 연습모드 게이트 스위치 (URL ?dev=paid | preview)
(function () {
  const params = new URLSearchParams(location.search);
  const dev = params.get("dev"); // 'paid' | 'preview' | null

  // Memberstack 준비되기 전 깜빡임 방지 해제
  document.addEventListener("DOMContentLoaded", () => {
    document.documentElement.classList.add("ms-ready");
  });

  if (!dev) return; // dev 파라미터 없으면 실제 Memberstack 동작에 맡김

  // 배너 표시(연습 모드 안내)
  const bar = document.createElement("div");
  bar.style.cssText = "position:fixed;z-index:9999;left:0;right:0;bottom:0;background:#222;color:#fff;padding:8px 12px;font:14px/1.4 system-ui";
  bar.innerHTML = `DEV MODE: <b>${dev.toUpperCase()}</b> — <a href="${location.pathname}" style="color:#9fd1ff">끄기</a>`;
  document.body.appendChild(bar);

  // 상태 강제 토글
  const show = (sel) => document.querySelectorAll(sel).forEach(el => el.style.display = "");
  const hide = (sel) => document.querySelectorAll(sel).forEach(el => el.style.display = "none");

  if (dev === "paid") {
    show("[data-ms-membership]"); // 유료 멤버 영역 보이기
    hide("[data-ms-content]");    // 비회원 영역 숨기기
  } else if (dev === "preview") {
    hide("[data-ms-membership]");
    show("[data-ms-content]");
  }
})();
