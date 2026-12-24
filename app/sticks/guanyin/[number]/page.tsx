import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteFooterV2, SiteHeaderV2 } from "@/components/v2/site-chrome";
import { absoluteUrl } from "@/lib/seo";
import { guanyinLots, guanyinPath, guanyinLookup, guanyinSign, validLot } from "@/lib/sticks/guanyin";
import { guanyinPublishedAt, guanyinReadingModifiedAt, indexableGuanyin, publishedGuanyin } from "@/lib/sticks/guanyin-publication";
import { guanyinGuides } from "@/lib/sticks/guanyin-guides";
import { ShareLink } from "./share-link";
import s from "../collection.module.css";

type Props = { params: Promise<{number:string}> };

function lot(value: string) {
  const n = validLot(value);
  if (!n) notFound();
  const guide = publishedGuanyin.includes(n) ? guanyinGuides[n] : undefined;
  const row = guanyinLots[n-1];
  return { n, row, guide, url:absoluteUrl(guanyinPath + "/" + n), title:"Guanyin Stick " + n + " · " + row.title };
}

export async function generateMetadata({params}: Props): Promise<Metadata> {
  const { n, row, guide, url, title } = lot((await params).number);
  return {
    title:{ absolute: title + " | DestinyPixel" }, description:row.meaning, alternates:{canonical:url},
    robots: { index: indexableGuanyin.includes(n), follow:true },
    openGraph: {title, description:row.meaning, url, type:guide ? "article" : "website", locale:"en_US"},
  };
}

export default async function Reading({params}: Props) {
  const { n, row, guide, url, title } = lot((await params).number);
  const grade = guanyinSign(n,"en").level;
  const crumbs = [
    ["Home","/"],["Fortune sticks","/sticks"],["Guanyin",guanyinPath],["No. " + n,url],
  ];
  const modified = guanyinReadingModifiedAt(n);
  const schema = {
    "@context":"https://schema.org", "@graph":[
      {"@type":"BreadcrumbList", itemListElement:crumbs.map(([name, path],i) => ({
        "@type":"ListItem",position:i+1,name,item:absoluteUrl(path),
      }))},
      ...(guide ? [
        {"@type":"Article",headline:title,description:row.meaning,datePublished:guanyinPublishedAt,dateModified:modified,
          author:{"@type":"Organization",name:"DestinyPixel Editorial",url:absoluteUrl("/about")},
          mainEntityOfPage:url,inLanguage:"en",url,citation:row.url},
        {"@type":"FAQPage",inLanguage:"en",mainEntity:[{"@type":"Question", name:guide.faq[0], acceptedAnswer:{"@type":"Answer",text:guide.faq[1]}}]},
      ] : []),
    ],
  };
  const lookup = guanyinLookup(n);
  return <main className={s.page} lang="en" data-server-localized>
    <SiteHeaderV2 locale="en" current="sticks" basePath={guanyinPath} locales={["en"]}/>
    <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(schema).replace(/</g,"\\u003c")}}/>
    <article className={s.article}>
      <nav className={s.crumb} aria-label="Breadcrumb">{crumbs.map(([name,path],i) =>
        i === crumbs.length-1 ? <span key={name}>{name}</span> : <a key={name} href={path}>{name}</a>)}</nav>
      <p className={s.kicker}>{grade} lot · <span lang="zh-Hant">{row.grade} · {row.story}</span></p>
      <h1>{title}</h1>
      <p className={s.byline}>DestinyPixel Editorial · {modified !== guanyinPublishedAt && "Updated "}<time dateTime={modified}>{new Date(modified).toLocaleDateString("en-GB", { timeZone:"UTC", day:"numeric", month:"long", year:"numeric" })}</time></p>
      <div className={s.poem}>
        <blockquote lang="zh-Hant">{row.verse.map((line,i) => <span key={i}>{line}</span>)}</blockquote>
        <div><strong>English rendering</strong><p>{row.en}</p></div>
      </div>
      <p className={s.credit}>Traditional Chinese verse, grade and story title from the <a href={row.url} hrefLang="zh-Hant">Hong Kong Chinese Temples Committee, lot {n} ↗</a>. The English rendering and reflections are by DestinyPixel. Compare the first line if your slip comes from another temple.</p>
      {n===33 && <p>Earlier editions of this site showed a lamp in search of fire here. That image appears in <a href={guanyinLookup(10)}>lot 10</a> of this collection.</p>}
      {guide ? <>
        <h2>The story behind the lot</h2><p>{guide.story}</p>
        <h2>Reading the verse today</h2>{guide.reading.map((para,i) => <p key={i}>{para}</p>)}
        <h2>Four questions to take away</h2>
        <dl className={s.questions}>{guide.questions.map((text,i) => <div key={i}>
          <dt>{["Love","Work","Money","Health"][i]}</dt><dd>{text}</dd></div>)}</dl>
        <h2>{guide.faq[0]}</h2><p>{guide.faq[1]}</p>
      </> : <><h2>One way to read this image</h2><p>{row.meaning}</p><p>{row.question}</p></>}
      <footer>
        <p>Use this reading for cultural reflection. It cannot predict an outcome or replace professional care or advice. An AI interpretation runs only when you request it.</p>
        <div className={s.actions}>
          <a href={lookup.replace("#oracle-reading","#interpret")}>Explore lot {n} with AI ↗</a>
          <Link href="/sticks">Draw or look up a stick</Link>
          <ShareLink url={url} />
        </div>
        <nav className={s.related}>
          <Link href={guanyinPath+"#lot-"+n}>All 100 lots</Link>
          <Link href="/journal/fortune-stick-number-and-edition">Compare editions</Link>
          <Link href="/learn">Learning library</Link>
        </nav>
      </footer>
    </article>
    <SiteFooterV2 locale="en"/>
  </main>;
}
