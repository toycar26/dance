import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { scrollMainToHash } from "../lib/scroll";
import { MediaRow } from "../components/MediaSlot";
import { SampleBadge } from "../components/Panel";
import { StatStrip } from "../components/StatStrip";
import {
  countyById,
  courses,
  danceById,
  ethnicById,
  originalWorks,
  programs,
  publishedStats,
  repertoire,
  site,
  textbooks,
  workById,
} from "../lib/catalog";

export function TransformPage() {
  const { hash } = useLocation();

  useEffect(() => {
    document.title = "双创转化 · 鼓舞潇湘";
  }, []);

  useEffect(() => {
    scrollMainToHash(hash);
  }, [hash]);

  return (
    <div className="page">
      <header className="page-hd">
        <h1>双创转化</h1>
        <p className="lede">
          舞台转换把村寨舞蹈重排成可演出的作品，教育资源转换写成教材和课程。公布口径仍是 18 场专题演出、100+ 部舞台作品、60+ 部原创；下面的卡片是已经录入的示例。
        </p>
        <p className="lede dim">{site.sampleBanner}</p>
      </header>
      <nav className="subnav" aria-label="双创分节">
        <a href="#stage">舞台转换</a>
        <a href="#works">原创作品</a>
        <a href="#edu">教育资源转换</a>
      </nav>

      <section id="stage" data-testid="section-stage">
        <h2>舞台转换</h2>
        <StatStrip items={publishedStats.stage} />
        <h3>专题演出</h3>
        <div className="cards">
          {programs.map((program) => (
            <article key={program.id} className="card" data-testid={`program-${program.id}`}>
              <MediaRow ids={program.mediaIds} compact />
              <h3>
                <SampleBadge on={program.sample} /> {program.title}
              </h3>
              <p className="meta">
                {program.date} · {program.place}
              </p>
              <p>{program.synopsis}</p>
              <p className="meta">
                原创：
                {program.workIds.map((id) => workById.get(id)?.title ?? id).join("、") || "未挂接"}
              </p>
            </article>
          ))}
        </div>

        <h3 id="works">原创作品</h3>
        <p className="section-note">公布口径 60+。这里是台账里的 {originalWorks.length} 部示例，点非遗传承页的「原创作品」也会到这一节。</p>
        <div className="cards" data-testid="original-works">
          {originalWorks.map((work) => (
            <article key={work.id} className="card">
              <MediaRow ids={work.mediaIds} compact />
              <h3>
                <SampleBadge on={work.sample} /> 《{work.title}》
              </h3>
              <p className="meta">
                {work.year} · {work.durationMin} 分钟 ·{" "}
                {work.ethnicGroupIds.map((id) => ethnicById.get(id)?.name ?? id).join("、")}
              </p>
              <p>{work.synopsis}</p>
              <p className="meta">
                {work.danceTypeIds.map((id) => danceById.get(id)?.name ?? id).join("、")}
              </p>
            </article>
          ))}
        </div>

        <h3 id="repertoire">舞台作品库</h3>
        <p className="section-note">公布口径 100+ 部舞台作品。下面 {repertoire.length} 条是已录入的改编短章，每条都留了图片和视频空位。</p>
        <ul className="rep-list" data-testid="repertoire-list">
          {repertoire.map((item) => (
            <li key={item.id}>
              <div>
                <h3>
                  <SampleBadge on={item.sample} /> {item.title}
                </h3>
                <p className="meta">
                  {ethnicById.get(item.ethnicGroupId)?.name} · {countyById.get(item.countyId)?.name} · {item.form}
                </p>
                <p>{item.summary}</p>
              </div>
              <MediaRow ids={item.mediaIds} compact />
            </li>
          ))}
        </ul>
      </section>

      <section id="edu" data-testid="section-edu">
        <h2>教育资源转换</h2>
        <p className="section-note">教材和课程使用同一套媒体空位：封面或课堂照片、一段视频。文件按 manifest 里的路径放入即可。</p>
        <h3 id="books">教材</h3>
        <div className="cards" data-testid="textbooks">
          {textbooks.map((book) => (
            <article key={book.id} className="card">
              <MediaRow ids={book.mediaIds} compact />
              <h3>
                <SampleBadge on={book.sample} /> 《{book.title}》
              </h3>
              <p className="meta">适用：{book.audience}</p>
              <p>{book.synopsis}</p>
            </article>
          ))}
        </div>
        <h3 id="courses">课程</h3>
        <div className="cards" data-testid="courses">
          {courses.map((course) => (
            <article key={course.id} className="card">
              <MediaRow ids={course.mediaIds} compact />
              <h3>
                <SampleBadge on={course.sample} /> {course.title}
              </h3>
              <p className="meta">{course.hours}</p>
              <p>{course.synopsis}</p>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
