import { after } from "next/server";
import { json, route } from "@/lib/server/http";
import { isOwnerEmail, requireOwner } from "@/lib/server/owner";
import { LAUNCH_OFFER } from "@/lib/content/pricing";
import { impactConfigured, syncImpact, trackerLabel } from "@/lib/server/impact";
import { USD_PER_EUR } from "@/lib/server/shopify-billing";
import { db, must } from "@/lib/server/supabase";
import { isBotBrief } from "@/lib/server/waitlist";

// Tableau de bord du fondateur : MRR, ventes, inscrits et affiliation (montants en centimes d'euro).
const DAY = 86_400_000;
const isShopifyTester = (email: string) => /@shopify\.com$/i.test(email ?? "");
const PARIS_DAY = new Intl.DateTimeFormat("fr-CA", { timeZone: "Europe/Paris" });
const PARIS_HM = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Paris", hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
// Conversions en heure de Paris mises en cache : chaque date n'est calculée qu'une fois.
const memo = <T,>(f: (d: string) => T) => { const m = new Map<string, T>(); return (d: Date | string) => { const k = typeof d === "string" ? d : d.toISOString(); let v = m.get(k); if (v === undefined) { v = f(k); m.set(k, v); } return v; }; };
const parisDay = memo((d) => PARIS_DAY.format(new Date(d)));
const parisHM = memo((d) => PARIS_HM.format(new Date(d)));
const toEur = (cents: number, currency: string | null) => Math.round(currency === "USD" ? cents / USD_PER_EUR : cents);

type Dated = { created_at: string };

// Toutes les visites depuis `since`, lues par pages de 1 000 (limite d'une requête Supabase).
async function allSessions(since: string) {
  const rows: Record<string, any>[] = [];
  for (let from = 0; from < 200_000; from += 1000) {
    const { data, error } = await db().from("site_sessions").select("first_seen, last_seen, entry, source, device, country, pages, excluded")
      .gte("last_seen", since).order("first_seen").range(from, from + 999);
    if (error) return { data: null, error };
    rows.push(...(data ?? []));
    if (!data || data.length < 1000) break;
  }
  return { data: rows, error: null };
}

export const GET = route(async () => {
  const owner = await requireOwner({ issueDevice: true });
  // Parrainages Shopify (Impact) relus aussi à l'ouverture de Ventes, au plus toutes les 10 min.
  if (impactConfigured()) {
    const { error: recent } = await db().from("webhook_events").insert({ id: `impact-sync:${Math.floor(Date.now() / 600_000)}` });
    // En arrière-plan : l'ouverture de Ventes n'attend plus la synchro Impact.
    if (!recent) after(() => syncImpact().catch((e) => console.warn("Impact", (e as Error).message)));
  }
  const since = new Date(Date.now() - 30 * DAY).toISOString();
  const since60 = new Date(Date.now() - 61 * DAY).toISOString(); // 30 jours + les 30 d'avant, pour comparer
  const [subs, eventsAll, waitlistAll, users, stores, affiliates, affEvents, errors, visits, reminders, conns, emailEvents, impact, previews] = await Promise.all([
    db().from("subscriptions").select("user_id, plan, status, interval, amount_cents, currency, test, shopify_subscription_id, stripe_subscription_id, cancel_at_period_end, current_period_end"),
    db().from("revenue_events").select("kind, plan, amount_cents, currency, user_id, created_at, source, external_id, users(email)").order("created_at", { ascending: false }).limit(2000),
    db().from("waitlist").select("email, ref, brief, created_at").order("created_at", { ascending: false }),
    db().from("users").select("id, email, created_at, shop_domain, channel").order("created_at", { ascending: false }),
    db().from("stores").select("id, name, user_id, status, created_at").gte("created_at", since60),
    db().from("affiliates").select("code, commission_rate, users(email, first_name)"),
    db().from("affiliate_events").select("code, kind, amount_cents, referred_user_id, created_at"),
    db().from("app_errors").select("path, status, message, created_at").eq("resolved", false).gte("created_at", since).order("created_at", { ascending: false }).limit(200),
    allSessions(since60),
    db().from("webhook_events").select("id, created_at").like("id", "offer-%").gte("created_at", since),
    db().from("shop_connections").select("user_id, shop_domain, shopify_plan").eq("status", "active"),
    db().from("email_events").select("user_id, email, kind, last_event, sent_at").gte("sent_at", since),
    db().from("impact_actions").select("tracker, state, payout_cents, currency, event_at").order("event_at", { ascending: false }).limit(500),
    db().from("previews").select("visitor, status, store_id, created_at").gte("created_at", since60),
  ]).then((rs) => rs.map((r) => must(r) as Record<string, any>[]));

  // Paiements d'essai (abonnement marqué « test ») et ceux du fondateur : hors des chiffres d'argent.
  const testUsers = new Set([...subs.filter((x) => x.test).map((x) => x.user_id), ...users.filter((u) => isOwnerEmail(u.email)).map((u) => u.id)]);
  const events = eventsAll.filter((e) => !testUsers.has(e.user_id));
  // Les comptes des évaluateurs Shopify, le fondateur et les robots ne comptent pas dans les chiffres.
  const waitlist = waitlistAll.filter((w) => !isBotBrief(w.brief));
  const realUsers = users.filter((u) => !isShopifyTester(u.email) && !isOwnerEmail(u.email));
  const realWaitlist = waitlist.filter((w) => !isShopifyTester(w.email) && !isOwnerEmail(w.email));
  // Vrais visiteurs : ni robots (filtrés à l'enregistrement), ni passages venant de Shopify.
  const realVisits: Record<string, any>[] = visits.filter((v) => !v.excluded).map((v) => ({ ...v, created_at: v.first_seen as string }));
  const active = subs.filter((s) => s.status === "active" && (s.shopify_subscription_id || s.stripe_subscription_id) && !s.test && s.plan !== "free");
  const monthly = (s: Record<string, any>) => toEur(Number(s.amount_cents ?? 0), s.currency) / (s.interval === "year" ? 12 : s.interval === "quarter" ? 3 : 1);
  // MRR = abonnements qui vont continuer. Ceux qui ont programmé leur arrêt sont comptés à part (encore payés jusqu'à la fin de la période).
  const ending = active.filter((s) => s.cancel_at_period_end);
  const mrr = Math.round(active.filter((s) => !s.cancel_at_period_end).reduce((t, s) => t + monthly(s), 0));
  const endingSubs = ending.map((s) => ({ amount: Math.round(monthly(s)), until: s.current_period_end as string | null }));
  const sum = (rows: Record<string, any>[]) => rows.reduce((t, e) => t + toEur(Number(e.amount_cents), e.currency), 0);
  // Shopify (app de l'App Store, payé sur la facture Shopify) ou Stripe (vigenia.com). Anciennes lignes : d'après leur identifiant.
  type Chan = "shopify" | "stripe";
  const srcOf = (e: Record<string, any>): Chan => (e.source === "shopify" || e.source === "stripe" ? e.source : /shopify/i.test(e.external_id ?? "") ? "shopify" : "stripe");
  const viaApp = (u: Record<string, any>) => u.channel === "shopify_app";
  const byChannel = (f: (d: string) => boolean) => Object.fromEntries((["shopify", "stripe"] as const).map((c) => {
    const ev = events.filter((e) => srcOf(e) === c && f(e.created_at as string));
    const pays = ev.filter((e) => e.kind === "payment");
    return [c, {
      accounts: realUsers.filter((u) => viaApp(u) === (c === "shopify") && f(u.created_at as string)).length,
      checkouts: new Set(ev.filter((e) => e.kind === "checkout").map((e) => e.user_id)).size,
      newSubs: ev.filter((e) => e.kind === "new").length,
      sales: pays.length,
      revenue: sum(pays),
    }];
  })) as Record<Chan, { accounts: number; checkouts: number; newSubs: number; sales: number; revenue: number }>;

  // ---- Périodes (heure de Paris) : aujourd'hui, hier, 7 jours, 30 jours, chacune comparée à celle d'avant ----
  const D = Array.from({ length: 61 }, (_, i) => parisDay(new Date(Date.now() - i * DAY))); // D[0] = aujourd'hui
  const parisHour = (d: string) => Number(parisHM(d).slice(0, 2));
  const nowHM = parisHM(new Date());
  const shortDay = (day: string) => new Date(`${day}T12:00:00`).toLocaleDateString("fr-FR", { day: "numeric", month: "short" });
  type Win = { cur: (d: string) => boolean; prev: (d: string) => boolean; buckets: { label: string; cur: (d: string) => boolean; prev: (d: string) => boolean }[] };
  const inDays = (days: string[]) => { const set = new Set(days); return (d: string) => set.has(parisDay(d)); };
  const hourly = (day: string, prevDay: string, untilNow: boolean): Win["buckets"] =>
    Array.from({ length: untilNow ? Number(nowHM.slice(0, 2)) + 1 : 24 }, (_, h) => ({
      label: `${h} h`,
      cur: (d: string) => parisDay(d) === day && parisHour(d) === h,
      prev: (d: string) => parisDay(d) === prevDay && parisHour(d) === h,
    }));
  const daily = (n: number): Win["buckets"] => Array.from({ length: n }, (_, i) => {
    const k = n - 1 - i;
    return { label: shortDay(D[k]), cur: (d: string) => parisDay(d) === D[k], prev: (d: string) => parisDay(d) === D[k + n] };
  });
  // « Depuis le début » : un point par jour depuis le premier compte (ou par semaine si plus de 60 jours).
  const firstAt = [...realUsers, ...events].map((r) => r.created_at as string).sort()[0] ?? new Date().toISOString();
  const allDays = Math.max(1, Math.ceil((Date.now() - new Date(firstAt).getTime()) / DAY) + 1);
  const allBuckets: Win["buckets"] = allDays <= 60
    ? Array.from({ length: allDays }, (_, i) => { const k = allDays - 1 - i; return { label: shortDay(D[k]), cur: (d: string) => parisDay(d) === D[k], prev: () => false }; })
    : Array.from({ length: Math.ceil(allDays / 7) }, (_, i) => {
        const start = new Date(firstAt).getTime() + i * 7 * DAY, end = start + 7 * DAY;
        return { label: new Date(start).toLocaleDateString("fr-FR", { day: "numeric", month: "short" }), cur: (d: string) => { const x = new Date(d).getTime(); return x >= start && x < end; }, prev: () => false };
      });
  const WINDOWS: Record<"today" | "yesterday" | "week" | "month" | "all", Win> = {
    all: { cur: () => true, prev: () => false, buckets: allBuckets },
    // Aujourd'hui est comparé à hier à la même heure, pour que la comparaison soit juste.
    today: { cur: (d) => parisDay(d) === D[0], prev: (d) => parisDay(d) === D[1] && parisHM(d) <= nowHM, buckets: hourly(D[0], D[1], true) },
    yesterday: { cur: (d) => parisDay(d) === D[1], prev: (d) => parisDay(d) === D[2], buckets: hourly(D[1], D[2], false) },
    week: { cur: inDays(D.slice(0, 7)), prev: inDays(D.slice(7, 14)), buckets: daily(7) },
    month: { cur: inDays(D.slice(0, 30)), prev: inDays(D.slice(30, 60)), buckets: daily(30) },
  };
  const at = (r: Record<string, any>) => r.created_at as string;
  const counts = (f: (d: string) => boolean) => {
    const ev = events.filter((e) => f(at(e)));
    const wl = realWaitlist.filter((w) => f(at(w))).length, acc = realUsers.filter((u) => f(at(u))).length;
    return {
      visits: realVisits.filter((v) => f(at(v))).length,
      signups: wl + acc, waitlist: wl, accounts: acc,
      revenue: sum(ev.filter((e) => e.kind === "payment")),
      sales: ev.filter((e) => e.kind === "payment").length,
      newSubs: ev.filter((e) => e.kind === "new").length,
      cancels: ev.filter((e) => e.kind === "cancel").length,
      stores: stores.filter((x) => f(at(x))).length,
      checkouts: new Set(ev.filter((e) => e.kind === "checkout").map((e) => e.user_id)).size,
      // Parmi ceux qui ont ouvert la page de paiement sur la période : combien ont payé ensuite.
      checkoutPaid: [...new Set(ev.filter((e) => e.kind === "checkout").map((e) => e.user_id))].filter((uid) => {
        const first = Math.min(...ev.filter((e) => e.kind === "checkout" && e.user_id === uid).map((e) => new Date(at(e)).getTime()));
        return events.some((e) => e.kind === "payment" && e.user_id === uid && new Date(at(e)).getTime() >= first - 60_000);
      }).length,
      payers: new Set(ev.filter((e) => e.kind === "payment").map((e) => e.user_id)).size,
    };
  };
  const top = (rows: Record<string, any>[], key: string, n = 6, label = (v: string) => v) =>
    Object.entries(rows.reduce<Record<string, number>>((m, r) => { const k = (r[key] as string | null) || "inconnu"; m[k] = (m[k] ?? 0) + 1; return m; }, {}))
      .map(([name, count]) => ({ name: label(name), count })).sort((a, b) => b.count - a.count).slice(0, n);
  const PAGE_NAME: Record<string, string> = { "/": "Accueil", "/tarifs": "Tarifs", "/inscription": "Inscription", "/connexion": "Connexion", "/demo": "Démo", "/produit": "Produit", "/affiliation": "Affiliation", "/blog": "Blog" };
  const country = (code: string) => { try { return code === "inconnu" ? "Inconnu" : new Intl.DisplayNames(["fr"], { type: "region" }).of(code) ?? code; } catch { return code; } };
  const periods = Object.fromEntries(Object.entries(WINDOWS).map(([k, w]) => {
    const v = realVisits.filter((x) => w.cur(at(x)));
    const secs = v.map((x) => Math.max(0, (new Date(x.last_seen).getTime() - new Date(x.first_seen).getTime()) / 1000));
    const n = v.length || 1;
    return [k, {
      ...counts(w.cur),
      channels: byChannel(w.cur),
      prev: counts(w.prev),
      audience: {
        avgSeconds: Math.round(secs.reduce((a, b) => a + b, 0) / n),
        pagesPerVisit: Math.round((v.reduce((a, x) => a + Number(x.pages ?? 1), 0) / n) * 10) / 10,
        bounce: v.length ? v.filter((x, i) => Number(x.pages ?? 1) <= 1 && secs[i] < 15).length / v.length : 0,
        mobile: v.length ? v.filter((x) => x.device === "mobile").length / v.length : 0,
      },
      chart: w.buckets.map((b) => {
        const cur = counts(b.cur), prev = counts(b.prev);
        return { label: b.label, visits: cur.visits, signups: cur.signups, revenue: cur.revenue, prevVisits: prev.visits, prevSignups: prev.signups, prevRevenue: prev.revenue };
      }),
      pages: top(v, "entry", 6, (p) => PAGE_NAME[p] ?? p),
      sources: top(v, "source", 6, (s) => s === "direct" ? "Direct" : s.startsWith("tiktok-") ? `TikTok (compte ${s.slice(7)})` : s.charAt(0).toUpperCase() + s.slice(1)),
      countries: top(v, "country", 6, country),
      devices: top(v, "device", 3, (d) => d.charAt(0).toUpperCase() + d.slice(1)),
    }];
  }));

  const today = D[0];
  const inLast = (days: number) => (r: Dated) => (days === 0 ? parisDay(r.created_at) === today : Date.now() - new Date(r.created_at).getTime() < days * DAY);
  const visits30 = realVisits.filter((v) => inLast(30)(v as Dated));
  // Entonnoir sur 30 jours : où les gens s'arrêtent avant d'acheter.
  const last30 = inLast(30);
  const uniq = (rows: Record<string, any>[]) => new Set(rows.map((r) => r.user_id)).size;
  const funnel = [
    { step: "Visiteurs du site", count: visits30.length },
    { step: "Comptes créés", count: realUsers.filter((u) => last30(u as Dated)).length },
    { step: "Aperçu de boutique créé", count: uniq(stores.filter((x) => last30(x as Dated))) },
    { step: "Page de paiement ouverte", count: uniq(events.filter((e) => e.kind === "checkout" && last30(e as Dated))) },
    { step: "Abonnés", count: uniq(events.filter((e) => e.kind === "new" && last30(e as Dated))) },
  ];
  const signups = [
    ...users.filter((u) => !isOwnerEmail(u.email)).slice(0, 15).map((u) => {
      // Offre de lancement (−50 %, 24 h) : temps restant, rappel de 12 h envoyé, abonnement pris ou non.
      const sub = events.filter((e) => e.kind === "new" && e.user_id === u.id).at(-1);
      return {
        email: u.email as string, kind: "account" as const, ref: null, at: u.created_at as string, tester: isShopifyTester(u.email),
        // Ses boutiques, pour les ouvrir depuis Ventes (support).
        stores: stores.filter((x) => x.user_id === u.id).map((x) => ({ id: x.id as string, name: x.name as string, status: x.status as string })),
        shop: (() => {
          // Boutique tapée à l'inscription (depuis le passage à Stripe), sinon ancienne connexion Shopify.
          if (u.shop_domain) return { domain: u.shop_domain as string, plan: null };
          const c = conns.find((x) => x.user_id === u.id);
          return c ? { domain: c.shop_domain as string, plan: (c.shopify_plan as string | null) ?? null } : null;
        })(),
        offer: {
          endsAt: new Date(new Date(u.created_at).getTime() + LAUNCH_OFFER.hours * 3_600_000).toISOString(),
          reminderAt: (reminders.find((r) => r.id === `offer-reminder:${u.id}`)?.created_at as string | undefined) ?? null,
          lastCallAt: (reminders.find((r) => r.id === `offer-last:${u.id}`)?.created_at as string | undefined) ?? null,
          subscribedAt: (sub?.created_at as string | undefined) ?? null,
          amount: sub ? toEur(Number(sub.amount_cents), sub.currency) : null,
        },
        // Mails de rappel envoyés et leur état chez Resend (ouvert, délivré…).
        mails: emailEvents.filter((m) => m.user_id === u.id).sort((a, b) => String(a.sent_at).localeCompare(String(b.sent_at)))
          .map((m) => ({ kind: m.kind as string, status: (m.last_event as string | null) ?? "sent", at: m.sent_at as string })),
      };
    }),
  ].sort((a, b) => b.at.localeCompare(a.at)).slice(0, 5); // les 5 derniers comptes (plus de liste d'attente)
  const monthCancels = events.filter((e) => e.kind === "cancel" && inLast(30)(e as Dated)).length;
  // Encaissé ce mois-ci (mois calendaire, heure de Paris) : abonnements et « Ma boutique », sans les comptes de test.
  const ym = (d: string | Date) => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Paris", year: "numeric", month: "2-digit" }).format(new Date(d));
  const thisMonth = ym(new Date());
  const monthCollected = sum(events.filter((e) => e.kind === "payment" && ym(e.created_at as string) === thisMonth));
  const monthSales = events.filter((e) => e.kind === "payment" && ym(e.created_at as string) === thisMonth).length;
  // Encaissé par mois (centimes), pour la feuille de route des objectifs dans Ventes.
  const monthsCollected: Record<string, number> = {};
  for (const e of events) if (e.kind === "payment") { const k = ym(e.created_at as string); monthsCollected[k] = (monthsCollected[k] ?? 0) + sum([e]); }
  // Aujourd'hui (heure de Paris), depuis le début, et nombre d'achats « Ma boutique » (paiement unique).
  const ymd = (d: string | Date) => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Paris", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(d));
  const todayParis = ymd(new Date());
  const payments = events.filter((e) => e.kind === "payment");
  const todayPays = payments.filter((e) => ymd(e.created_at as string) === todayParis);
  const money = {
    todayCollected: sum(todayPays),
    todaySales: todayPays.length,
    totalCollected: sum(payments),
    totalSales: payments.length,
    singles: payments.filter((e) => e.plan === "single").length,
    monthSingles: payments.filter((e) => e.plan === "single" && ym(e.created_at as string) === thisMonth).length,
  };

  const sources = Object.entries(waitlist.reduce<Record<string, number>>((m, w) => ((m[w.ref || "direct"] = (m[w.ref || "direct"] ?? 0) + 1), m), {}))
    .map(([ref, count]) => ({ ref, count })).sort((a, b) => b.count - a.count);

  const affiliateRows = affiliates.map((a) => {
    const ev = affEvents.filter((e) => e.code === a.code);
    const pay = ev.filter((e) => e.kind === "payment");
    return {
      code: a.code,
      name: a.users?.first_name || a.users?.email || a.code,
      clicks: ev.filter((e) => e.kind === "click").length,
      signups: ev.filter((e) => e.kind === "signup").length,
      customers: new Set(pay.map((e) => e.referred_user_id)).size,
      commission: pay.reduce((t, e) => t + Number(e.amount_cents), 0),
      rate: Number(a.commission_rate),
    };
  }).sort((a, b) => b.commission - a.commission || b.signups - a.signups || b.clicks - a.clicks);

  // Affiliation Shopify (Impact) : parrainages et commissions (montants en dollars, comme Impact).
  const shopifyAffiliation = {
    configured: impactConfigured(),
    trials: impact.filter((a) => trackerLabel(a.tracker) === "Essai gratuit").length,
    paid: impact.filter((a) => trackerLabel(a.tracker) !== "Essai gratuit").length,
    pending: impact.filter((a) => a.state === "PENDING").reduce((t, a) => t + Number(a.payout_cents), 0),
    approved: impact.filter((a) => a.state === "APPROVED").reduce((t, a) => t + Number(a.payout_cents), 0),
    currency: (impact[0]?.currency as string | undefined) ?? "USD",
    recent: impact.slice(0, 5).map((a) => ({ label: trackerLabel(a.tracker), state: a.state as string | null, payout: Number(a.payout_cents), at: a.event_at as string | null })),
  };

  // Clients qui paient : abonnés actifs + acheteurs « Ma boutique » (paiement unique, plan single).
  const singleBuyers = [...new Set(events.filter((e) => e.kind === "payment" && e.plan === "single").map((e) => e.user_id as string))].filter((id) => !active.some((a) => a.user_id === id));
  const customerIds = [...active.map((a) => a.user_id as string), ...singleBuyers];
  // Clients qui paient (leurs boutiques), départs et hésitations : lus en même temps.
  const [customerStores, departRows, hesRows] = await Promise.all([
    customerIds.length ? db().from("stores").select("id, name, status, user_id, shop_connection_id").in("user_id", customerIds).order("created_at", { ascending: false }).then((r) => must(r) as Record<string, any>[]) : Promise.resolve([] as Record<string, any>[]),
    db().from("cancel_feedback").select("email, reason, wish, details, created_at").order("created_at", { ascending: false }).limit(10).then((r) => r.data ?? []),
    db().from("hesitations").select("email, reason, details, created_at").order("created_at", { ascending: false }).limit(30).then((r) => r.data ?? []),
  ]);
  const customers = [...active.map((a) => ({ id: a.user_id as string, plan: a.plan as string, source: (a.shopify_subscription_id ? "shopify" : "stripe") as Chan })), ...singleBuyers.map((id) => ({ id, plan: "single", source: srcOf(events.find((e) => e.kind === "payment" && e.plan === "single" && e.user_id === id) ?? {}) }))].map((c) => ({
    source: c.source,
    email: (users.find((u) => u.id === c.id)?.email as string | undefined) ?? (events.find((e) => e.user_id === c.id) as any)?.users?.email ?? "",
    plan: c.plan,
    stores: customerStores.filter((x) => x.user_id === c.id).map((x) => ({ id: x.id as string, name: x.name as string, status: x.status as string, shopify: !!x.shop_connection_id })),
  }));
  const departures = departRows.map((d) => ({ email: d.email as string, reason: d.reason as string | null, wish: d.wish as string | null, details: d.details as string | null, at: d.created_at as string }));
  const hesitations = hesRows
    .filter((h) => !/^ezechiel\.barrellon/i.test(h.email ?? "") && h.email !== "zouzou.barrellon@gmail.com" && !/@shopify\.com$/i.test(h.email ?? ""))
    .slice(0, 15)
    .map((h) => ({ email: h.email as string, reason: h.reason as string, details: h.details as string | null, at: h.created_at as string }));

  // Abonnés actifs et revenu mensuel par moyen de paiement, et comptes arrivés par l'app Shopify.
  const live = active.filter((x) => !x.cancel_at_period_end);
  const realIds = new Set(realUsers.map((u) => u.id));
  const channelTotals = {
    shopify: { subs: live.filter((x) => x.shopify_subscription_id).length, mrr: Math.round(live.filter((x) => x.shopify_subscription_id).reduce((t, x) => t + monthly(x), 0)), accounts: realUsers.filter(viaApp).length, collected: sum(events.filter((e) => e.kind === "payment" && srcOf(e) === "shopify")) },
    stripe: { subs: live.filter((x) => !x.shopify_subscription_id).length, mrr: Math.round(live.filter((x) => !x.shopify_subscription_id).reduce((t, x) => t + monthly(x), 0)), accounts: realUsers.filter((u) => !viaApp(u)).length, collected: sum(events.filter((e) => e.kind === "payment" && srcOf(e) === "stripe")) },
    shopsConnected: new Set(conns.filter((c) => realIds.has(c.user_id)).map((c) => c.shop_domain)).size,
  };

  return json({
    channelTotals,
    shopifyAffiliation,
    customers,
    departures,
    hesitations,
    deviceToken: owner.newDeviceToken ?? null,
    mrr,
    endingSubs,
    monthCollected,
    monthSales,
    monthsCollected,
    money,
    arr: mrr * 12,
    subscribers: { total: active.length - ending.length, starter: active.filter((s) => s.plan === "pro" && !s.cancel_at_period_end).length, pro: active.filter((s) => s.plan === "agency" && !s.cancel_at_period_end).length },
    arpu: active.length - ending.length ? Math.round(mrr / (active.length - ending.length)) : 0,
    churn: active.length + monthCancels ? monthCancels / (active.length + monthCancels) : 0,
    conversion: realUsers.length ? active.length / realUsers.length : 0,
    totals: { waitlist: waitlist.length, accounts: realUsers.length },
    periods,
    sources,
    affiliates: affiliateRows,
    liveNow: realVisits.filter((v) => Date.now() - new Date(v.last_seen).getTime() < 2 * 60_000).length,
    funnel,
    signups,
    errors: { day: errors.filter((e) => inLast(1)(e as Dated)).length, month: errors.length, recent: errors.slice(0, 5).map((e) => ({ path: e.path, status: e.status, message: e.message, at: e.created_at })) },
    // Dernières ventes : une ligne par paiement (le « new » qui l'accompagne n'est pas une 2e vente).
    // Le paiement d'un abonnement est enregistré avec plan « free » : on prend l'offre du « new » de ce client.
    recent: events.filter((e) => e.kind === "payment" || e.kind === "cancel").slice(0, 12).map((e) => {
      const plan = e.kind === "payment" && (!e.plan || e.plan === "free")
        ? ((events.find((n) => n.kind === "new" && n.user_id === e.user_id)?.plan as string | undefined) ?? (subs.find((x) => x.user_id === e.user_id)?.plan as string | undefined) ?? e.plan)
        : e.plan;
      const first = e.kind === "payment" && plan !== "single" && !events.some((o) => o.kind === "payment" && o.user_id === e.user_id && String(o.created_at) < String(e.created_at));
      return { source: srcOf(e), kind: e.kind === "payment" && plan !== "single" && first ? "new" : e.kind, plan, amount: toEur(Number(e.amount_cents), e.currency), email: e.users?.email ?? null, at: e.created_at };
    }),
  });
});
