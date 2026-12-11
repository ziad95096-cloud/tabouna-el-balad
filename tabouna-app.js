/* ==========================================================================
   تشغيل الصفحة
   القرار: كل حاجة بتتبني من الملفات اللي جانبها (بيانات + دوال). الصفحة
   نفسها مفيهاش أسعار ولا مواعيد مكتوبة، عشان مفيش نسختين يتعارضوا.
   ========================================================================== */

import { SA3AT, sa3aNas, hala2, delwa2ti, jsonLdSa3at } from "./tabouna-sa3at.js";
import { ersimMenyu } from "./tabouna-menu.js";
import { bniSalla, zid } from "./tabouna-salla.js";
import { bniHagz } from "./tabouna-hagz.js";
import { bniTanbih, iftahTanbih, NUSUS } from "./tabouna-tanbih.js";

/* ---- ساعات العمل: الجدول + الحالة، من SA3AT ---- */

function ersimSa3at() {
  const jadwal = document.querySelector("[data-sa3at-jadwal]");
  const now = delwa2ti();
  if (jadwal) {
    jadwal.replaceChildren();
    SA3AT.week.forEach((d) => {
      const li = document.createElement("li");
      li.dataset.alYom = d.i === now.yom ? "1" : "0";
      li.innerHTML = `<span class="yom">${d.ar}</span><span class="sa3a">${sa3aNas(d.open)} – ${sa3aNas(d.close)}</span>`;
      jadwal.appendChild(li);
    });
  }
  const h = hala2();
  document.querySelectorAll("[data-hala-nas]").forEach((el) => (el.textContent = h.nas));
  document.querySelectorAll("[data-hala-nuqta]").forEach((el) => el.classList.toggle("maghluq", !h.fateh));
}

/* ---- JSON-LD: بيتولد من نفس SA3AT ---- */

function hottJsonLd() {
  const ld = {
    "@context": "https://schema.org",
    "@type": "Restaurant",
    name: "طابونة البلد (نموذج تجريبي)",
    description:
      "صفحة نموذج تجريبي لمطعم مشويات وطواجن وبيتزا حجر، من إعداد زياد السيد لعرضها على أصحاب المطاعم. مفيش مطعم حقيقي بالاسم ده.",
    servesCuisine: ["مشويات", "طواجن", "بيتزا"],
    priceRange: "10–950 ج.م",
    currenciesAccepted: "EGP",
    openingHoursSpecification: jsonLdSa3at()
    // مفيش telephone ولا address: مفيش مطعم حقيقي، فمش بنخترع بيانات اتصال.
  };
  const tag = document.createElement("script");
  tag.type = "application/ld+json";
  tag.id = "tabouna-jsonld";
  tag.textContent = JSON.stringify(ld);
  document.head.appendChild(tag);
}

/* ---- ظهور هادي للأقسام ---- */

function harakaZuhur() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const muraqib = new IntersectionObserver(
    (madkhalat) => {
      madkhalat.forEach((m) => {
        if (m.isIntersecting) {
          m.target.style.opacity = "1";
          m.target.style.transform = "none";
          muraqib.unobserve(m.target);
        }
      });
    },
    { rootMargin: "0px 0px -8% 0px" }
  );
  document.querySelectorAll("[data-zuhur]").forEach((el, i) => {
    el.style.opacity = "0";
    el.style.transform = "translateY(14px)";
    el.style.transition = `opacity .5s ease ${Math.min(i, 4) * 60}ms, transform .5s ease ${Math.min(i, 4) * 60}ms`;
    muraqib.observe(el);
  });
}

/* ---- روابط وزراير عامة ---- */

function shabbik() {
  document.querySelectorAll("[data-tawasul]").forEach((z) =>
    z.addEventListener("click", (e) => {
      e.preventDefault();
      iftahTanbih(NUSUS.tawasul);
    })
  );
  document.querySelectorAll("[data-zuhur-alam]").forEach((z) =>
    z.addEventListener("click", () => {
      document.querySelector("#menyu")?.scrollIntoView({ behavior: "smooth" });
    })
  );
  const sana = document.querySelector("[data-sana]");
  if (sana) sana.textContent = String(new Date().getFullYear());
}

/* ---- بدء ---- */

bniTanbih();
ersimSa3at();
hottJsonLd();
ersimMenyu({ alaIdafa: (id) => zid(id) });
bniSalla();
bniHagz();
shabbik();
harakaZuhur();

// الحالة بتتحدث كل دقيقة، لو الصفحة مفتوحة وقت الفتح أو القفل
setInterval(ersimSa3at, 60_000);

// كل مرة الصفحة ترجع من الكاش في الرجوع، السلة تتقري من جديد
window.addEventListener("pageshow", (e) => { if (e.persisted) location.reload(); });
