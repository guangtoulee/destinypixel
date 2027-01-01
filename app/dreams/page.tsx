import { dreamLocale } from "@/lib/dreams/paths";
import { dreamMetadata } from "@/lib/dreams/metadata";
import { searchIndex } from "@/lib/dreams/catalog";
import { dreamCopy } from "@/lib/dreams/copy";
import { DreamPage, FrequentlyAsked } from "./shared";
import { Browse } from "./browse";
import styles from "./dreams.module.css";

type Props = { searchParams: Promise<{ locale?: string }> };
export async function generateMetadata({ searchParams }: Props) {
  return dreamMetadata(dreamLocale((await searchParams).locale));
}
export default async function Dictionary({ searchParams }: Props) {
  const locale = dreamLocale((await searchParams).locale);
  const c = dreamCopy(locale);
  return (
    <DreamPage
      locale={locale}
      after={
        <div className={styles.narrow}>
          <FrequentlyAsked title={c.faq} faqs={c.faqs} />
        </div>
      }
    >
      <Browse locale={locale} c={c.browse} index={searchIndex(locale)} />
    </DreamPage>
  );
}
