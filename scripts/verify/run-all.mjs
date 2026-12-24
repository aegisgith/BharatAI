// One command for the local verification suite. Needs a fresh `npm run build` first.
//   npm run verify            (or: node scripts/verify/run-all.mjs)
//   node scripts/verify/run-all.mjs --only phone     (suites whose name contains "phone")
// Starts each harness it needs, runs the suite, stops the harness, prints a summary,
// and exits non-zero if anything failed. Production checks are separate: npm run verify:prod
//
// A harness port that is already answering is a FAIL, not a head start: on 29 Oct
// 2026 a pace-harness from the morning was still on :8774 and a stale phone
// harness on :8772 served an old /app, so the phone suite judged new code
// against an old page and failed for a reason that was not in the code.
import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..', '..');
// Mumbai 2026 is over (22 Nov 2026): /register and /passes say thank you on the real clock.
// The suites written before the event still test the sales pages, so they run with them
// open; smoke-entry-slots.mjs checks the closed pages itself.
process.env.MUMBAI_SALES_OPEN = '1';
if (!existsSync(join(root, 'dist', '_worker.js'))) {
  console.error('dist/_worker.js is missing: run `npm run build` first.');
  process.exit(2);
}

const SUITES = [
  { name: 'server: admin, desk, security and attendee routes', args: ['smoke-routes.mjs', 'attendee'] },
  { name: 'server: free-pass directory teaser', args: ['smoke-directory-teaser.mjs'] },
  { name: 'server: the public glimpse on /networking (titles only, no name, photo or company), on real SQLite', args: ['smoke-glimpse.mjs'] },
  { name: 'server: an unpaid paid pass is not shown as that pass (directory, connections, leads, admin counts), on real SQLite', args: ['smoke-unpaid-pass.mjs'] },
  { name: 'server: the Overview board (who holds which pass, money from passes, what is waiting on a person), on real SQLite', args: ['smoke-board.mjs'] },
  { name: 'server: networking write rules (who may answer a request or meeting, known statuses, meeting checks, no emails in connection lists, read marks, scanner and the one-use sign-in email, booth text), on real SQLite', args: ['smoke-networking-guards.mjs'] },
  { name: 'server: meetings on the day (no two accepted meetings at once on a request, an acceptance or a new time; busy times without names; one reminder to both about 15 minutes before), on real SQLite', args: ['smoke-meeting-slots.mjs'] },
  { name: 'integration: a meeting request unanswered for two days gets one nudge from the minute clock (fresh, past and accepted requests left alone; once only; the networking emails switch)', args: ['smoke-meeting-nudge.mjs'] },
  { name: 'integration: answering networking requests (one-tap Accept or Decline from the meeting email, a forged or old link refused, a clash or a passed time said in words; "waiting for your answer" on Home and in the red dot; one "still waiting" email a day, only for events ahead; answers counted for Admin; goals saved from the summit form), on real SQLite', args: ['smoke-networking-answers.mjs'] },
  { name: 'integration: networking groups 2 to 4 ("Interested" private until both tap; a badge scan connects, free on every pass; block and report; withdraw, and the cap on waiting requests; Meeting Zone tables; hosted buyers; Here today; "Find people for me" without the model; "Usually replies within a few hours"; contacts with no email or mobile; the people-you-met email once; before migration 0072 nothing breaks), on real SQLite', args: ['smoke-networking-plus.mjs'] },
  { name: 'integration: Ask anything and Plan my day (a sign-in, a few words, 30 a day; without the model the matching facts; with it only the facts sent, at most 30 clean ones, cited back as cards, the question never kept; the plan: no overlaps, topical talks first, keynotes and My Agenda kept, gaps as stands or people, lunch in place), on real SQLite and a sandbox', args: ['smoke-app-plus.mjs'] },
  { name: 'server: Bharti, the assistant (answers only from the site, the team\'s notes and the house facts; numbers, discounts and government backing held back; Mumbai 2026 lines kept for Mumbai questions; booth cards with 3D pictures, plans and talk minutes, matching the booth page; Talk to our team files an enquiry; Admin lists, settings, notes, Try; WhatsApp hand-over by chat code, off by default, the team\'s replies and STOP respected), on real SQLite', args: ['smoke-bharti.mjs'] },
  { name: 'server: Bharti learns (the review door Claude uses every 36 hours, its own secret; drafts kept as proposed, never reaching Bharti before approval; Admin To review: approve as written or edited, [FILL] blocks approval, a fix changes its note, off switches it off, reject, all audited), on real SQLite', args: ['smoke-bharti-review.mjs'] },
  { name: 'server: after the event (the survey link signed per person, opening saves nothing, answers checked and replaced, the bulk run skips people who answered, the score, the CSV, exhibitor results sent once with a signed Leads link), on real SQLite', args: ['smoke-after-event.mjs'] },
  { name: 'server: questions from the room (asking limits, a double tap is one, no names in the app, one vote each and never your own, withdraw, the moderator key per session, answered and hidden, Admin links), on real SQLite', args: ['smoke-session-qa.mjs'] },
  { name: 'server: Delhi partner and discount codes (Admin makes them, the price in whole rupees plus GST, refusals in words, guessing stopped, paid at the coded price with receipt and emails, 0% counts only, one use, Try again keeps the code, not for moving up, sales per code), on real SQLite', args: ['smoke-delhi-codes.mjs'] },
  { name: 'server: the updates list from the home page (an email only, wrong and mistyped addresses in words, a robot kept out, the same email once, back on after unsubscribing, a limit per address, the Admin card and its download), on real SQLite', args: ['smoke-subscribers.mjs'] },
  { name: 'server: the Mumbai 2026 white papers (nothing on until switched on with its PDF uploaded, the form in words, a robot kept out, the person kept once with the first source, the links answered and emailed once, opening records nothing until the page posts, the PDF private from the bucket, forged, swapped, stale and switched-off links refused, /api/uploads never hands one out, recording links counted, the Admin card, unsubscribe, 30 an hour), on real SQLite', args: ['smoke-white-papers.mjs'] },
  { name: 'server: a visa letter request for Delhi (every box in words, a foreign mobile, no passport number, on the Inquiries desk with its answers, both emails, the same address once a day, twenty a connection an hour, Admin count), on real SQLite', args: ['smoke-delhi-visa.mjs'] },
  { name: 'server: after Mumbai the old ways in take Delhi enquiries (/contact marks each Delhi, the group box at Delhi prices with no online booking, the booth link to /delhi-exhibit; /media-pass to the media enquiry, its route 410; no Mumbai upgrade card in the app; the desk\'s booth reply and the acknowledgement in Delhi\'s words), both states, on real SQLite', args: ['smoke-delhi-contact.mjs'] },
  { name: 'server: AI Agent Summit 2027 as event 3 (free, buyer and paid passes, checkout on bharataiinnovation.com from any host, the gateway, summit emails and result page, showcase applications and partner enquiries on the desk, event 3 closed to the app, Admin list), on real SQLite', args: ['smoke-agent-summit.mjs'] },
  // Two suites that existed but were never part of this run (24 Dec 2026).
  { name: 'integration: one event per sign-in, on real SQLite (a Mumbai sign-in cannot list, open, connect with, message or meet a summit person and the other way round; the summit app opens only what it needs; who may network at the summit; its own emails, meeting day and badge desk)', args: ['smoke-app-events.mjs'] },
  { name: 'unit: one place for each event\'s details (src/data/events.json against the pass, the attending card, the certificate and the server; no two events share a day)', args: ['unit-event-details.mjs'] },
  { name: 'integration: four holes closed on 24 Dec 2026, on real SQLite and a file store (an organisation logo is a picture by its first bytes, an SVG or markup refused; any stored file that is not a plain picture, PDF, video or sound served sandboxed; /staff?next= stays on this site; an admin staff account changed only by a signed-in admin; the sign-in email writes the name as text)', args: ['smoke-upload-staff-guards.mjs'] },
  { name: 'integration: the website review fixes of 24 Dec 2026 (a designed page with a real 404, common guesses sent on, /register and /passes to the Delhi passes, button counts by known names only, contact labels, no State Emblem, recordings on a press, policy pages for Delhi)', args: ['smoke-site-review.mjs'] },
  { name: 'server: one person, one registration (same email or mobile refused)', args: ['smoke-register-dupes.mjs'] },
  { name: 'unit: already registered and buying again (the pass rule, the LinkedIn box, the notice, the code step), each function alone', args: ['unit-already-registered.mjs'] },
  { name: 'server: already registered and buying again (the refusal counted, the sign-in email that carries on to payment), on real SQLite', args: ['smoke-already-registered.mjs'] },
  { name: 'server: duplicates finder and merge, on real SQLite with the production schema', args: ['smoke-merge-dupes.mjs'] },
  { name: 'server: account-ready email opened / clicked / profile marks and the Notification Status counts', args: ['smoke-notify-funnel.mjs'] },
  { name: 'server: account-ready email by itself 5 minutes after registering (or paying), once, the skips, the switch, before the networking email', args: ['smoke-notify-auto.mjs'] },
  { name: 'server: networking app email (one subject, body by pass, the phone of people /networking may name, preview, run order, skips, marks, counts), on real SQLite', args: ['smoke-netmail.mjs'] },
  { name: 'server: the event-week email "Get ready for 20 and 21 Nov" (the four audiences and their order, the six kinds of body, a preview that mints and marks nothing, the send with its token, tag and open picture, opens and clicks, the skips, a run on the pump with no send gap, the clock moving it ten at a time, the counts, the window, the app click line), on real SQLite', args: ['smoke-event-week.mjs'] },
  { name: 'server: entry times for the Free Visitor Pass (Friday morning for the keen local ones and their colleagues, either day for those far away, the rest shared evenly; paid passes, the waiting list and a time already told left alone; a preview that mints nothing; the run on the pump, Friday morning first, the clock ten a minute, the skips; the waiting list let in; the desk on time and not their time; the app pass card; the event-week weekday), on real SQLite', args: ['smoke-entry-slots.mjs'] },
  { name: 'server: Innovation Talk briefs (the list and its statuses, a preview that mints nothing, a send with the pass button and its audit row, changed since sent after the hall moves, the booth contact asked to pass it on, a typed address, an official held back, the saved note, the calendar file)', args: ['smoke-talk-brief.mjs'] },
  { name: 'server: speaker photos (the signed noindex page and its script, RAW photos download as JPEG, no save limit, Save all and Save chosen as a ZIP of only their own photos with every CRC right, more than 100 refused, a wrong size stops the download, the After the Event list, a preview that sends nothing, a send and its record, already sent refused unless again, no email, an official held back unless anyway), on real SQLite', args: ['smoke-speaker-photos.mjs'] },
  { name: 'server: "Are you in the photos?" (who it is for, the preview, one send with the profile sign-in link, skips for found, unsubscribed and opted out, the bulk run of kind find_photos), on real SQLite', args: ['smoke-find-photos.mjs'] },
  { name: 'server: "My photos" on the app\'s home screen (who gets which album: speaker, Innovation Talk speaker by their own email and never the booth contact, guest, attendee; the photos page\'s own count less Not me and hidden photos; four small signed photos, never full size; the ask for a clear photo; no card signed out, for Delhi, a campus panel only or after Don\'t match my photos; the card lifted out of /app.js), on real SQLite', args: ['smoke-my-photos.mjs'] },
  { name: 'server: exhibitors\' booth photos (the data file, the dashboard tab only for a Mumbai exhibitor and only its own photos signed for it, hidden ones gone, "Save all" as one ZIP of real-sized photos byte for byte with every CRC right and only for its own signed-in company, the After the Event list, a preview that sends nothing and carries no full-size link, a send to the booth contact with a sign-in button that lands on Booth photos, already sent refused unless again), on real SQLite', args: ['smoke-booth-photos.mjs'] },
  { name: 'server: photos email marks (the album page reports a visit from its own script, never the organiser\'s Open their page; one open picture in the sent email, none in the preview; wrong signatures mark nothing; saves from the photo store; the After the Event lines and summary), on real SQLite', args: ['smoke-photo-tracking.mjs'] },
  { name: 'server: "We found more photos of you" (only people already sent a photos email whose album grew, counted against their last email, the same address, small photos only, one send recorded so the next run counts from there, opted-out and nothing-new refused, a booth\'s dashboard sign-in), on real SQLite', args: ['smoke-more-photos.mjs'] },
  { name: 'server: event photos in R2 (a link opens only for its person, photo and size; hidden or missing is gone; full-size saves recorded with no limit, saving again adds to its times; the summary, list, hide and best-of for the organiser; no migration 0064 is safe), on real SQLite', args: ['smoke-photo-store.mjs'] },
  { name: 'server: WhatsApp from our own number (Meta played: the values never come back out, the webhook handshake and signature, messages for approval, who each send reaches and who is left out, the queue by hour, minute and day, delivered and read, replies, STOP, the button link, a send pausing itself), on real SQLite', args: ['smoke-whatsapp.mjs'] },
  { name: 'server: WhatsApp, the second set (Meta, the payment gateway and the phone alert services played: chat flows step by step and handing over to a person, forms published and their answers, the shop and a payment from tap to Paid, a second number answering as itself, one alert for a burst of messages)', args: ['smoke-whatsapp-more.mjs'] },
  { name: 'server: a reply to an enquiry and a message to ticked attendees on WhatsApp (not connected, waiting for Meta, the approved message with the reply on one line, typed words inside 24 hours, too long, STOP, replied with a note, my own WhatsApp, who is left out and why, at most 50), on real SQLite', args: ['smoke-team-whatsapp.mjs'] },
  { name: 'server: Ask in Admin (Workers AI played: admin only, the model given totals and never an address, an answer shown only when every number in it is in the totals, the second model, plain and object replies, the briefing; the page carrying the sidebar groups, bottom bar and hooks), on real SQLite', args: ['smoke-admin-assist.mjs'] },
  { name: 'server: help email to people stuck on the way in, the badge or the pass (steps counted, startup report, dead links, the clock, by hand, /app.js caching)', args: ['smoke-help.mjs'] },
  // Save the app on the phone (13 Nov 2026): the block in every email, the card's counts.
  { name: 'server: "Save the app on your phone" in every email to a person, sent and previewed (above the unsubscribe line), none to the team, Delhi 2027 or after the event, none after Day 2; the card counted (home.*) and on the Overview card', args: ['smoke-app-on-phone.mjs'] },
  { name: 'server: sign-in token rules (expiry, uses, two live links, a stale one, codes and attempts, a new code retires codes only, a new email link retires nothing)', args: ['unit-login-tokens.mjs'] },
  { name: "server: every email's sign-in link keeps working end to end (welcome, account-ready at 5 min, networking at 10, the help steps, the code), on real SQLite", args: ['system-email-links.mjs'] },
  { name: 'server: campus panel "Are you coming?"', args: ['smoke-panel-answers.mjs'] },
  { name: 'server: AI marketplace gates, pages and exhibitor invites', args: ['smoke-marketplace.mjs'] },
  { name: 'server: exhibitor teams (passes by booth type, the Delegate Pass past them, an exception by the organisers, the contact gets no pass unless listed, the email, the CSV), on real SQLite', args: ['smoke-exhibitor-team.mjs'] },
  // Innovation Talks: hall, time, the speaker's details, the missing-details email and
  // Announce (12 Nov 2026), at four levels.
  { name: 'unit: Innovation Talks, each rule alone (the time in words and every refusal, the time file agreeing with the server, what is missing, where an email comes from, the form, the clash warning, the announcement with both hall names)', args: ['unit-innovation-talks.mjs'] },
  { name: 'integration: Innovation Talks on real SQLite (the 49 talks and the time file, public and admin lists, add and edit, contacts, the missing-details email, no password, before and after 0052)', args: ['smoke-innovation-talks.mjs'] },
  { name: 'system: Innovation Talks, one talk from no time to complete (a time and hall, the booth contact emailed, the reply typed in, the app list, the announcement, Ask everyone once)', args: ['system-innovation-talks.mjs'] },
  { name: 'browser: Innovation Talks on a laptop (by day, both hall names, filters, the edit form, a time given, the email previewed and sent, Announce) and the app tab on a phone', args: ['browser-innovation-talks.cjs'], harness: 'talks-harness.mjs', port: 8863, portEnv: true },
  { name: 'integration: the missing-details email to Innovation Talk speakers by itself (off until switched on, one a minute, the sending hours, 48 hours between asks by hand or by itself, three at most, a failed send, the switch), on real SQLite with the clock moved', args: ['smoke-talk-auto.mjs'] },
  // The scheduler in Admin -> Conference (12 Nov 2026), at four levels.
  { name: 'unit: the scheduler, each rule alone (the hours of a day, free time in a hall, where a session fits, which session is which Innovation Talk, every note on the attention list, an event in words)', args: ['unit-scheduler.mjs'] },
  { name: 'unit: the programme downloads from the scheduler (the PDF page with and without speaker photos, drafts left out, text escaped, no email or mobile; the Excel workbook read back: two sheets, the coloured heading that stays in place, filters, one speaker a line)', args: ['unit-schedule-downloads.mjs'] },
  { name: 'integration: the scheduler on real SQLite (the read, moving a session and its refusals, an Innovation Talk kept in step, find a free slot, Delhi started and copied as drafts and never public, a speaker with details and their Speaker pass)', args: ['smoke-scheduler.mjs'] },
  { name: 'system: the scheduler, one planner across the programme, the Innovation Talks list, the app and passes (a talk placed, a clash made and fixed, a new speaker with a pass, Delhi private, the email by itself)', args: ['system-scheduler.mjs'] },
  { name: 'browser: the scheduler on a laptop (needs attention, free time, find a free slot, a new speaker with email and pass, names in one box, drag and Undo, zoom, day apart from time, Delhi) and the attention list on a phone', args: ['browser-scheduler.cjs'], harness: 'conference-harness.mjs', port: 8871, portEnv: true },
  { name: 'server: booth leads by badge scan (who may scan, the lead screen, ratings and notes, the list for the whole team) and the exhibitor list in the app (real exhibitors only, no internal notes), on real SQLite', args: ['smoke-booth-leads.mjs'] },
  { name: 'browser: the booth lead scanner on a phone (badge after badge, Hot and an interest saved on tap, no signal kept on the phone and sent later, a colleague’s pass saves nothing)', args: ['browser-booth-leads.mjs'] },
  { name: 'server: the badge desk over two days (one check-in per person per day, check in on scan, undo, a scan made offline, stats by day, the saved list), on real SQLite with the clock moved', args: ['smoke-desk-days.mjs'] },
  { name: 'server: checkout on this site (CCAvenue), the switch, the answer, the queues', args: ['smoke-payments.mjs'] },
  // A paid pass moving up for the difference, at four levels (5 Nov 2026). The
  // fourth, a phone in a real browser, is section 3b of pay-test.cjs below.
  { name: "unit: pass upgrade (the app's own ladder and difference, the server's rule for every holder and every pass on both sides of the dated price change, and the two agreeing), on real SQLite", args: ['unit-upgrade-steps.mjs'] },
  { name: 'integration: pass upgrade (the order for the difference, hand-off, the answer, the pass and what was paid in all, receipt, emails, the same answer twice, cancel, wrong amount, forged answer, a badge set by hand, midnight, prompts counted, the pages), on real SQLite', args: ['integration-upgrade.mjs'] },
  { name: 'system: one person from a free registration to Delegate, Premium Delegate and VIP across the price change (the gates, the workshop seat, the account email link, three receipts, the payments queue, "What sells", the Overview board), on real SQLite', args: ['system-upgrade-journey.mjs'] },
  { name: 'integration: last-week offers and the Student Pass (Delegate and Exhibitor passes to VIP at the offer price, the paid showcase slot with its cap, pass and talk row, the offer emails, the Student Pass and its half of each workshop, the certificate naming the pass, the pages, and everything back as it was when switched off), on real SQLite', args: ['integration-offers.mjs'] },
  // A pass set by hand, at four levels; the fourth, a real browser, is further down.
  { name: 'unit: the hand-written pages after the price rise (the current price beside the old one struck through, no countdown, what search engines are told)', args: ['unit-price-rise.mjs'] },
  { name: 'unit: a pass set by hand (who is asked, what an answer writes, the same four passes as the server)', args: ['unit-pass-answer.mjs'] },
  { name: 'integration: a pass set by hand (Full Edit, the inline cell, Set pass and Add Attendee, each answer, money on record, nobody else touched)', args: ['integration-pass-answer.mjs'] },
  { name: 'system: a pass set by hand, then what the person can do (the pass, an upgrade, Pay now) and how the Overview counts it', args: ['system-pass-answer.mjs'] },
  { name: 'server: Campus Series insights reports (gated PDF, /insights form, reports email, admin pump)', args: ['smoke-reports.mjs'] },
  { name: 'server: panel email as server jobs (scheduler door, claim, stop, resume, done, failures)', args: ['smoke-mail-jobs.mjs'] },
  { name: 'server: workshop seats (who may choose, the seat limit, switching cut-off, admin, door scan)', args: ['smoke-workshops.mjs'] },
  { name: 'server: certificate preview in Admin (Workshop Seats marks each seat holder ready, not checked in that day or not over, and every mark agrees with the attendee\'s own answer; Admin only; one drawing in /js/cert-render.js loaded by /app and /admin for all three certificates; the QR: a signed /certificate/<code> only with a certificate the person may download, the page reading name and certificate from the database, a changed number or signature refused, the sample, campus panels), on real SQLite', args: ['smoke-cert-preview.mjs'] },
  { name: 'integration: workshop emails on real SQLite (who is on the list, "choose" and "seat", a preview that sends and mints nothing, the signed seat-picker link, no repeat within 12 hours, closed and full workshops left out, the panel on /admin)', args: ['smoke-workshop-reminder.mjs'] },
  { name: 'integration: the Delegate Pass workshop bonus of 16 Nov 2026 on real SQLite (listed holders may take a seat, paid or given free, not refunded, not a later Delegate; the admin lists; their own email, once, by the clock, 9am-9pm, not unsubscribed; no invitation; the call list; Premium Delegate refused and out of the app Move up list; the VIP offer email)', args: ['smoke-workshop-bonus.mjs'] },
  { name: 'server: a guest with only a mobile number (the team only, the number as typed, Visitor free / Delegate and VIP complimentary, the WhatsApp message, the same number again, the guest\'s pass page and the desk scan, never an email to a stand-in address)', args: ['smoke-team-guest.mjs'] },
  { name: 'server: exhibitors email attendees (only a signed-in exhibitor; two rows one company; the list never has an address and leaves out the unsubscribed, a no, panel only, the team, their own team; From with the name of the writer; replies to the account or an address confirmed by a code; the edition limit, once in 30 days, a weekly cap per person, 20 a day with the rest the next day; review, approve, send back; the signed stop links; an interrupted send never twice), on real SQLite', args: ['smoke-exhibitor-mail.mjs'] },
  { name: 'server: exhibitors give Visitor Passes from their dashboard (Mumbai exhibitors only, always a Visitor Pass, the invite and booth in the message, nobody named on a refusal, a sheet, the company limit, each company its own, the pass page and desk scan, the team door unchanged)', args: ['smoke-exhibitor-guest.mjs'] },
  { name: 'server: pass QR and badge desk (signed token, verify screen states, check-in, lookup, reissue, scanner, encoder round trip)', args: ['smoke-pass-desk.mjs'] },
  { name: 'browser: badge desk scanner (fake camera, iPhone without BarcodeDetector, native reader failing, hostile QR)', args: ['browser-scan-page.mjs'] },
  { name: 'unit: the Delhi 2027 page (form rules, calendar file, facts, the tab on every page, one stylesheet version), each alone', args: ['unit-delhi.mjs'] },
  { name: 'unit + server: Share your Bharat AI moment (/share): the words for every card and platform, the photos and logos, the step counter, the app card and link', args: ['unit-share-moment.mjs'] },
  { name: 'browser: /share on a phone (signed out and as a VIP, who I met, a talk, a panel in Story size, the steps counted)', args: ['browser-share.cjs'] },
  { name: 'unit: the app after Mumbai (thank you and Delhi 2027 on the front screen, Delhi passes, Register points to Delhi, Delhi booths; the old screen while MUMBAI_SALES_OPEN=1)', args: ['unit-app-after-mumbai.mjs'] },
  { name: 'system: Delhi 2027 from an advert to Admin Enquiries (the page\'s own script, real worker, real SQLite, team email, the build)', args: ['smoke-delhi.mjs'] },
  { name: 'unit: the Delhi 2027 passes form (its rules, its figures against the server), each alone', args: ['unit-delhi-pay.mjs'] },
  { name: 'booth applications, Mumbai and Delhi: the Delhi page\'s rules, the route on real SQLite (every answer, both emails, refusals, limits), the saved replies', args: ['smoke-booth-apply.mjs'] },
  { name: 'server: buying a Delhi 2027 booth end to end (the booths SQL file twice, the Aegis group booths, the public list with logos and no money; apply, approve at a price, the hold, the email with the sample picture; the pay page in metres and feet, a CCAvenue order for event 2, the gateway answer: sold, exhibitor, emails; the booth page, logo on the name plate, artwork never public, Admin review), on real SQLite', args: ['smoke-delhi-booths.mjs'] },
  { name: 'system: a paid Delhi pass, from the form through CCAvenue to the receipt and Admin, kept apart from Mumbai (real worker, real SQLite)', args: ['smoke-delhi-pay.mjs'] },
  { name: 'system: the Delhi 2027 app at /app/delhi (closed until Admin opens it, the team excepted; its own sign-in kept apart from Mumbai; the Mumbai free and paid line; an unpaid pass pays at Delhi prices and is never listed; links in emails open the Delhi app), real worker, real SQLite', args: ['smoke-delhi-app.mjs'] },
  { name: 'browser: a paid Delhi pass on a phone and a laptop, the form, the gateway played, the result page', args: ['browser-delhi-pay.cjs'], harness: 'delhi-harness.mjs', port: 8801, portEnv: true },
  { name: 'browser: Delhi codes on a phone (a partner link fills the code, the old price struck through, another pass re-checks, a wrong code in words, checkout at the coded price) and Admin Delhi 2027', args: ['browser-delhi-codes.cjs'], harness: 'delhi-harness.mjs', port: 8803, portEnv: true },
  { name: 'browser: visitors from outside India (the /delhi section, the /delhi-visa form on a phone at 390 and 320 px, both emails, Admin Delhi 2027 opening the requests on the Inquiries desk)', args: ['browser-delhi-visa.cjs'], harness: 'delhi-harness.mjs', port: 8804, portEnv: true },
  { name: 'the Hindi Delhi page (/delhi-hi) is made from the English one and up to date (every sentence paired)', args: ['../gen-delhi-hi.mjs', '--check'] },
  { name: 'the sector pages (/sectors and /ai-in-*), their lines in llms.txt and the sitemap are made from scripts/data/sector-pages.mjs and up to date (only confirmed Mumbai speakers, every link and icon real)', args: ['../gen-sector-pages.mjs', '--check'] },
  { name: 'unit: the sector pages and what makes the site findable (structured data, the links in from home, /conference, /exhibition and the footers, llms.txt Delhi first, the sitemap, the passes page prices, the IndexNow key), each rule alone', args: ['unit-sector-pages.mjs'] },
  { name: 'the Mumbai 2026 speakers on /past-speakers are made from scripts/data/mumbai-2026-speakers.json and up to date', args: ['../gen-past-speakers.mjs', '--check'] },
  { name: 'Powered by IDFC FIRST Bank and the partners on every email (elasticFetch), every Mumbai page, the app and the exhibitor dashboard (unit-partners, gen-partners-strip --check)', args: ['unit-partners.mjs'] },
  { name: 'the partners through the worker: an admin preview and the sent email carry the block once, the album page, /contact and /inquiry show it, the app gets the seven with Powered by', args: ['smoke-partners.mjs'] },
  { name: 'browser: Delhi 2027 on a phone and a laptop, the form on the real worker, the menu on every page, the home page\'s heading font', args: ['browser-delhi.cjs'], harness: 'delhi-harness.mjs', port: 8786, portEnv: true },
  { name: 'browser: Delhi floor, a booth tapped on the 2D plan shows its picture, size and price (laptop and phone)', args: ['browser-delhi-floor-panel.cjs'], harness: 'delhi-harness.mjs', port: 8913, portEnv: true },
  { name: 'server: reminders for a sold Delhi booth\'s logo and artwork (off by default; 2 and 7 days for the logo, 21 days and before the deadline for anything missing; 9 am to 9 pm India; one email, not a pile; a failed send tried again; Aegis booths and no address left out; Ask for a change emailed at once) and the GST invoice form filled from checkout, on real SQLite', args: ['smoke-delhi-booth-reminders.mjs'] },
  { name: 'unit: the Government page (the rules of the nomination form, its words, the people it names, the Govt tab on every page), each alone', args: ['unit-government.mjs'] },
  { name: 'system: a nomination from a Ministry, from the link in a letter to Admin Enquiries (the script of the page, real worker, real SQLite, team email, the build)', args: ['smoke-government.mjs'] },
  { name: 'browser: the Government page on a phone and a laptop, the nomination on the real worker, the Govt tab', args: ['browser-government.cjs'], harness: 'delhi-harness.mjs', port: 8788, portEnv: true },
  { name: 'browser: the motion on the conference page on a phone and a laptop, with animations off, and without its files', args: ['browser-conference-motion.cjs'], harness: 'delhi-harness.mjs', port: 8799, portEnv: true },
  { name: 'unit: the people on the conference schedule (the list of who is who, the markup, small pictures, the app\'s SQL untouched, the generator in step with the JSON)', args: ['unit-schedule-people.mjs'] },
  // The website from the app (16 Nov 2026): the shared renderer, and /conference drawn live from D1.
  { name: 'unit: the website from the app, each rule alone (the kind of each item, who is on a panel and who moderates, an exhibitor talk found by company, drafts left out, the other halls during the opening keynotes, the schedule markup and anchors, the speaker grids, the JSON-LD performers, llms lines, the marker filling)', args: ['unit-programme.mjs'] },
  { name: 'integration: the website drawn live from the app on real SQLite (the public programme without email or mobile, /conference as built until the switch is on, then the schedule, Tracks, FAQ and speaker grids from D1, a panel and a speaker saved in Admin on the page at once, a draft kept off, a broken database never breaking the page)', args: ['smoke-site-live.mjs'] },
  { name: 'browser: the people on the conference schedule on a phone, a small phone and a laptop (photo, designation, department, logo; no hall on either day widens the page)', args: ['browser-schedule.cjs'], harness: 'delhi-harness.mjs', port: 8869, portEnv: true },
  { name: 'browser: the redesigned workshops page on a phone and a laptop: no words lost, every effect, animations off, without its motion files', args: ['browser-workshop-redesign.cjs'], harness: 'delhi-harness.mjs', port: 8807, portEnv: true },
  { name: 'unit: the call for workshop partners (every rule of the form, what it sends, its words, Admin label and Overview line), each alone', args: ['unit-workshop-partner.mjs'] },
  { name: 'system: a workshop idea from a shared link to Admin Enquiries and the Overview board (the page\'s own script, real worker, real SQLite, team email)', args: ['smoke-workshop-partner.mjs'] },
  { name: 'browser: the partner page (live 9 Dec 2026) on a phone and a laptop: every Delhi price kept, the goal and budget filter, each Enquire button carried into the form, an enquiry on the real worker, the photos, animations off', args: ['browser-partner-redesign.cjs'], harness: 'delhi-harness.mjs', port: 8817, portEnv: true },
  { name: 'browser: the call for workshop partners on a phone and a laptop, the form on the real worker', args: ['browser-workshop-partner.cjs'], harness: 'delhi-harness.mjs', port: 8790, portEnv: true },
  { name: 'browser: the site\'s pages on a phone (11 Dec 2026): each inside its budget of screens, nothing past the edge, swipe rows from their first card, no text under 12 px, short lines on phones and long ones on laptops', args: ['browser-site-phone.cjs'], harness: 'delhi-harness.mjs', port: 8911, portEnv: true },
  { name: 'browser: delegate app (chat, connect, meet, inbox, back, XSS)', args: ['browser-delegate.cjs'], harness: 'app-harness.mjs', port: 8770 },
  { name: 'browser: networking on a phone ("N people would like to meet you" on Home, Find people for me, the Scan, Here today and Hosted Buyers chips, Interested on a profile and the match sheet, Block or report, Download my contacts; 44px targets, hostile names stay text)', args: ['browser-net-plus.cjs'], harness: 'app-harness.mjs', port: 8770 },
  // portEnv: the harness and the test read HARNESS_PORT, so a busy :8772 (another
  // session's run) moves this suite to :9772 instead of failing it.
  { name: 'browser: phone journey and admin Campus panels block', args: ['phone-test.cjs'], harness: 'phone-harness.mjs', port: 8772, portEnv: true },
  { name: 'browser: stuck on the way in (startup check, refresh, steps, slow), a dead link, and the badge and pass steps counted', args: ['browser-help.cjs'], harness: 'phone-harness.mjs', port: 8778, portEnv: true },
  { name: "browser: a phone opens each email's sign-in button, oldest first after newer emails went out, on the real worker and real SQLite; a dead link opens the sign-in box", args: ['browser-login-links.cjs'], harness: 'login-harness.mjs', port: 8780, portEnv: true },
  { name: 'browser: save the app on the phone (the card under the pass on Android, the install box or the steps, closing it until 18 Nov, the account menu; an iPhone from "Show me how" signed out; the saved app; inside LinkedIn; a laptop)', args: ['browser-app-on-phone.cjs'], harness: 'login-harness.mjs', port: 9786, portEnv: true },
  { name: 'browser: "My photos" on an Android phone (the card first on the home screen, the count, four photos, See all my photos opening their own signed page in a new tab, thumb-sized buttons, no sideways scroll; Are you in the event photos? with Add my photo)', args: ['browser-my-photos.cjs'], harness: 'login-harness.mjs', port: 9788, portEnv: true },
  { name: 'browser: the admin Overview board (who holds which pass, money from passes, waiting on you, days to go) on the real worker and real SQLite, desktop and phone', args: ['browser-board.cjs'], harness: 'board-harness.mjs', port: 8782, portEnv: true },
  { name: 'browser: the admin frame (sidebar groups that fold, Ask with Ctrl+K going to a screen and answering from the totals, an AI answer played, Today at a glance, Jump to; on a phone the bottom bar, the drawer, a form from the bottom, all 28 screens no wider than the phone) on the real worker and real SQLite', args: ['browser-admin-shell.cjs'], harness: 'board-harness.mjs', port: 8893, portEnv: true },
  { name: 'browser: the admin made easier for the team (your name on the sign-in screen and on every change, Add your name in the top bar, My screens pinned under Overview, the screens with nothing on the Delhi tab folded away, readable event buttons, Ended on a past event; laptop and phone) on the real worker and real SQLite', args: ['browser-admin-team.cjs'], harness: 'board-harness.mjs', port: 8894, portEnv: true },
  { name: 'browser: the admin Attendees search (typing a whole name with the cursor kept, any word order, mobiles, best first, nothing found, keys) on the real worker and real SQLite', args: ['browser-admin-search.cjs'], harness: 'board-harness.mjs', port: 8798, portEnv: true },
  { name: 'browser: a pass set by hand (the question on all four Admin screens, cancelling, the amount, then the person on a phone)', args: ['browser-pass-answer.cjs'], harness: 'login-harness.mjs', port: 8794, portEnv: true },
  { name: 'browser: an urgent notice stays until closed; a meeting is a day and a time with busy times greyed, on a phone', args: ['browser-meeting-slots.cjs'], harness: 'login-harness.mjs', port: 8794, portEnv: true },
  { name: 'browser: the survey on a phone (from the email, missed question, broken link, 390 and 320 px) and Admin, After the Event with its previews', args: ['browser-after-event.cjs'], harness: 'login-harness.mjs', port: 8794, portEnv: true },
  { name: 'browser: Admin, After the Event, Booth photos, everyone at each company: "Team" on a row (who they are, which email each has had, send to those who have not) and the two send-to-every-team buttons (count first, ask, nobody twice), desktop and phone', args: ['browser-after-team.cjs'] },
  { name: 'browser: questions on a phone (the button, a title with markup as text, ask, vote), the moderator screen, the hall screen with no names, Admin Live Q&A', args: ['browser-session-qa.cjs'], harness: 'login-harness.mjs', port: 8794, portEnv: true },
  { name: 'unit: the free-pass waiting list, each rule alone (the switch, the entry rule as a table, the roster codes, the sanitiser, the words on /register and /passes, the admin page functions, a database without 0056)', args: ['unit-waitlist.mjs'] },
  { name: 'server: the free-pass waiting list (register with the switch off and on, the two emails, no pass, the desk, the admin decision, the bulk run, the board), on real SQLite with 0056', args: ['smoke-waitlist.mjs'] },
  { name: 'integration: the waiting list closes 16 Nov, 5 PM, on real SQLite (the email to those on it: every free place taken, the close, no on-spot registration, the pass that fits and the Expo Pass, no hope; who bought is skipped; Admin confirms before the close, refused after; /register words before and after)', args: ['smoke-waitlist-close.mjs'] },
  { name: 'system: free passes full: the switch thrown, a person joins the waiting list, is confirmed with a slot by the minute clock and gets in, someone registered before is untouched, the switch off again', args: ['system-waitlist.mjs'] },
  { name: 'browser: free passes full on a phone: /register says waiting list, a real registration lands on the waiting-list screen with the Delegate band, the app pass card says so and opens the Delegate steps', args: ['browser-waitlist.cjs'], harness: 'login-harness.mjs', port: 8846, portEnv: true, env: { TEST_NOW: '2026-11-12T06:00:00Z' } },
  { name: 'browser: Register a guest on a phone (the team\'s menu only, a short number caught, a complimentary VIP Pass, Send on WhatsApp), then the guest\'s pass page draws the pass, its QR reads, Save the picture', args: ['browser-team-guest.cjs'], harness: 'login-harness.mjs', port: 9471, portEnv: true },
  { name: 'integration: /register asks who they are first, on real SQLite (the answer kept from the fixed list only, saved before any pass is chosen, before 0063; how many have registered: every row of the event once, the main event and the campus panels together, nothing else, cached a minute)', args: ['smoke-register-choose.mjs'] },
  { name: 'integration: the Expo Pass on real SQLite (Rs 999 + GST in the config, bought from a free Visitor Pass on the waiting list: paid, no lunch, off the list, the pass issued; the same pass refused, Delegate for the difference; unpaid it does not admit; /passes, /register and the app sell it)', args: ['smoke-expo-pass.mjs'] },
  { name: 'unit: Delhi booth prices in phases (midnight IST, exact prices, only the eight booth figures rewritten, the words per phase, the application keeps its price, the worker wiring)', args: ['unit-booth-phases.mjs'] },
  { name: 'unit: /register and /inquiry each rule alone (one list of booths, against /exhibition: size, price, passes, talk; the small functions; prices by date; every box labelled; nothing required in a folded part; movement only with animations on)', args: ['unit-booking-pages.mjs'] },
  { name: 'integration: /register and /inquiry, the script of each page against the real routes on real SQLite (the row, the email, refusals, no signal)', args: ['smoke-booking-pages.mjs'] },
  { name: 'system: a buyer from /passes through the gateway to Admin, a visitor moving up, someone already registered, an exhibitor from /exhibition to the team', args: ['system-booking-journey.cjs'], harness: 'login-harness.mjs', port: 8842, portEnv: true },
  { name: 'browser: the redesigned /register and /inquiry on a phone, a small phone and a laptop: no words lost, the free and paid choice, the paid form, booths to scale, a real registration and enquiry, every effect, animations off, without the motion files, without any script', args: ['browser-booking-redesign.cjs'], harness: 'login-harness.mjs', port: 8844, portEnv: true },
  { name: 'browser: the redesigned passes page on a phone, a small phone and a laptop: no words lost, every price, every buy button reaches the paid form, the bar with no script, animations off, without its motion files', args: ['browser-passes-redesign.cjs'], harness: 'login-harness.mjs', port: 8821, portEnv: true },
  { name: 'browser: the price rise on a phone and a laptop (the old price really struck through, on the screen, the charge is the current price)', args: ['browser-price-rise.cjs'], harness: 'login-harness.mjs', port: 8796, portEnv: true },
  { name: 'browser: panel email as a server job (start, pace, stop, resume, done, the scheduler note)', args: ['pace-test.cjs'], harness: 'pace-harness.mjs', port: 8774 },
  { name: 'browser: buying a pass on a phone (checkout, result, retry, checkout off, invoice queues), and end to end a paid pass moving up for the difference (pass card, the sheet, the sum, the gateway, an email link)', args: ['pay-test.cjs'], harness: 'pay-harness.mjs', port: 8776 },
  { name: 'system: already registered, buying from an ad on another phone (real worker, real SQLite, the real emails, link, code, send again, known mobile, shared phone, unpaid pass, all the way to paid)', args: ['browser-already-registered.cjs'], harness: 'login-harness.mjs', port: 8784, portEnv: true },
  { name: 'browser: the redesigned AI Marketplace on a phone and a laptop: search, every filter, the bar that stays, sign-in buttons, a failed load, animations off, without its motion files', args: ['browser-marketplace-browse.cjs'], harness: 'mk-browse-harness.mjs', port: 8812, portEnv: true },
  { name: 'browser: the redesigned product page on a phone and a laptop: the inquiry on top and in the bar, folded sections, more like this, hostile text, not found, animations off', args: ['browser-marketplace-product.cjs'], harness: 'mk-browse-harness.mjs', port: 8814, portEnv: true },
  { name: 'unit: the app in the same design as the website (the same colours, every movement stoppable and cheap, nothing un-hides what sign-in hides, versions, the speed budget, Conference Schedule)', args: ['unit-app-design.mjs'] },
  { name: 'integration: the app in the same design as the website, through the built worker (every id once, a button per tab per screen, the footer links, the page no heavier)', args: ['integration-app-design.mjs'] },
  { name: 'system: one person through the redesigned app as their pass changes (free, paid, unpaid, every kind of pass, the directory note, the schedule buttons, signing out)', args: ['system-app-design.cjs'], harness: 'phone-harness.mjs', port: 8837, portEnv: true },
  { name: 'browser: the redesigned app on a phone and a laptop: the bars, five tabs that fit, each moved button, words readable, the menu at every width, animations off, without its files', args: ['browser-app-redesign.cjs'], harness: 'phone-harness.mjs', port: 8835, portEnv: true },
  { name: 'browser: an exhibitor lists a product on the AI Marketplace (sign-in link, the form, plain domains, images, every way the button looked dead, dashboard edit, approval, public page, inquiry)', args: ['mp-test.cjs'], harness: 'mp-harness.mjs', port: 8779, portEnv: true },
  { name: 'browser: exhibitor teams on a phone (the emailed link, the form, a photo, the pass, the Delegate Pass prompt, branding, the stage talk) and Teams & Passes on a laptop', args: ['browser-exhibitor-team.cjs'], harness: 'team-harness.mjs', port: 8851, portEnv: true },
  { name: 'browser: Visitor passes on the exhibitor dashboard on a phone (the menu item, one visitor with WhatsApp and email, a CSV and an Excel sheet, the count after closing)', args: ['browser-exhibitor-guest.cjs'], harness: 'team-harness.mjs', port: 8889, portEnv: true },
  { name: 'browser: Email attendees on a phone (the menu item, Startups, choosing two, the From line with her name, another reply address confirmed with the emailed code, the preview, sent for review, 320px) and Admin, Exhibitor emails approving it on a laptop', args: ['browser-exhibitor-mail.cjs'], harness: 'exhibitor-mail-harness.mjs', port: 8852, portEnv: true },
  { name: 'browser: Badge Desk as an app (the manifest and icons, the scanner opening with the network cut, a pass check and the sign-in page never from a copy, signing out forgetting the copy)', args: ['browser-desk-app.cjs'], harness: 'team-harness.mjs', port: 8853, portEnv: true },
  { name: 'unit: the enquiry desk, each rule alone (money in lakhs, reply fields, safe spreadsheets, search, smart views, insights, advice, notes, history in words)', args: ['unit-inquiry-desk.mjs'] },
  { name: 'integration: the enquiry desk on real SQLite (owners by type, the automatic acknowledgement and its limits, who each sender already is, scores and suggested types, changes one and many, notes, replies, settings, the morning summary from the clock, 0053 before and after)', args: ['smoke-inquiry-desk.mjs'] },
  { name: 'system: one booth buyer from the enquiry form to Won (acknowledgement, owner, Hot, the summary chasing, the saved reply, value and follow-up, booth and pass, Won in Insights)', args: ['system-inquiry-journey.mjs'] },
  { name: 'browser: Admin Inquiries on a laptop and a phone (views, search, keys, one enquiry, many at once, Pipeline by dragging, Insights, Automation, export, a link from an email)', args: ['browser-inquiry-desk.cjs'], harness: 'inquiry-harness.mjs', port: 8861, portEnv: true },
  // The Media & Influencer Pass: /media-pass, and Admin -> Media & Influencer (12 Nov 2026), at four levels.
  { name: 'unit: the Media & Influencer Pass, each rule alone (followers as typed, links, every question in order with its box, the page and the server asking in the same words, the admin screen: handles, links, times in India, a hostile request drawn as text)', args: ['unit-media-pass.mjs'] },
  { name: 'integration: the Media & Influencer Pass on real SQLite (the page, every refusal matching the page, a request with its answers, the two emails, the same address again, the limit, the admin list and guard, approve: new, raised, a paid pass kept, a held mobile, the link signing in; decline; email down)', args: ['smoke-media-pass.mjs'] },
  { name: 'system: the Media & Influencer Pass, one creator from the site\'s links to the pass at the door (applies, the team told, approved, signed in by the email, VALID PASS Influencer Pass) and a journalist declined', args: ['system-media-pass.mjs'] },
  { name: 'browser: the Media & Influencer Pass form on a phone (360 and 390 wide, each mistake under its box, the server\'s refusal, the thank-you) and Admin on a laptop and a phone (the count, the answers, approve, decline, tabs)', args: ['browser-media-pass.cjs'], harness: 'media-harness.mjs', port: 8867, portEnv: true },
  // Group booking (12 Nov 2026; two tiers 13 Nov: 3-4 passes 15% off, 5+ 30% off), paid online at /group.
  { name: 'integration: group booking on real SQLite (the page and its prices, the two tiers, every refusal, one order for the group, the gateway, each person a paid pass with their share, the emails, the queues, the pages that state the rule)', args: ['smoke-group-booking.mjs'] },
  { name: 'browser: group booking on a phone (360 wide, the tiers in the live total, each mistake next to its field, add and remove people, a reload keeps the list, the server refusing a pass holder, through the gateway to the result)', args: ['browser-group-booking.cjs'], harness: 'group-harness.mjs', port: 8883, portEnv: true },
  // Admin -> Submissions: logos, photos and team lists that arrived by email (12 Nov 2026), at four levels.
  { name: 'unit: Admin Submissions, each rule alone (what a file is offered as, the body sent for a choice, what was done in words, sizes and times in India, nothing from an email becoming markup, a link or a file address)', args: ['unit-submissions.mjs'] },
  { name: 'integration: Admin Submissions on real SQLite (who may post an email, what is filed and what is left, the same picture twice, sure and likely senders, people read from the words, a logo, photos and a team used, undo, set aside, the switches, the website list, the sender list, an SVG sandboxed, before 0055, 0052 and 0050)', args: ['smoke-submissions.mjs'] },
  { name: 'system: Admin Submissions, one exhibitor from "please add our logo" to the app (the logo, the team with a pass, the speaker photo in the talks list, the website list, known senders, a newer logo used on arrival and undone)', args: ['system-submissions.mjs'] },
  { name: 'browser: Admin Submissions on a laptop and a phone (the sidebar count, a card per email, a logo used and undone, a photo, people added, nothing chosen refused, an attacking email shown as text, a vector file that cannot run, set aside, the switch)', args: ['browser-submissions.cjs'], harness: 'submissions-harness.mjs', port: 8865, portEnv: true },
  // Admin -> Conference: programme, speakers, halls, announcing (12 Nov 2026), at four levels.
  { name: 'unit: Admin Conference, each rule alone (one person however the agenda spells them, the speaker line the app splits, clashes, times in words, both hall names, the slot email and its escaping)', args: ['unit-conference.mjs'] },
  { name: 'integration: Admin Conference on real SQLite before and after 0054 (who may call it, speakers refused, added, renamed, hidden, deleted, sessions writing the line, clashes, drafts, halls, announce, slot email, photo, the real agenda)', args: ['smoke-conference.mjs'] },
  { name: 'unit: the organising team, each rule alone (who is on it, an owner cleaned, kept, cleared and never duplicated, rows it did not write skipped; the Organiser pass black and saffron, Student and Influencer printed as themselves)', args: ['unit-organiser-team.mjs'] },
  { name: 'integration: the organising team as owners on real SQLite (Conference speakers and sessions from a box or a save, kept by a drag, gone with a delete, audited; the enquiry Owner list; Teams & Passes with the work address from the sheet; who may call)', args: ['smoke-organiser-team.mjs'] },
  { name: 'system: one person joins the team by the Organiser pass and leaves it (on every owner list, given a speaker, a panel, an exhibitor and an enquiry, the pass and the badge desk page, back to Visitor keeps what they own)', args: ['system-organiser-team.mjs'] },
  { name: 'browser: Admin Conference on a laptop and a phone (the board, a session by clicking a hall, a clash, a draft, a speaker with a photo given a slot, announce, slot email, hide, halls, list, CSV, run sheet) and the app on a phone (When and where, both hall names, nothing typed runs)', args: ['browser-conference.cjs'], harness: 'conference-harness.mjs', port: 8857, portEnv: true },
  // Programme coverage (8 Dec 2026): every business function, industry and ministry, and the sessions that fill the gaps.
  { name: 'unit: programme coverage, each rule alone (the lists hold together and the ready-made sessions cover all of them; words, a speaker, a draft and a team note each counted as they should; schemes and courts named as topics count no ministry; the false friends from Mumbai kept out; no ministry in a ready-made title; escaped; the download)', args: ['unit-coverage.mjs'] },
  { name: 'browser: programme coverage on a laptop and a phone (the tab and its count, the three groups, a missing ministry opened, Add as a draft filled in, saved and turned amber, a green chip opening its session, the download, the phone fit)', args: ['browser-coverage.cjs'], harness: 'conference-harness.mjs', port: 8895, portEnv: true },
  // Segments of Delhi 2027 (8 Dec 2026): sectors and pavilions, each sector's chair, co-chair, roundtables and panels; /exhibition follows.
  { name: 'unit: segments, each rule alone (the ready-made 17 sectors and 4 pavilions cover every industry and every major ministry and department; no public line names a ministry; what is typed is cleaned; nothing private in the public list; the website block escaped and between its markers; the static copy; the invitation)', args: ['unit-segments.mjs'] },
  { name: 'integration: Delhi booth prices in phases through the built worker, clock pinned to each phase (every price page, the form, Admin approval keeps the application day\'s price, booths left below 60)', args: ['smoke-booth-phases.mjs'] },
  { name: 'integration: segments on real SQLite (the public list without email, mobile, notes or anyone unconfirmed; Admin reads, saves, an older copy refused, adds, removes, reorders; the invitation; the audit; /exhibition drawn at once, escaped, as built when off)', args: ['smoke-segments.mjs'] },
  { name: 'browser: Admin Segments on a laptop and a phone (the screen after Conference, the ready-made list and its coverage, a chair confirmed and shown, a co-chair invited, a campus roundtable, saved; the invitation copied; an older copy refused; filters; removed and added back; a new segment; the phone fit)', args: ['browser-segments.cjs'], harness: 'conference-harness.mjs', port: 8897, portEnv: true },
  // Speaker briefs (12 Nov 2026): one email per speaker with their sessions, panel and pass, at four levels.
  { name: 'unit: speaker briefs, each rule alone (ministers, both hall names, the people on a panel without the speaker or any email, the fingerprint that notices a change, statuses, IST to UTC, the email, the WhatsApp text with no link)', args: ['unit-speaker-brief.mjs'] },
  { name: 'integration: speaker briefs on real SQLite (who may call it, the list statuses, a preview that sends and mints nothing, the saved note, a send that makes or raises the pass and is logged, an update after the slot moves, ministers, drafts, the calendar file)', args: ['smoke-speaker-brief.mjs'] },
  { name: 'system: one speaker from Send brief to signed in with her Speaker pass (the email link, twice, a changed token refused, the calendar link, the update with a fresh link)', args: ['system-speaker-brief.mjs'] },
  { name: 'browser: speaker briefs on a laptop and a phone (the list, the saved note, a preview with the panel, a note for one email, Copy for WhatsApp, tick and send, Changed then Send update, Brief from a speaker card, Escape)', args: ['browser-speaker-brief.cjs'], harness: 'conference-harness.mjs', port: 8877, portEnv: true },
  // A speaker fills in their own Innovation Talk details from the email's link (12 Nov 2026), at four levels.
  { name: 'unit: a speaker\'s own talk page, each rule alone (the signed link, altered and expired, what may be saved and what never, refusals in plain words, what the page never shows)', args: ['unit-talk-self.mjs'] },
  { name: 'integration: a speaker\'s own talk page on real SQLite (the page, the link opening its talk and no other, a save and what it never touches, refusals, the audit log, a photo, the email with the button for a speaker and a booth contact, the automatic email previewed, before 0052)', args: ['smoke-talk-self.mjs'] },
  { name: 'system: one speaker from "please add your details" to a complete talk (the email that went, its link, everything filled in, the tab, the automatic email no longer counting her, the public list, the audit trail)', args: ['system-talk-self.mjs'] },
  { name: 'browser: a speaker\'s own talk page on a phone and a laptop (the link from the email, Needed and In, a short mobile named, a photo, saved and back again, expired and altered links) and Admin\'s "Preview the email" for the automatic email', args: ['browser-talk-self.cjs'], harness: 'talk-self-harness.mjs', port: 8881, portEnv: true, env: { TEST_NOW: '2026-11-12T06:00:00Z' } },
  // Who an admin email is sent from (13 Nov 2026): the event's address or one of the organising team on our domain.
  { name: 'unit: who an admin email is sent from, each rule alone (our domain only, the team listed once, a typed or forged address refused, the old From unchanged, a blind copy to the event address, a name that cannot break the header)', args: ['unit-senders.mjs'] },
  { name: 'integration: who an admin email may be sent from, on real SQLite (admins only, the event address first, Organiser pass holders on our domain, outside addresses apart with the reason, not another event\'s team, the Settings sender)', args: ['smoke-senders.mjs'] },
  // Announcing a whole panel (13 Nov 2026): one post with the time, hall and everyone on it.
  { name: 'integration: announcing a whole panel on real SQLite (admins only, one post with line breaks kept, every shown speaker recorded as announced and not a hidden one, a draft refused, the audit log, before 0054, the app keeps line breaks)', args: ['smoke-panel-announce.mjs'] },
  { name: 'browser: announcing a whole panel on a laptop and a phone (a panellist\'s Announce names the rest of the panel and the moderator, the whole panel instead, both cards Announced, Announce from the session editor, the app keeps the line breaks)', args: ['browser-panel-announce.cjs'], harness: 'conference-harness.mjs', port: 8887, portEnv: true },
];

const run = (args, opts = {}) => new Promise((resolve) => {
  const p = spawn(process.execPath, args, { cwd: here, stdio: opts.quiet ? 'ignore' : ['ignore', 'pipe', 'pipe'], env: { ...process.env, ...(opts.env || {}) } });
  let out = '';
  if (!opts.quiet) {
    p.stdout.on('data', d => { out += d; });
    p.stderr.on('data', d => { out += d; });
  }
  if (opts.background) return resolve(p);
  p.on('close', code => resolve({ code, out }));
});

const portAnswers = async (port) => {
  try { const r = await fetch(`http://localhost:${port}/app`); return r.ok; } catch (e) { return false; }
};
const waitForPort = async (port, ms = 30000) => {
  const until = Date.now() + ms;
  while (Date.now() < until) {
    if (await portAnswers(port)) return true;
    await new Promise(r => setTimeout(r, 400));
  }
  return false;
};

const onlyArg = process.argv.indexOf('--only');
const only = onlyArg > 0 ? String(process.argv[onlyArg + 1] || '').toLowerCase() : '';
const suites = only ? SUITES.filter(s => s.name.toLowerCase().includes(only)) : SUITES;
if (!suites.length) { console.error(`no suite name contains "${only}"`); process.exit(2); }

let failed = 0;
const summary = [];
for (const s of suites) {
  // A harness that reads HARNESS_PORT is always told its port: two suites share
  // phone-harness.mjs on different ports, and its own default is the phone suite's.
  // s.env (9 Dec 2026) goes to the harness and the suite alike, e.g. TEST_NOW for a
  // harness that moves its clock with clock.mjs only when told to.
  let harness = null, port = s.port, env = { ...(s.env || {}), ...(s.portEnv ? { HARNESS_PORT: String(s.port) } : {}) };
  if (s.harness) {
    if (await portAnswers(port)) {
      if (!s.portEnv || await portAnswers(port + 1000)) {
        summary.push(`FAIL  ${s.name}: something is already listening on :${port} (a stale ${s.harness}, or another session's run? stop it, then run again)`);
        failed++; continue;
      }
      port = port + 1000; env = { ...(s.env || {}), HARNESS_PORT: String(port) };
      console.log(`:${s.port} is busy, running ${s.harness} on :${port}`);
    }
    harness = await run([s.harness], { background: true, quiet: true, env });
    if (!(await waitForPort(port))) {
      summary.push(`FAIL  ${s.name}: harness ${s.harness} did not start on :${port}`);
      failed++; harness.kill(); continue;
    }
  }
  const { code, out } = await run(s.args, { env });
  if (harness) harness.kill();
  const passes = (out.match(/^PASS /gm) || []).length;
  const fails = out.split('\n').filter(l => /^FAIL |crashed/.test(l));
  if (code === 0) summary.push(`ok    ${s.name} (${passes} checks)`);
  else { failed++; summary.push(`FAIL  ${s.name} (${passes} passed)\n        ` + fails.slice(0, 6).join('\n        ')); }
}
console.log('\n' + summary.join('\n'));
console.log(failed ? `\n${failed} suite(s) failed` : '\nall local verification suites passed');
process.exit(failed ? 1 : 0);
