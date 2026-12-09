# CURRENT PRODUCTION STATUS

Use this document to distinguish confirmed production facts from pending ones.

Do not invent resolutions for pending items.

## Confirmed Integration & Compliance Verification (2026-12-08)
- **Stripe Payment Architecture:** Custom single-step hybrid Stripe Payment Element (`Peşin ödeme: 15.500 TL` and `3 ödemeli plan: 3 × 5.400 TL = 16.200 TL`) verified end-to-end against Stripe Test API, Test Clocks (`Standard`, `Jan 31`, `Leap Year Jan 31 2028`, `Layer 1 exact cycle-3-end cancel_at fallback`), and production webhook version `2026-01-28.clover`.
- **Public Checkout Gates:** Both backend (`PUBLIC_CHECKOUT_ENABLED=false`) and frontend (`data-public-checkout-enabled="false"`) remain **DISABLED**.
- **Controlled Live Kartra Form Integration Test (`POST https://app.kartra.com/process/add_lead/4OpuXT1R92dT`) — VERIFIED IN KARTRA DASHBOARD:**
  - **Test A (marketing consent granted, `custom_3[]=4`) — PASS:** Marketing consent stored; existing `Master Audience` subscription preserved; Turkish UTF-8 `first_name`/`last_name` preserved; `EDS-EXTERNAL-CHECKOUT` assigned; existing `SRC-WEB-EARLY-ACCESS` tag and historical global consent preserved; form completion recorded; **no `EDS-PURCHASED` / `EDS-PAID-FULL`**, **no onboarding sequence triggered**, **no membership access granted**.
  - **Test B (marketing consent not granted, `custom_3[]` omitted) — PASS:** No marketing consent recorded; **existing unsubscribe status preserved**; Turkish UTF-8 `first_name`/`last_name` preserved; `EDS-EXTERNAL-CHECKOUT` assigned; existing `SRC-WEB-EARLY-ACCESS` tag and historical global consent preserved; form completion recorded; **no `EDS-PURCHASED` / `EDS-PAID-FULL`**, **no onboarding sequence triggered**, **no membership access granted**.
  - **Test C (new contact creation, `feline_calf0n@icloud.com`, marketing consent `false`, `custom_3[]` omitted) — PASS:** Previously unknown contact created via production form; Turkish UTF-8 `first_name`/`last_name` preserved; `EDS-EXTERNAL-CHECKOUT` assigned; both marketing consent fields empty; **no list subscription, paid tag, onboarding, or membership access triggered by the public form**.
  - **Test D (new contact manual onboarding, `feline_calf0n@icloud.com`) — PASS:** Manual `EDS-PURCHASED` assignment triggered Standard membership access, participant list subscription, and onboarding; both welcome and membership credentials emails received; email links and contact preferences page worked; `Master Audience` subscription NOT created; both marketing consent fields remained empty.
  - **Observations (Tests C/D):** Welcome email initially landed in spam (manually marked not spam); Apple Hide My Email relay was used so direct sender identity & inbox deliverability remain subject to direct inbox verification (**Test E**); temporary `Reply-to: info@niluferormanlistudio.com`.
  - **Unsubscribe & Localization Verification (2026-12-09 — verified in Kartra activity logs):** **T1 List unsubscribe: PASS**, **T2 Sequence unsubscribe: PASS**, **T3 Do not contact: PASS**; Evdeki Ses Standard membership remained **active** after all three operations.
  - **Test E (`norraluca@gmail.com` — Direct Gmail Deliverability, without Apple Hide My Email, marketing consent `false`, `custom_3[]` omitted) — PASS:** New contact created correctly (`EDS-EXTERNAL-CHECKOUT` present; lists, sequences, and memberships empty before manual `EDS-PURCHASED`). After manual `EDS-PURCHASED`, both onboarding and membership emails delivered from `Nilüfer Ormanlı <hello@mail.niluferormanli.com>` with **SPF: PASS, DKIM: PASS, DMARC: PASS** (no DNS/auth changes required). Onboarding landed in Gmail Promotions; membership email landed in Primary Inbox; **neither landed in spam**. Membership email localization remains pending final confirmation (received subject was still `"Your login information"`).
  - **Kartra Account State:** Global Automations unavailable under current subscription; `Evdeki Ses Membership → Automations` has no configured rules; Onboarding Automation #4 (`Master Audience` subscription) deactivated; paid-access Automation #3 + welcome email remain active only on `EDS-PURCHASED`.
- **Production CRM Verification & Consent Policy:**
  - Production keeps `submitted_unverified` (`manualVerificationRequired: true`) for HTTP `200`/`303` responses from Kartra; HTTP `303` is never treated as proof of verified CRM registration.
  - Code enforces a 15-minute contemporaneous freshness window for `custom_3[]=4` (`shouldTransmitMarketingConsent`), suppresses historical consent on delayed/retried webhooks, recurring installments (#2/#3), and manual retries, and blocks `refunded`/`disputed` orders across all Kartra and admin verification paths.
- **Pending Before Public Activation:** Approved cohort program dates (provisional placeholders currently centralized in `cohort-schedule.json` — NOT approved for public launch), final confirmation of Turkish membership email subject/localization (`"Your login information"`), publishing approved landing HTML to Cognilink KV (`campaign:evdeki-ses-evdeki-ses`), and final launch approval to enable `PUBLIC_CHECKOUT_ENABLED` + `data-public-checkout-enabled="true"`.

## Provisional Cohort Schedule, Checkout Polish & Private Preview (2026-12-09)
- **Provisional Schedule (DEVELOPMENT PLACEHOLDER ONLY — NOT APPROVED PUBLIC LAUNCH DATES):**
  - Centralized in `cohort-schedule.json` (`status: "PROVISIONAL_PLACEHOLDER"`, `timezone: "Europe/Istanbul"`):
    - Registration deadline: `19 Ocak 2027, 23.59` (TSİ)
    - Program start: `20 Ocak 2027, Çarşamba`
    - Live sessions (6 weeks): `20, 27 Ocak ve 3, 10, 17, 24 Şubat 2027`, `20.00–22.00` (TSİ)
    - Content access ends: `31 Mart 2027, 23.59` (TSİ)
  - Synchronized across 8 files (`index.html`, `legal/on-bilgilendirme.html`, `legal/mesafeli-satis.html`, `legal/katilim-kosullari.html`, `legal/iptal-iade.html`, `legal-docs/on-bilgilendirme.md`, `legal-docs/mesafeli-satis-sozlesmesi.md`, `legal-docs/katilim-kosullari.md`; 75 `<!-- COHORT:... -->` markers verified via `node scripts/sync-cohort-dates.mjs --check`). Legal document revision dates (`26 Ekim 2026`, `25 Ekim 2026 v1 Handoff`) are preserved untouched.
  - **Public KV Untouched:** Provisional dates are committed in Git ONLY and have **NOT** been published to public production KV (`campaign:evdeki-ses-evdeki-ses`).
- **Exact Procedure to Replace Provisional Schedule Later:**
  1. Edit `cohort-schedule.json`: update `status` to `"APPROVED_LAUNCH"`, update the ISO dates (`registrationDeadline`, `startDate`, `liveSessionDates`, `accessEndsDate`) and `sessionHours`.
  2. Run `node scripts/sync-cohort-dates.mjs --apply && node scripts/sync-cohort-dates.mjs --check` to deterministically regenerate all 75 Turkish date/time/locative-suffix markers across landing, checkout, inline legal modals, standalone legal HTML, and legal Markdown while verifying zero stale dates remain and legal revision dates stay intact.
  3. Review `git diff`, commit & push the landing repo, update `DEFAULT_PREVIEW_LANDING_SHA` in Cognilink if using preview, and (only upon final launch approval) publish the landing HTML with `data-public-checkout-enabled="true"` to production KV (`campaign:evdeki-ses-evdeki-ses`).
- **Checkout Polish & Real-Browser Pre-Launch QA (PASS):**
  - Fixed global `Tab` blocker so keyboard navigation + `Tab`/`Shift+Tab` focus trapping work inside `#checkoutModal`, fixed stacked `#legalModal` + `#checkoutModal` `Escape` handling (closing legal modal without closing checkout underneath and never aborting active submission/polling), added visible `:focus-visible` outlines, set mobile `.checkout-input` to `16px` (preventing iOS Safari auto-zoom), and added autofill-safe error clearing on resubmit.
  - Verified in headless Chrome across `1440×900` (desktop), `390×844` (mobile + virtual keyboard `--checkout-vvh`), and `375×667` (compact mobile): all 4 CTAs, both plans (`15.500 TL` / `3 × 5.400 TL = 16.200 TL`), recurring disclosure, validation + focus routing, optional unchecked marketing consent (`Nilüfer Ormanlı Studio LLC`, `eds_mkt_v2_2026_12_08`), zero horizontal overflow, zero uncaught JS exceptions, and preview-only guard (`0` calls to `/api/checkout/create-session`).
- **Private Admin-Authenticated Production Preview:**
  - Hosted exclusively at `https://login.niluferormanli.com/admin/evdeki-ses-checkout-preview` behind Cognilink `verifyToken` (`admin_session` cookie). Mounts the real live Stripe Payment Element via Deferred Intent using authenticated `GET /api/admin/payments?action=preview_config`, while keeping `PUBLIC_CHECKOUT_ENABLED=false` and `POST /api/checkout/create-session` returning `503 public_checkout_disabled` (zero live PaymentIntents, subscriptions, orders, charges, or Kartra submissions).
- **Operator Real-Device Visual Approval & Final Checkout Refinements (2026-12-09):**
  - **Desktop visual approval:** PASS (approved — no visual redesign).
  - **Real-device iPhone Safari visual approval:** PASS (approved — no visual redesign).
  - **Modal scrolling:** PASS (no clipping or scrolling defect).
  - **Stripe Finite Three-Payment Disclosure:** Investigated official Stripe Payment Element docs (`elements.create('payment', { terms: { card: 'never' } })`). Stripe does not support custom text inside its iframe, but officially supports suppressing its generic indefinite-subscription mandate (`"Abone olarak, iptal edene kadar..."`) via `terms: { card: 'never' }` when the merchant displays a compliant, conspicuous disclosure covering merchant identity, amount, frequency, duration, and termination. Implemented `terms: { card: 'never' }` in `main.js` (zero iframe DOM/CSS manipulation) paired with `#checkoutInstallmentMandateNote` directly below the Payment Element (shown only for `installment_3`) and the required `#checkoutAgreeInstallment` authorization checkbox.
  - **Subscription Schedule Audit:** Independently verified all 8 backend invariants across `stripe-client.js`, `stripe-config.js`, `create-session.js`, and `webhooks/stripe.js` (exactly 3 cycles via `iterations: 3` + `end_behavior: 'cancel'`, `invoice.paid`-only accounting with `inv:` unique ledger ref, duplicate initial-charge prevention, 3-layer no-4th-invoice guards, automatic termination, `past_due`/retry isolation without schedule extension, and UTC month-end anchor clamping). Zero architectural defects found.
  - **Security Microcopy:** Replaced `256-bit` statement in checkout with `"Ödeme bilgilerin doğrudan Stripe’ın güvenli ödeme altyapısı üzerinden işlenir. Kart bilgilerin sunucularımızda saklanmaz."`.
  - **Remaining Blockers Before First Live Payment:** Operator live-preview confirmation that `terms: { card: 'never' }` cleanly suppresses Stripe's native recurring sentence on live `pk_live_...`, approved final cohort dates, Kartra membership email Turkish subject verification (`"Your login information"`), operational confirmation of support email, final legal sign-off on `AÇIK KARAR / HUKUKÇU` items, and dual-gate launch activation (KV publish + `PUBLIC_CHECKOUT_ENABLED=true`).
- **Final Authenticated Preview Approval & Live Payment Readiness (2026-12-09):**
  - **Visually Approved on Authenticated Production Preview (NO further visual changes required):** Full payment checkout (`PASS`), three-payment checkout (`PASS`), desktop & mobile layouts (`PASS`), modal scrolling (`PASS`), replacement of Stripe's generic recurring-payment disclosure with the finite three-payment mandate (`PASS`), and updated security microcopy (`PASS`).
  - **Server-Side Mandate Audit Recording:** `installment_3` checkout passes `installmentMandateVersion: "eds_inst3_v1_2026_12_09"` (`data-mandate-version` on `#checkoutInstallmentMandateNote`); Cognilink validates `installmentConsentAccepted === true`, records `installment_consent_accepted = 1` + structured `metadata_json.recurring_mandate` (`version`, `accepted_at`, `merchant`, `unit_amount_minor`, `installments_total`, `total_amount_minor`, `auto_terminates`, `stripe_terms_card: "never"`) in D1, and attaches `mandate_version` / `mandate_accepted_at` to Stripe Subscription metadata.
  - **Operator Launch Checklist (Non-Code Blockers):** (1) Click `Run Stripe Preflight` inside `https://login.niluferormanli.com/` → `Payments` to verify live Stripe Product, both live Prices, Account capabilities, and 13-event Webhook endpoint read-only; (2) Confirm Stripe Dashboard → Settings → Emails → Customer emails ("Successful payments" / "Failed payments") are enabled for receipts; (3) Replace provisional cohort dates in `cohort-schedule.json` via `sync-cohort-dates.mjs`; (4) Confirm final support email, Kartra Turkish membership subject line, and legal approvals; (5) Publish approved landing to KV (`data-public-checkout-enabled="true"`) and enable `PUBLIC_CHECKOUT_ENABLED=true`.

## Customer Experience Completion & Pre-Financial Inventory (2026-12-09)
- **Authenticated Customer Experience Preview (`https://login.niluferormanli.com/admin/evdeki-ses-checkout-preview`):**
  - Extended with an admin-only collapsible scenario selector (`#evdekiSesPreviewScenarioSelect`, active strictly when `window.EVDEKI_SES_PREVIEW_ONLY === true`, absent on public landing) driving the real production `#checkoutModal` components across Live Form + 14 customer states (processing, 3DS transition/return without simulating bank ACS screens, full payment `15.500 TL`, 1st installment `5.400 TL`, payment received / manual activation pending, architecture-gap notice for unsupported instant "Membership ready" state, verification pending, card declined, 3DS failed/cancelled, network interruption, page refresh / interrupted-session recovery, duplicate customer `409`, checkout closed, unexpected technical error).
  - Client-side customer resilience improvements: order reference displayed on `#checkoutStateSuccess` and `#checkoutStateProcessing`; explicit separation between verified payment and manual Kartra activation; `paymentSubmitted` tracking in `sessionStorage` so page refresh or network drop during `confirmPayment` automatically checks existing order status instead of inviting a duplicate payment; safe pending guidance if 3DS returns to a tab without `sessionStorage`.
  - Real-browser QA (`1440×900` desktop & `390×844` mobile): all 15 scenarios PASS, zero horizontal overflow, zero JS exceptions, zero live `/api/checkout/create-session` or `/api/checkout/status` calls, public landing verified free of preview hooks.
- **Customer Communication & Email Inventory (Verified vs. Dashboard-Unverified vs. Missing — NO emails designed/activated yet):**
  - *Stripe Financial Emails (Code-Configured / Stripe Dashboard Unverified):*
    - One-time payment receipt (`full`): Stripe (`receipt_email` sent in `createOneTimePaymentIntent`); requires Stripe Dashboard → Settings → Emails ("Successful payments") confirmation.
    - Subscription invoice receipts (#1, #2, #3): Stripe (`Customer.email`, `preferred_locales: ["tr"]`); requires Stripe Dashboard confirmation.
    - Upcoming installment reminder (before #2/#3), Failed installment / 3DS renewal action (`invoice.payment_failed` / `invoice.payment_action_required`), Payment method update link (Stripe hosted invoice / Customer Portal), Refund receipt: **Stripe Dashboard unverified / missing configuration** (requires operator inspection in Stripe Dashboard → Billing → Subscriptions and emails & Customer Portal settings).
  - *Checkout-Generated Custom Emails (Cognilink):* **Missing / Not Implemented** — Cognilink sends zero transactional emails directly (no SMTP/Resend/Postmark integration); customer receives only Stripe receipt (once enabled) + Kartra onboarding/credentials emails after manual `EDS-PURCHASED`.
  - *Kartra Transactional / Program Emails:*
    - Onboarding Welcome email (Automation #3 on manual `EDS-PURCHASED`): **Existing & Verified** (Test D/E: `Nilüfer Ormanlı <hello@mail.niluferormanli.com>`, SPF/DKIM/DMARC PASS, temporary `Reply-to: info@niluferormanlistudio.com`, delivered to Gmail Promotions; template ID/content inside Kartra Dashboard).
    - Membership Login Credentials email (triggered with Standard membership grant on manual `EDS-PURCHASED`): **Existing & Verified Delivery, Subject Pending** (Test E: Primary Inbox, SPF/DKIM/DMARC PASS, subject was still `"Your login information"` — Turkish localization confirmation pending).
    - Password reset / recovery email: **Kartra-managed native flow** (unverified directly in repo; requires operator verification on Kartra membership login page).
    - Program preparation, weekly live-session reminders (6 weeks), final installment completion (`3/3`), cancellation/refund confirmation, membership access expiration (`31 Mart 2027` placeholder / final date), program completion: **Missing / Unverified in Kartra Dashboard** (to be coordinated in the dedicated Email Design workstream; note Kartra Global Automations is unavailable under current plan).
- **Post-Purchase Ecosystem & Operational Dependencies:**
  - *Verified in Repo/Tests:* Payment status recovery (`GET /api/checkout/status` + `sessionStorage` + `?checkout_return=1`), Manual Kartra verification workflow (`login.niluferormanli.com` → `Payments`), Refunds & Disputes D1/webhook tracking (`charge.refunded`, `charge.dispute.*`).
  - *External Dashboard Dependencies / Missing Capabilities:*
    - **Payment-to-Membership Activation Gap:** Payment confirmation is automated (seconds), whereas Kartra membership activation (`EDS-PURCHASED`) is **manual** — currently **no automated admin alert** (email/Slack/Telegram) notifies the operator when a new paid order arrives in `Payments`; operator must monitor Stripe email notifications + Cognilink `Payments` tab (or add an operator alert before launch).
    - **Membership Portal Experience (Kartra Dashboard):** Login URL, Turkish password setup/reset flow, membership homepage, 6-week content navigation, Zoom live-meeting link delivery, and automatic access expiration date enforcement (`30` days post-program) live exclusively in Kartra Dashboard and require operator inspection.
    - **Payment Method Update for 3-Payment Plan:** No self-serve Stripe Billing Portal link is exposed in Cognilink/landing yet; failed installment (#2/#3) card updates currently rely on Stripe hosted invoice / Smart Retries email link (must be verified in Stripe Dashboard → Billing).
    - **Support Contact & Cancellation Intake:** `destek@niluferormanli.com` referenced in checkout/legal; operational mailbox routing & SLA confirmation owned by operator.
- **Pre-Financial-Verification Completion Checklist:**
  1. Operator inspects all 14 scenarios on `https://login.niluferormanli.com/admin/evdeki-ses-checkout-preview` (desktop + mobile) and confirms copy/transitions.
  2. Operator clicks `Run Stripe Preflight` in `https://login.niluferormanli.com/` → `Payments` and confirms `ALL PASS`.
  3. Operator audits Stripe Dashboard → Billing / Emails / Customer Portal (receipts, failed-payment emails, upcoming renewal reminders, hosted card-update link, Turkish locale, refund receipts).
  4. Operator audits Kartra Dashboard (membership login URL, Turkish credentials email subject `"Your login information"`, password reset flow, membership homepage & 6-week structure, access expiration config, temporary `Reply-to: info@niluferormanlistudio.com`).
  5. Operator decides on admin new-order alert (rely on Stripe payment notification email vs. add Cognilink webhook alert) and completes the separate Email Design workstream (welcome, pre-start, weekly reminders, completion, access-expiry, refund/cancel templates).
  6. Operator locks final cohort dates (`cohort-schedule.json` → `sync-cohort-dates.mjs`), final support email, and legal `AÇIK KARAR / HUKUKÇU` approvals before scheduling first real financial verification.

---

Important:
- direct checkout; no application/approval
- maximum 10 participants
- 3-installment option is NOT publishable until confirmed
- testimonials are pending
- checkout URL is pending
- refund/cancellation/withdrawal conditions are pending legal/operational decisions
- exact Week 1 unlock date is pending

Pending information must not block visual design.

#3 toplantı karar ve aksiyon listesi
EVDEKİ SES
Ekin Toplantısı — Karar ve Aksiyon Listesi
3 Ekim 2026
Amaç: Landing ve ilk cohort için Ekin’le netleştirilmesi gereken teknik, ödeme, onboarding ve hukuki başlıkları tek yerde toplamak. Bu belge toplantıda üzerinden geçilecek çalışma listesidir.
1. Bugün netleştirelim
Ödeme ve taksit
☐ Mevcut ödeme altyapısında 3 taksit sunabiliyor muyuz?
☐ 3 taksit mümkünse ek komisyon/maliyet ve operasyonel yük nedir?
Şu anki fiyat yapısı:
• Peşin: 15.500 TL
• 2 taksit: 2 × 8.500 TL = 17.000 TL
• 3 taksit: teknik cevap geldikten sonra karar verilecek.
Not: Landing’de 3 taksit seçeneği altyapı netleşmeden yayınlanmayacak.
Checkout ve satış akışı
☐ Landing → Katıl → ödeme seçimi → ödeme → hoş geldin/onboarding akışını uçtan uca test edelim.
☐ Satın alma öncesinde başvuru/onay adımı olmayacak; doğrudan checkout olacak.
☐ 10 kişilik kontenjan dolunca checkout kapanıp bekleme listesine yönlenebilir mi?
☐ Landing’deki tüm eski “Başvuru Yap / Başvuru formu” ifadeleri “Katıl” akışına çevrilsin.
Onboarding
☐ Ödeme sonrası onboarding’i mümkünse Kartra içinde tek soru/ekran mantığında, adım adım kurabilir miyiz?
☐ Kısa yazılı cevaplar + seçimli sorular alınabilsin.
☐ Yanıtlar mümkünse mevcut katılımcı profili/tag sistemiyle aynı yerde tutulsun.
Öncelik tek sistem: Kartra yeterliyse Typeform/Tally eklemeyelim.
Program erişimi
☐ Program bittikten sonra materyallere 30 gün ek erişimi Kartra’da otomatik kapatma tarihiyle kurabiliyor muyuz?
Mevcut karar: 6 haftalık program + program bitiminden sonra 30 gün materyal erişimi.
İçerik açılışı
☐ Satın alma sonrası onboarding hemen açılsın. 1. hafta program içeriğinin canlı başlangıçtan birkaç gün önce açılması teknik olarak nasıl kurulacak?
İçeriğin kesin açılış günü, cayma/iade hukuki çerçevesiyle birlikte netleştirilecek.
2. Hukuki kontrol: checkout açılmadan cevaplanması gerekenler
Evdeki Ses ABD LLC üzerinden Türkiye’deki tüketicilere Türkçe olarak online satılacak; program dijital içerik + belirli tarihlerde canlı grup hizmetini birlikte içeriyor.
☐ ABD LLC üzerinden Türkiye’deki bireysel tüketicilere yapılan satışta hangi tüketici hukuku uygulanıyor? Türkiye’deki 6502 sayılı Kanun ve Mesafeli Sözleşmeler Yönetmeliği hangi ölçüde uygulanıyor?
☐ Bu hibrit yapıdaki programda tüketicinin yasal cayma hakkı nedir ve hangi tarihten itibaren başlar?
☐ 14 günlük cayma hakkı uygulanıyorsa onboarding, dijital içerik veya canlı hizmetin bu süre dolmadan başlaması hakkı nasıl etkiler?
☐ Hizmetin/dijital içeriğin erken başlaması için checkout’ta açık onay gerekiyorsa hangi checkbox ve ifadeler kullanılmalı?
☐ Bu onayla cayma hakkı hangi anda ve hangi kapsamda sona erer? Katılımcının bir veya iki haftaya katıldıktan sonra tam ücret iadesi istemesi mümkün olur mu?
☐ Ön bilgilendirme formu, mesafeli satış sözleşmesi ve checkout ekranında hangi zorunlu bilgiler bulunmalı?
☐ Taksitli ödeme program ücretinin ödeme planı olarak kurulursa katılımcının ayrılması kalan taksitleri nasıl etkiler?
☐ Programın Nilüfer tarafından iptal edilmesi, bir canlı oturumun zorunlu ertelenmesi veya hizmetin sunulamaması halinde iade/telafi yükümlülükleri nelerdir?
☐ Yasal hakların üzerine gönüllü/ticari bir iade penceresi koyarsak sözleşmede nasıl ayrıştırılmalı?
Hedef: Hukuki cevap geldikten sonra checkout onayları + ön bilgilendirme/sözleşme + içerik erişim tarihi + iptal/iade politikasını tek seferde kilitlemek.
3. AI asistan — ilk cohort için gerekli minimum kurulum
Gizlilik ve veri
☐ Katılımcıların AI asistanıyla yaptığı özel konuşmalar Nilüfer’e varsayılan olarak açılmasın.
☐ Mesajlar ve yüklenen dosyalar aynı veri/gizlilik çerçevesinde ele alınsın.
☐ Yaratıcı Ses Haritası isteğe bağlı olarak asistana yüklenebilsin; ayrı bir veri sistemi kurmayalım.
Program içgörüleri
Özel konuşma dökümlerini açmadan cohort sonunda basit, toplu bir program raporu almak istiyoruz. Dashboard gerekmiyor.
• En çok hangi hafta / konu / program kavramına dönülmüş?
• Hangi yönergeler veya pratikler daha fazla açıklama gerektirmiş?
• Katılımcılar en çok hangi noktalarda destek istemiş?
• Nerelerde tekrar eden takılma veya belirsizlik görülmüş?
• Asistan en çok ne amaçla kullanılmış?
4. Yaratıcı Ses Haritası
☐ Dijital olarak doldurulabilir ve indirilebilir tek bir belge olarak hazırlanacak.
☐ Katılımcı kendi cihazında saklayacak; Kartra içinde kişisel Harita veritabanı kurmayacağız.
☐ Program sonunda isterse Harita’yı Evdeki Ses asistanına yükleyip bütün sürece dönük yansıtma çalışması yapabilecek.
Eski “Kartra’da kişisel Harita alanı” fikri şimdilik düşüyor.
5. Landing’e bugün işlenecek / sonradan eklenecek
Kesinleşenler:
• Program başlangıcı: 4 Kasım 2026
• Canlı buluşmalar: Çarşamba 19.30–21.30
• Canlı tarihler: 4, 11, 18, 25 Kasım; 2 ve 9 Aralık
• Kontenjan: maksimum 10 kişi
• Canlı buluşmalar kaydedilmiyor
• Kayıt kapanışı: 3 Kasım 2026, 23.59
• Program sonrası materyal erişimi: 30 gün
• Satın alma: doğrudan checkout; başvuru/onay yok
Ekin’den cevap geldikten sonra landing’e eklenecek/netleştirilecek:
• 3 taksit olup olmayacağı ve varsa tutarı
• Checkout’taki zorunlu hukuki metinler / checkbox’lar
• İptal-cayma-iade politikası
• 1. hafta içeriğinin kesin açılış tarihi
Nilüfer ayrıca önceki çalışmalarından gerçek katılımcı yorumlarını toparlayacak. Bunlar Evdeki Ses sonucu gibi sunulmadan, Nilüfer’le çalışma deneyimine dair sosyal kanıt olarak sonradan eklenecek.
6. İlk cohort sonrası — şimdilik park edilen konu
İlk cohort bir test. Şu anda gereksiz yeni vergi/SGK altyapısı kurmak yerine satış için zorunlu ödeme ve hukuki gereklilikleri çözüyoruz.
• GVK 20/B ve Bağ-Kur/4-b konusu ilk cohortun gerçek satış ve devamlılık verisinden sonra yeniden değerlendirilecek.
• Stripe → Mercury ödeme akışı, taksit davranışı, gerçek işletme giderleri ve Türkçe cohort modelinin devam edip etmeyeceği gözlemlenecek.
• Gerekirse ilk cohort sonrasında mali müşavir/vergi uzmanıyla somut rakamlar üzerinden karar verilecek.
Toplantı sonunda elimizde olması gereken 7 cevap
☐ 3 taksit mümkün mü; maliyeti nedir?
☐ Checkout ve kontenjan kapanışı teknik olarak hazır mı?
☐ Onboarding Kartra içinde istediğimiz şekilde kurulabiliyor mu?
☐ 30 günlük ek materyal erişimi otomatik ayarlanabiliyor mu?
☐ 1. hafta içeriği ne zaman ve nasıl açılacak?
☐ Hukuki checkout/cayma/iade tarafında kimden, hangi tarihe kadar net cevap alıyoruz?
☐ AI asistanının ilk cohort MVP’sinde gizlilik + toplu içgörü modeli teknik olarak nasıl kurulacak?
