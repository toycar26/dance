import { useCallback, useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { scrollMainToHash } from "../lib/scroll";
import { CatalogDetail } from "../components/CatalogDetail";
import { GlassFolderCard } from "../components/GlassFolderCard";
import { campuses, communities, mountainSites, site } from "../lib/catalog";
import type { PlaceStory } from "../types";

const sections: { id: string; title: string; intro: string; items: PlaceStory[]; testId: string }[] = [
  {
    id: "community",
    title: "进入社区",
    testId: "section-community",
    intro: "社区点是城里的练习场。示例记录只说明课怎么上，不代表已经和某个居委会签约。",
    items: communities,
  },
  {
    id: "campus",
    title: "进入校园",
    testId: "section-campus",
    intro: "校园条目写成「某一所学校」而不是点名合作单位。正式协议签订后再改名称。",
    items: campuses,
  },
  {
    id: "mountain",
    title: "山那边",
    testId: "section-mountain",
    intro: "支教短课送到教学点。儿童不出镜，除非事先有监护人的同意。下面的故事都是示例。",
    items: mountainSites,
  },
];

type PlaceDetail = PlaceStory & { section: string };

export function MeiyuPage() {
  const { hash } = useLocation();
  const [detail, setDetail] = useState<PlaceDetail | null>(null);
  const sourceRef = useRef<HTMLElement | null>(null);
  const closeDetail = useCallback(() => setDetail(null), []);

  useEffect(() => {
    document.title = "赋能美育 · 鼓舞潇湘";
  }, []);

  useEffect(() => {
    scrollMainToHash(hash);
  }, [hash]);

  return (
    <div className="page">
      <header className="page-hd">
        <h1>赋能美育</h1>
        <p className="lede">同一批舞蹈进社区、进校园，再沿「山那边」送到教学点。每个点留下地点、故事和媒体空位。</p>
        <p className="lede dim">{site.sampleBanner}</p>
      </header>
      <nav className="subnav" aria-label="美育分节">
        <a href="#community">进入社区</a>
        <a href="#campus">进入校园</a>
        <a href="#mountain">山那边</a>
      </nav>
      {sections.map((section) => (
        <section key={section.id} id={section.id} data-testid={section.testId}>
          <h2>{section.title}</h2>
          <p className="section-note">
            {section.intro} 当前台账 {section.items.length} 条。
          </p>
          <div className="cards">
            {section.items.map((item, index) => (
              <GlassFolderCard
                key={item.id}
                title={item.title}
                meta={item.place}
                wash={index + section.title.length}
                active={detail?.id === item.id}
                onOpen={(source) => {
                  sourceRef.current = source;
                  setDetail({ ...item, section: section.title });
                }}
              />
            ))}
          </div>
        </section>
      ))}
      {detail ? (
        <CatalogDetail
          title={detail.title}
          meta={`${detail.section} · ${detail.place}`}
          body={detail.story}
          mediaIds={detail.mediaIds}
          sample={detail.sample}
          source={sourceRef.current}
          onClose={closeDetail}
        />
      ) : null}
    </div>
  );
}
