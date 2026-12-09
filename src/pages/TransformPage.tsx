import { useCallback, useEffect, useRef, useState, type MouseEvent } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { scrollMainToHash } from "../lib/scroll";
import { CatalogDetail } from "../components/CatalogDetail";
import { GlassFolderCard } from "../components/GlassFolderCard";
import { courses, site, textbooks } from "../lib/catalog";
import { StageView } from "./transform/StageView";
import { flySharedTitle, titleFlightActive } from "./transform/titleFlight";

type EduDetail = {
  title: string;
  meta: string;
  body: string;
  mediaIds: string[];
  sample: boolean;
};

export function TransformPage() {
  const navigate = useNavigate();
  const { hash } = useLocation();
  const edu = hash === "#edu" || hash === "#books" || hash === "#courses";
  const [detail, setDetail] = useState<EduDetail | null>(null);
  const sourceRef = useRef<HTMLElement | null>(null);
  const closeDetail = useCallback(() => setDetail(null), []);

  useEffect(() => {
    document.title = edu ? "教育资源 · 双创转化" : "双创转化 · 鼓舞潇湘";
  }, [edu]);

  useEffect(() => {
    if (titleFlightActive()) return;
    if (hash === "#edu" || hash === "#stage") scrollMainToHash(hash, 0, "auto");
    else if (hash === "#books" || hash === "#courses") scrollMainToHash(hash, 64, "auto");
  }, [hash]);

  useEffect(() => {
    const main = document.querySelector(".main");
    if (!(main instanceof HTMLElement)) return;
    let correcting = false;
    let lastTop = main.scrollTop;
    let lastFlight: "edu" | "stage" | null = null;
    let lastFlightAt = 0;

    const edgeOf = () => {
      const edu = document.getElementById("edu");
      if (!edu) return 0;
      return edu.getBoundingClientRect().top - main.getBoundingClientRect().top + main.scrollTop;
    };

    const goEdu = () => {
      const from = document.querySelector(".stage-edu");
      const to = document.getElementById("edu-title");
      const anchor = document.getElementById("edu");
      if (!(from instanceof HTMLElement) || !(to instanceof HTMLElement) || !(anchor instanceof HTMLElement)) return false;
      lastFlight = "edu";
      lastFlightAt = performance.now();
      return flySharedTitle({
        from,
        to,
        scrollAnchor: anchor,
        applyHash: () => navigate("#edu"),
      });
    };

    const goStage = () => {
      const from = document.querySelector(".edu-back");
      const to = document.getElementById("stage-title");
      const anchor = document.getElementById("stage");
      if (!(from instanceof HTMLElement) || !(to instanceof HTMLElement) || !(anchor instanceof HTMLElement)) return false;
      lastFlight = "stage";
      lastFlightAt = performance.now();
      return flySharedTitle({
        from,
        to,
        scrollAnchor: anchor,
        applyHash: () => navigate("#stage"),
      });
    };

    const onWheel = (event: WheelEvent) => {
      if (event.defaultPrevented || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
      if (event.target instanceof Element && event.target.closest(".rail, .deck, .work-row")) return;
      if (document.querySelector(".showstage.is-open")) return;
      const edge = edgeOf();
      if (edge < 8) return;
      const top = main.scrollTop;
      const onStage = top <= 2;
      const inSeam = top > 2 && top < edge - 2;
      const atEduTop = top >= edge - 2 && top <= edge + 8;
      const down = event.deltaY > 0;
      const cooling = performance.now() - lastFlightAt < 1500;

      if (titleFlightActive()) {
        event.preventDefault();
        return;
      }
      if ((onStage || inSeam) && down) {
        event.preventDefault();
        if (cooling && lastFlight === "stage") return;
        if (event.deltaY < 8) return;
        if (!goEdu()) {
          main.scrollTop = edge;
          if (window.location.hash !== "#edu") navigate("#edu");
        }
        return;
      }
      if ((inSeam || atEduTop) && !down) {
        event.preventDefault();
        if (cooling && lastFlight === "edu") return;
        if (event.deltaY > -8) return;
        if (!goStage()) {
          main.scrollTop = 0;
          if (window.location.hash !== "#stage") navigate("#stage");
        }
      }
    };

    const onScroll = () => {
      const top = main.scrollTop;
      const delta = top - lastTop;
      if (correcting || titleFlightActive()) {
        lastTop = top;
        return;
      }
      const edge = edgeOf();
      if (edge > 8 && top > 2 && top < edge - 2) {
        correcting = true;
        const dest = delta >= 0 ? edge : 0;
        main.scrollTop = dest;
        lastTop = dest;
        correcting = false;
        const next = dest === 0 ? "#stage" : "#edu";
        if (window.location.hash !== next) navigate(next, { replace: true });
        return;
      }
      lastTop = top;
    };

    main.addEventListener("wheel", onWheel, { passive: false });
    main.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      main.removeEventListener("wheel", onWheel);
      main.removeEventListener("scroll", onScroll);
    };
  }, [navigate]);

  function onReturn(event: MouseEvent<HTMLAnchorElement>) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
    const to = document.getElementById("stage-title");
    const anchor = document.getElementById("stage");
    if (!(to instanceof HTMLElement) || !(anchor instanceof HTMLElement)) return;
    const started = flySharedTitle({
      from: event.currentTarget,
      to,
      scrollAnchor: anchor,
      applyHash: () => navigate("#stage"),
    });
    if (started) event.preventDefault();
  }

  return (
    <>
      <StageView />
      <div className="page edu-page" id="edu">
      <a className="edu-back" href="#stage" onClick={onReturn}>
        专场演出<span>|</span>原创作品
      </a>
      <header className="page-hd">
        <h1 id="edu-title">教育资源转换</h1>
        <p className="lede">教材和课程仍从这里进入。舞台上的原创改由专场进入，不再单列 100 部以上的舞台作品库。</p>
        <p className="lede dim">{site.sampleBanner}</p>
      </header>

      <section data-testid="section-edu">
        <p className="section-note">教材和课程使用同一套媒体空位：封面或课堂照片、一段视频。文件按 manifest 里的路径放入即可。</p>
        <h3 id="books">教材</h3>
        <div className="cards" data-testid="textbooks">
          {textbooks.map((book, index) => (
            <GlassFolderCard
              key={book.id}
              title={`《${book.title}》`}
              meta={`教材 · ${book.audience}`}
              wash={index}
              active={detail?.title === `《${book.title}》`}
              onOpen={(source) => {
                sourceRef.current = source;
                setDetail({
                  title: `《${book.title}》`,
                  meta: `适用：${book.audience}`,
                  body: book.synopsis,
                  mediaIds: book.mediaIds,
                  sample: book.sample,
                });
              }}
            />
          ))}
        </div>
        <h3 id="courses">课程</h3>
        <div className="cards" data-testid="courses">
          {courses.map((course, index) => (
            <GlassFolderCard
              key={course.id}
              title={course.title}
              meta={`课程 · ${course.hours}`}
              wash={index + 1}
              active={detail?.title === course.title}
              onOpen={(source) => {
                sourceRef.current = source;
                setDetail({
                  title: course.title,
                  meta: course.hours,
                  body: course.synopsis,
                  mediaIds: course.mediaIds,
                  sample: course.sample,
                });
              }}
            />
          ))}
        </div>
      </section>
      {detail ? (
        <CatalogDetail
          title={detail.title}
          meta={detail.meta}
          body={detail.body}
          mediaIds={detail.mediaIds}
          sample={detail.sample}
          source={sourceRef.current}
          onClose={closeDetail}
        />
      ) : null}
      </div>
    </>
  );
}
