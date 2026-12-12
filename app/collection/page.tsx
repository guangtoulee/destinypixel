import type { Metadata } from "next";
import { ArrowUpRight, BookOpen, Sparkle } from "lucide-react";
import { normalizeReportLocale } from "@/lib/report-i18n";
import {
  journalLanguageLabels,
  journalLanguageTags,
  journalLocales,
} from "@/lib/journal-locales";
import { dayPillarCycle, pillarName } from "@/lib/day-pillar-library";
import { DeviceGallery } from "@/components/collection/device-gallery";
import styles from "@/components/collection/device-gallery.module.css";

const copy = {
  zh: {
    title: "本机收藏",
    device: "日柱意象 · 星命仪壁纸",
    note: "收藏只保存在当前浏览器，使用此浏览器的人都能查看。退出账号后仍会保留，清除站点数据会移除收藏。",
    account: "账号中的星盘与塔罗记录",
    portrait: "日柱意象",
    wallpaper: "星命仪壁纸",
    createPortrait: "用生日寻找意象",
    createWallpaper: "绘制星命仪",
    empty: "这里还没有收藏",
    guide: "在首页揭晓生日意象，或在星命仪里预览壁纸，再点「收藏到本机」。",
    loading: "正在打开收藏…",
    remove: "移除",
    confirm: "从本机收藏中移除这张图片？已下载的文件不受影响。",
    error: "无法打开本机收藏，请检查浏览器存储设置后刷新。",
    removeError: "移除失败，请重试。",
    view: "查看意象",
    preview: "预览",
    save: "下载 PNG",
    close: "关闭",
  },
  "zh-TW": {
    title: "本機收藏",
    device: "日柱意象 · 星命儀桌布",
    note: "收藏只保存在目前的瀏覽器，使用此瀏覽器的人都能查看。登出後仍會保留，清除網站資料會移除收藏。",
    account: "帳號中的星盤與塔羅紀錄",
    portrait: "日柱意象",
    wallpaper: "星命儀桌布",
    createPortrait: "用生日尋找意象",
    createWallpaper: "繪製星命儀",
    empty: "這裡還沒有收藏",
    guide: "在首頁揭曉生日意象，或在星命儀裡預覽桌布，再點「收藏至本機」。",
    loading: "正在開啟收藏…",
    remove: "移除",
    confirm: "從本機收藏中移除這張圖片？已下載的檔案不受影響。",
    error: "無法開啟本機收藏，請檢查瀏覽器儲存設定後重新整理。",
    removeError: "移除失敗，請再試一次。",
    view: "查看意象",
    preview: "預覽",
    save: "下載 PNG",
    close: "關閉",
  },
  en: {
    title: "Your collection",
    device: "Day Pillar portraits · Star Loom wallpapers",
    note: "Saved in this browser only. Anyone using it can see this art, even after you sign out. Clearing site data removes your collection.",
    account: "Birth charts and Tarot readings in your account",
    portrait: "Day Pillar",
    wallpaper: "Star Loom wallpaper",
    createPortrait: "Find your portrait",
    createWallpaper: "Open Star Loom",
    empty: "Choose your first piece",
    guide:
      "Reveal your birthday portrait on the homepage or preview a wallpaper in Star Loom, then choose “Save on device”.",
    loading: "Opening your collection…",
    remove: "Remove",
    confirm:
      "Remove this image from this browser? Your downloads will stay on your device.",
    error:
      "We couldn’t open your collection. Check your browser’s storage settings and reload.",
    removeError: "Unable to remove. Please try again.",
    view: "See portrait",
    preview: "Preview",
    save: "Download PNG",
    close: "Close",
  },
  ru: {
    title: "Моя коллекция",
    device: "Образы столпа дня · Обои звёздного круга",
    note: "Коллекция хранится только в этом браузере. Она видна всем, кто им пользуется, даже после выхода из аккаунта. Если очистить данные сайта, коллекция исчезнет.",
    account: "Карты рождения и расклады Таро в аккаунте",
    portrait: "Столп дня",
    wallpaper: "Обои звёздного круга",
    createPortrait: "Найти свой образ",
    createWallpaper: "Открыть звёздный круг",
    empty: "С чего начать коллекцию?",
    guide:
      "Откройте свой образ на главной странице или выберите обои в звёздном круге и нажмите «Сохранить на устройстве».",
    loading: "Открываем коллекцию…",
    remove: "Убрать",
    confirm:
      "Убрать изображение из коллекции этого браузера? Скачанные файлы останутся на устройстве.",
    error:
      "Не удалось открыть коллекцию. Проверьте настройки хранения данных в браузере и обновите страницу.",
    removeError: "Не удалось убрать изображение. Повторите попытку.",
    view: "Посмотреть образ",
    preview: "Посмотреть",
    save: "Скачать PNG",
    close: "Закрыть",
  },
};
type Props = { searchParams: Promise<{ locale?: string }> };
export async function generateMetadata({
  searchParams,
}: Props): Promise<Metadata> {
  const locale = normalizeReportLocale((await searchParams).locale || "en");
  return {
    title: copy[locale].title,
    description: copy[locale].device,
    robots: { index: false, follow: false },
    referrer: "no-referrer",
    alternates: { canonical: "/collection" },
  };
}
export default async function CollectionPage({ searchParams }: Props) {
  const locale = normalizeReportLocale((await searchParams).locale || "en");
  const c = copy[locale];
  const names = Object.fromEntries(
    dayPillarCycle.map((pillar) => [pillar, pillarName(pillar, locale)]),
  );
  const home = locale === "en" ? "/" : `/?locale=${locale}`;
  return (
    <main
      className={styles.page}
      lang={journalLanguageTags[locale]}
      data-server-localized
    >
      <header className={styles.bar}>
        <a href={home}>
          <Sparkle size={19} strokeWidth={1.25} aria-hidden /> DestinyPixel
        </a>
        <nav aria-label="Language">
          {journalLocales.map((l) => (
            <a
              key={l}
              lang={journalLanguageTags[l]}
              aria-current={locale === l ? "page" : undefined}
              href={`/collection?locale=${l}`}
            >
              {journalLanguageLabels[l]}
            </a>
          ))}
        </nav>
      </header>
      <div className={styles.content}>
        <section className={styles.cover}>
          <p>{c.device}</p>
          <h1>{c.title}</h1>
          <div>
            <a href={`${home}#home-quick-birthday`}>
              {c.createPortrait} <ArrowUpRight size={16} aria-hidden />
            </a>
            <a href={`/xingpan?locale=${locale}`}>
              {c.createWallpaper} <ArrowUpRight size={16} aria-hidden />
            </a>
          </div>
        </section>
        <div className={styles.info}>
          <p>{c.note}</p>
          <a href={`/account?locale=${locale}#celestial-records`}>
            <BookOpen size={16} aria-hidden />
            {c.account}
            <ArrowUpRight size={15} aria-hidden />
          </a>
        </div>
        <DeviceGallery copy={c} names={names} locale={locale} />
      </div>
    </main>
  );
}
