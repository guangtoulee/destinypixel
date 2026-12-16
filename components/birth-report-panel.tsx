"use client";

import { useEffect, useRef, useState } from "react";
import { useFormStatus } from "react-dom";
import { ArrowRight, CalendarDays, ChevronDown, Loader2, Orbit, ShieldCheck, SunMoon } from "lucide-react";
import { createFusionReportAction } from "@/app/actions";
import { birthDateHandoffEvent, resumeBirthDate, updateBirthDateDraft, clearBirthDateDraft } from "@/lib/birth-date-handoff";
import { mobileFlowCopy } from "@/lib/mobile-flow-copy";
import { resolveCity } from "@/lib/geo/cities";
import type { birthPanelCopy } from "@/lib/birth-panel-copy";
import type { HomeReportOffer } from "@/lib/home-offer";
import { contentLocale, type ReportLocale } from "@/lib/report-i18n";
import { sectionHref } from "@/lib/locale-links";
import "./destiny-editorial.css";

function WhiteSubmitButton({
  label,
  pendingLabel,
}: {
  label: string;
  pendingLabel: string;
}) {
  const { pending } = useFormStatus();

  return (
    <button type="submit" disabled={pending}>
      {pending ? (
        <>
          <Loader2 className="loading-icon" size={17} aria-hidden="true" />
          {pendingLabel}
        </>
      ) : (
        <>
          {label}
          <ArrowRight size={17} aria-hidden="true" />
        </>
      )}
    </button>
  );
}

export default function BirthReportPanel({
  text, locale, initialError, reportOffer, collapsible = false,
}: {
  text: ReturnType<typeof birthPanelCopy>;
  locale: ReportLocale;
  initialError?: string;
  reportOffer: HomeReportOffer;
  collapsible?: boolean;
}) {
  const copyLocale = contentLocale(locale);
  const offerText = text.offer;
  const freeHref = sectionHref("/discover", locale);
  const [birthDate, setBirthDate] = useState("");
  const [formError, setFormError] = useState(initialError ?? "");
  const [carriedBirthday, setCarriedBirthday] = useState(false);
  const [birthPlace, setBirthPlace] = useState("");
  const [cityTouched, setCityTouched] = useState(false);
  const flow = mobileFlowCopy[locale];
  const matchedCity = birthPlace.trim() ? resolveCity(birthPlace) : undefined;
  const cityInvalid = cityTouched && Boolean(birthPlace.trim()) && !matchedCity;
  const birthDateRef = useRef<string | null>(null);
  const birthDateInputRef = useRef<HTMLInputElement>(null);
  const [pillar, setPillar] = useState("");
  const cardName = text.names[pillar];
  const placeName = text.locations.find(city => city.id === matchedCity?.id)?.name;

  useEffect(() => {
    let expiryTimer: ReturnType<typeof setTimeout> | undefined;
    let resumed = false;
    function restoreBirthday() {
      clearTimeout(expiryTimer);
      try {
        const draft = resumeBirthDate(window.sessionStorage);
        if (draft) {
          resumed = true;
          window.history.replaceState({ ...window.history.state, destinyBirthdayFlow: true }, "", window.location.href);
          void updatePreviewFromDate(draft.birthDate);
          setCarriedBirthday(true);
          expiryTimer = setTimeout(() => { resumeBirthDate(window.sessionStorage); }, Math.max(0, draft.expiresAt - Date.now()));
        } else if (resumed || window.history.state?.destinyBirthdayFlow) {
          void updatePreviewFromDate("");
          setCarriedBirthday(false);
        }
        if (draft || resumed || window.history.state?.destinyBirthdayFlow) {
          // Browsers can restore native form values after pageshow, independently of React state.
          requestAnimationFrame(() => {
            if (birthDateInputRef.current) birthDateInputRef.current.value = draft?.birthDate ?? "";
          });
        }
      } catch { /* Disabled storage must not block the form. */ }
    }
    restoreBirthday();
    window.addEventListener("pageshow", restoreBirthday);
    window.addEventListener(birthDateHandoffEvent, restoreBirthday);
    const now = new Date();
    if (birthDateInputRef.current) {
      birthDateInputRef.current.max = `${Math.min(now.getFullYear(), 2100)}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
    }
    return () => {
      clearTimeout(expiryTimer);
      window.removeEventListener("pageshow", restoreBirthday);
      window.removeEventListener(birthDateHandoffEvent, restoreBirthday);
    };
  }, []);

  useEffect(() => {
    if (initialError) document.getElementById("report")?.scrollIntoView({ block: "start" });
  }, [initialError]);

  async function updatePreviewFromDate(value: string) {
    if (value === birthDateRef.current) return;
    setBirthDate(value);
    setPillar("");
    birthDateRef.current = value;
    try { updateBirthDateDraft(window.sessionStorage, value); } catch { /* Optional storage. */ }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return;
    try {
      const { Solar } = await import("lunar-javascript");
      if (birthDateRef.current !== value) return;
      const [year, month, day] = value.split("-").map(Number);
      const result = Solar.fromYmdHms(year, month, day, 12, 0, 0).getLunar().getDayInGanZhi();
      setPillar(result);
    } catch {
      // The decorative preview must not prevent submitting a valid birth form.
    }
  }

  const reportDetails = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    const openReport = () => {
      if (reportDetails.current && (window.location.hash === "#report" || initialError)) {
        reportDetails.current.open = true;
      }
    };
    openReport();
    window.addEventListener("hashchange", openReport);
    return () => window.removeEventListener("hashchange", openReport);
  }, [initialError]);
  const reportPanel = (
      <section className="editorial-report white-container" id={collapsible ? "report-form" : "report"}>
        <div className="editorial-report-copy">
          <p className="white-kicker">{text.method.eyebrow}</p>
          <h2>{text.method.title}</h2>
          <p>{text.method.description}</p>
          <div className="editorial-report-benefits">
            {text.method.items.map((item, i) => (
              <article key={item.title}><span>0{i+1}</span><div><h3>{item.title}</h3><p>{item.body}</p></div></article>
            ))}
          </div>
          <a className="editorial-text-link" href={sectionHref("/tuteng", locale)}>
            {copyLocale === "zh" ? text.totemLink : locale === "ru" ? "Исследовать тотем рождения" : "Explore your interactive Birth Totem"}
            <ArrowRight size={16} aria-hidden="true" />
          </a>
        </div>
          <div className="white-form-panel">
            <div className="white-form-panel__header">
              <span>
                <SunMoon size={16} aria-hidden="true" />
              </span>
              <div>
                <strong>{text.sample}</strong>
                <p>{birthDate && cardName ? cardName : copyLocale === "zh" ? text.inputHint : locale === "ru" ? "Дата, время и город рождения" : "Your birth date, time and place"}</p>
              </div>
            </div>

            <form action={createFusionReportAction} data-analytics-form="birth_report" noValidate onInput={() => setFormError("")} onSubmit={event => {
              const form = event.currentTarget;
              const reject = (field: string, code: string) => {
                event.preventDefault();
                setFormError(text.errors[code] ?? flow.cityError);
                const input = form.elements.namedItem(field) as HTMLInputElement;
                input.focus();
                requestAnimationFrame(() => input.scrollIntoView({ block: "center", behavior: "instant" }));
              };
              const name = form.elements.namedItem("name") as HTMLInputElement;
              const date = form.elements.namedItem("birthDate") as HTMLInputElement;
              const time = form.elements.namedItem("birthTime") as HTMLInputElement;
              if (!name.value.trim()) { reject("name", "missing-birth-name"); return; }
              if (!date.value || !date.checkValidity()) { reject("birthDate", "missing-birth-date"); return; }
              if (!time.value || !time.checkValidity()) { reject("birthTime", "missing-birth-time"); return; }
              if (!resolveCity(birthPlace)) { setCityTouched(true); reject("birthPlace", "unsupported-birth-city"); return; }
              try { clearBirthDateDraft(window.sessionStorage); } catch { /* Clear before a valid report submission leaves this flow. */ }
            }}>
              {formError && <p id="report-form-error" role="alert" className="editorial-form-error">{formError}</p>}
              {carriedBirthday && <p className="white-field white-field--full editorial-carried-date" role="status">{flow.carried}</p>}
              <input type="hidden" name="locale" value={locale} />
              <label className="white-field white-field--full">
                <span>{text.hero.name}</span>
                <input
                  name="name"
                  maxLength={100}
                  type="text"
                  placeholder={
                    copyLocale === "zh"
                      ? text.placeholder
                      : locale === "ru"
                        ? "Ваше имя"
                        : "Your name"
                  }
                  required
                />
              </label>
              <label className="white-field">
                <span>{text.hero.date}</span>
                <input
                  name="birthDate"
                  type="date"
                  min="1800-01-01"
                  max="2100-12-31"
                  value={birthDate}
                  ref={birthDateInputRef}
                  onChange={(event) => updatePreviewFromDate(event.target.value)}
                  onInput={(event) => updatePreviewFromDate(event.currentTarget.value)}
                  required
                />
              </label>
              <label className="white-field">
                <span>{text.hero.time}</span>
                <input name="birthTime" type="time" required />
              </label>
              <div className="white-field white-field--full">
                <span>{text.hero.gender}</span>
                <div className="white-gender" role="radiogroup" aria-label={text.hero.gender}>
                  <label>
                    <input type="radio" name="gender" value="female" defaultChecked />
                    <span aria-hidden="true">♀</span>
                    {text.hero.female}
                  </label>
                  <label>
                    <input type="radio" name="gender" value="male" />
                    <span aria-hidden="true">♂</span>
                    {text.hero.male}
                  </label>
                </div>
              </div>
              <label className="white-field white-field--full">
                <span>{text.hero.city}</span>
                <input
                  name="birthPlace"
                  type="search"
                  value={birthPlace}
                  onChange={event => {
                    const value = event.currentTarget.value;
                    setBirthPlace(value);
                    setCityTouched(false);
                    event.currentTarget.setCustomValidity(value.trim() && !resolveCity(value) ? flow.cityError : "");
                  }}
                  onBlur={() => setCityTouched(true)}
                  aria-invalid={cityInvalid}
                  aria-describedby={cityInvalid ? "report-city-help report-city-error" : "report-city-help"}
                  list="white-city-options"
                  placeholder={text.hero.cityPlaceholder}
                  required
                />
              </label>
              <div className="white-field white-field--full editorial-city-feedback">
                <p id="report-city-help">{flow.cityHelp}</p>
                {cityInvalid && <p id="report-city-error" role="alert">{flow.cityError}</p>}
                {matchedCity && <p role="status">{flow.cityMatched} {placeName}</p>}
              </div>
              <datalist id="white-city-options">
                {text.locations.map(city => (
                  <option key={city.id} value={city.label}>{city.description}</option>
                ))}
              </datalist>

              <WhiteSubmitButton label={text.hero.submit} pendingLabel={text.hero.pending} />
            </form>

            <p className="white-form-note" style={{ display: "block" }}>{reportOffer.available && reportOffer.amount ? offerText.note.replace("{price}", reportOffer.amount) : offerText.unavailable} <a href={locale === "en" ? "/product-facts" : `/product-facts?locale=${locale}`}>{offerText.details}</a></p>
            <p className="white-form-note">
              <ShieldCheck size={14} aria-hidden="true" />
              {text.hero.privacy} <a href={copyLocale === "zh" ? "/privacy?locale=zh" : "/privacy"}>{copyLocale === "zh" ? text.dataUse : "Data use"}</a> · <a href={copyLocale === "zh" ? "/service?locale=zh" : "/service"}>{copyLocale === "zh" ? text.guide : "Report guide"}</a>
            </p>
            {!collapsible && <a className="white-totem-entry" href={sectionHref("/tuteng", locale)}>
              <Orbit size={15} aria-hidden="true" />
              {copyLocale === "zh"
                ? text.explore
                : locale === "ru"
                  ? "Создать интерактивный тотем"
                  : "Generate an interactive Birth Totem"}
              <ArrowRight size={14} aria-hidden="true" />
            </a>}
            <a className="white-totem-entry" href={freeHref}>
              <CalendarDays size={15} aria-hidden="true" />
              {copyLocale === "zh"
                ? text.birthday
                : locale === "ru" ? "Знаете только дату рождения? Найдите бесплатную карточку" : "Only know your birthday? Find your free character card"}
              <ArrowRight size={14} aria-hidden="true" />
            </a>
          </div>

      </section>
  );
  if (!collapsible) return reportPanel;
  return (
    <div className="white-site editorial-home gateway-report">
      <details ref={reportDetails} id="report" open={initialError ? true : undefined}>
        <summary><CalendarDays size={19} aria-hidden />{text.summary}<ChevronDown size={19} aria-hidden /></summary>
        {reportPanel}
      </details>
    </div>
  );
}
