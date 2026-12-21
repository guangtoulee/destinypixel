import { TrustPage } from "@/components/trust-page";
import { normalizeReportLocale } from "@/lib/report-i18n";
import { trustMetadata } from "@/lib/trust-pages";

type Props = { searchParams: Promise<{ locale?: string }> };

export async function generateMetadata({ searchParams }: Props) {
  return trustMetadata("/terms", normalizeReportLocale((await searchParams).locale ?? "en"));
}

export default async function Page({ searchParams }: Props) {
  return <TrustPage path="/terms" locale={normalizeReportLocale((await searchParams).locale ?? "en")} />;
}
