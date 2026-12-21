import { absoluteUrl, makePageMetadata, routeSeo, canonicalPagePath } from "@/lib/seo";
import { journalLanguageTags } from "@/lib/locale-links";
import type { ReportLocale } from "@/lib/report-i18n";

export function InsightPageSchema({page,locale}: {
  page: "insights" | "palm" | "face" | "oracle";
  locale: ReportLocale;
}) {
  const seo = routeSeo[page];
  const meta = makePageMetadata({...seo,locale});
  const url = absoluteUrl(canonicalPagePath(seo.path,locale));
  const name = (meta.title as { absolute: string }).absolute;
  const schema = {
    "@context":"https://schema.org", "@type":"WebPage", url,
    name, description:meta.description, inLanguage:journalLanguageTags[locale],
    breadcrumb:{ "@type":"BreadcrumbList",itemListElement:[
      { "@type":"ListItem",position:1,name:"DestinyPixel",item:absoluteUrl(canonicalPagePath("/",locale)) },
      { "@type":"ListItem",position:2,name,item:url },
    ]},
  };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(schema).replace(/</g,"\\u003c")}}/>;
}
