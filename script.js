// script.js — Reels / Posts / Contact 자동 렌더 (루트 경로 최종본)

document.addEventListener("DOMContentLoaded", () => {
  // 1) 데이터
  const reels = [
    "videos/reel1.mp4",
    "videos/reel2.mp4",
    "videos/reel3.mp4",
    "videos/reel4.mp4",
  ];

  // 포스트는 모두 루트에 위치
  const posts = [
    { href: "post-abbajjambbong.html", title: "아빠짬뽕",        thumb: "images/abbajjambbong.png", subtitle: "리얼후기" },
    { href: "post-hwarang.html",       title: "화랑",            thumb: "images/hwarang.png",        subtitle: "리얼후기" },
    { href: "post-kkocinebam.html",    title: "코시네밤",        thumb: "images/kkocinebam.png",     subtitle: "리얼후기" },
    { href: "post-yunbal.html",        title: "윤발네 실내포차", thumb: "images/yunbal.png",         subtitle: "리얼후기" },
  ];

  const contact = {
    email: "dt_0927@naver.com",
    phone: "010-6646-7886",
    socials: [
      { href: "https://www.instagram.com/dt_0927", img: "images/instagram.jpg", alt: "Instagram" },
      { href: "https://blog.naver.com/dt_0927",   img: "images/naver_blog.jpg", alt: "Naver Blog" },
    ],
  };

  // 2) 렌더 도우미
  const mount = (id, html) => {
    const el = document.getElementById(id);
    if (!el || el.dataset.render !== "js") return;
    el.innerHTML = html;
  };

  // 3) 섹션 렌더
  mount("reels", `
    <div class="container">
      <h2 class="text-center mb-4">릴스</h2>
      <div class="reel-grid">
        ${reels.map(src => `<video src="${src}" muted playsinline preload="metadata"></video>`).join("")}
      </div>
    </div>
  `);

  mount("posts", `
    <div class="container">
      <h2 class="text-center mb-4">블로그</h2>
      <div class="cards">
        ${posts.map(p => `
          <a class="post-link" href="${p.href}">
            <div class="card post-card h-100">
              <img src="${p.thumb}" alt="${p.title}">
              <div class="card-body">
                <strong>${p.title}</strong>
                <div class="text-muted small">${p.subtitle ?? ""}</div>
              </div>
            </div>
          </a>
        `).join("")}
      </div>
    </div>
  `);

  mount("contact", `
    <div class="container text-center">
      <h2 class="mb-4">문의하기</h2>
      <ul class="contact-list mb-3">
        <li>Email: <a class="link-light" href="mailto:${contact.email}">${contact.email}</a></li>
        <li>Phone: ${contact.phone}</li>
      </ul>
      <p class="social-links">
        ${contact.socials.map(s => `
          <a href="${s.href}" target="_blank" rel="noopener noreferrer" class="me-3">
            <img src="${s.img}" alt="${s.alt}">
          </a>
        `).join("")}
      </p>
    </div>
  `);

  // 4) 기능 부착
  tuneVideoAttributes();
  enhanceReels();         // 중앙 ▶ 버튼 + 클릭 시 사운드 ON
  bindReelTapToggle();    // 비디오 클릭 토글
  autoPauseOffscreen();   // 화면 벗어나면 자동 일시정지
  pauseOnMouseLeave();    // 마우스가 카드 밖으로 나가면 일시정지
  autoPlayOnHover();      // 마우스 들어오면 자동 재생
});

/* ====== 영상 보조 함수들 ====== */
function tuneVideoAttributes() {
  document.querySelectorAll('#reels video').forEach((v) => {
    v.setAttribute('playsinline', '');
    v.setAttribute('webkit-playsinline', '');
    v.setAttribute('preload', 'metadata');
    v.setAttribute('controlslist', 'nodownload noplaybackrate');
    v.disablePictureInPicture = true;
    v.addEventListener('touchstart', () => {}, { passive: true });
  });
}

function enhanceReels() {
  document.querySelectorAll('#reels video').forEach((v) => {
    if (v.closest('.reel')) return;

    const wrap = document.createElement('div');
    wrap.className = 'reel';
    v.parentNode.insertBefore(wrap, v);
    wrap.appendChild(v);

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'reel-btn';
    btn.setAttribute('aria-label', '재생');
    wrap.appendChild(btn);

    btn.addEventListener('click', () => {
      document.querySelectorAll('#reels video').forEach((o) => {
        if (o !== v) {
          o.pause();
          const ob = o.closest('.reel')?.querySelector('.reel-btn');
          ob && ob.classList.remove('hide');
        }
      });
      v.muted = false;
      v.setAttribute('controls', '');
      v.play().catch(() => {});
      btn.classList.add('hide');
    });

    v.addEventListener('play',  () => btn.classList.add('hide'));
    v.addEventListener('pause', () => btn.classList.remove('hide'));
    v.addEventListener('ended', () => btn.classList.remove('hide'));
  });
}

function bindReelTapToggle() {
  document.querySelectorAll('#reels video').forEach((v) => {
    v.addEventListener('click', () => {
      if (v.paused) {
        document.querySelectorAll('#reels video').forEach((o) => {
          if (o !== v) {
            o.pause();
            const ob = o.closest('.reel')?.querySelector('.reel-btn');
            ob && ob.classList.remove('hide');
          }
        });
        v.muted = false;
        v.setAttribute('controls', '');
        v.play().catch(() => {});
      } else {
        v.pause();
        const btn = v.closest('.reel')?.querySelector('.reel-btn');
        btn && btn.classList.remove('hide');
      }
    });
  });
}

function autoPauseOffscreen() {
  const vids = Array.from(document.querySelectorAll('#reels video'));
  if (!('IntersectionObserver' in window) || vids.length === 0) return;

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        const v = e.target;
        const btn = v.closest('.reel')?.querySelector('.reel-btn');
        if (e.intersectionRatio < 0.55 && !v.paused) {
          v.pause();
          btn && btn.classList.remove('hide');
        }
      });
    },
    { threshold: [0, 0.25, 0.55, 0.75] }
  );

  vids.forEach((v) => io.observe(v));

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      vids.forEach((v) => {
        if (!v.paused) {
          v.pause();
          const btn = v.closest('.reel')?.querySelector('.reel-btn');
          btn && btn.classList.remove('hide');
        }
      });
    }
  });
}

function pauseOnMouseLeave() {
  const isHoverable = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (!isHoverable) return;

  document.querySelectorAll('#reels .reel').forEach((wrap) => {
    const v = wrap.querySelector('video');
    const leave = () => {
      if (!v.paused) {
        v.pause();
        const btn = wrap.querySelector('.reel-btn');
        btn && btn.classList.remove('hide');
      }
    };
    wrap.addEventListener('mouseleave', leave);
    wrap.addEventListener('pointerleave', leave);
  });
}

function autoPlayOnHover() {
  const isHoverable = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (!isHoverable) return;

  document.querySelectorAll('#reels .reel video').forEach((v) => {
    const wrap = v.closest('.reel');
    const enter = () => {
      document.querySelectorAll('#reels video').forEach((o) => {
        if (o !== v) {
          o.pause();
          const ob = o.closest('.reel')?.querySelector('.reel-btn');
          ob && ob.classList.remove('hide');
        }
      });
      v.muted = false;
      v.setAttribute('controls', '');
      v.play().catch(() => {});
    };
    wrap.addEventListener('mouseenter', enter);
    wrap.addEventListener('pointerenter', enter);
  });
}
