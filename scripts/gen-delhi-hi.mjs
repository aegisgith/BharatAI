// public/delhi-hi.html, the Delhi 2027 page in Hindi (13 Nov 2026), made from public/index.html
// (the Delhi page, which became the home page on 24 Nov 2026; it was public/delhi.html)
// so the design, the effects, the forms and the prices stay the English page's own.
// Every sentence is swapped by an exact [English, Hindi] pair that must be found the number
// of times given: when the English page changes, this stops and names the sentence, and
// the pair is updated. Links still go to the English pages and forms.
//   node scripts/gen-delhi-hi.mjs           write public/delhi-hi.html
//   node scripts/gen-delhi-hi.mjs --check   fail if public/delhi-hi.html is not up to date
import { readFileSync, writeFileSync } from 'node:fs';
import { siteMenuHindiPairs } from './lib/site-menu.mjs';

const ROOT = new URL('../', import.meta.url);
const SRC = new URL('public/index.html', ROOT);
const OUT = new URL('public/delhi-hi.html', ROOT);
const en = readFileSync(SRC, 'utf8');
const crlf = en.includes('\r\n');
let s = en.replace(/\r\n/g, '\n');
const problems = [];
// [english, hindi, times]: times is how often the English must appear (default 1).
function swap(a, b, times = 1) {
  const n = s.split(a).length - 1;
  if (n !== times) { problems.push(`found ${n} times, expected ${times}: ${a.slice(0, 90)}`); return; }
  s = s.split(a).join(b);
}

// ---- the head: Hindi title, description, link previews; no structured data (the English
// page carries the event's), and the two pages point at each other ----
const head = s.match(/<title>[\s\S]*?<\/script>/);
if (!head) problems.push('head: <title> ... first </script> not found');
else s = s.replace(head[0], `<title>भारत एआई इनोवेशन दिल्ली 2027 · 28–29 जुलाई, भारत मंडपम, नई दिल्ली</title>
    <meta name="description" content="भारत एआई इनोवेशन 28–29 जुलाई 2027 को भारत मंडपम, नई दिल्ली में: मुख्य वक्तव्य, पैनल चर्चाएँ, इनोवेशन टॉक्स और शोकेस, एआई वर्कशॉप, हैकथॉन, प्रदर्शनी और B2B नेटवर्किंग। पास, बूथ और पार्टनरशिप अभी उपलब्ध हैं।">
    <link rel="canonical" href="https://bharataiinnovation.com/delhi-hi">
    <link rel="alternate" hreflang="en" href="https://bharataiinnovation.com/">
    <link rel="alternate" hreflang="hi" href="https://bharataiinnovation.com/delhi-hi">
    <link rel="alternate" hreflang="x-default" href="https://bharataiinnovation.com/">
    <meta property="og:type" content="website">
    <meta property="og:site_name" content="Bharat AI Innovation">
    <meta property="og:locale" content="hi_IN">
    <meta property="og:locale:alternate" content="en_IN">
    <meta property="og:url" content="https://bharataiinnovation.com/delhi-hi">
    <meta property="og:title" content="भारत एआई इनोवेशन दिल्ली 2027 · 28–29 जुलाई, भारत मंडपम">
    <meta property="og:description" content="भारत का B2B एआई सम्मेलन और प्रदर्शनी 28–29 जुलाई 2027 को भारत मंडपम, नई दिल्ली में। पास, बूथ और पार्टनरशिप अभी उपलब्ध हैं।">
    <meta property="og:image" content="https://bharataiinnovation.com/images/og/delhi.jpg">
    <meta property="og:image:secure_url" content="https://bharataiinnovation.com/images/og/delhi.jpg">
    <meta property="og:image:type" content="image/jpeg">
    <meta property="og:image:width" content="1200">
    <meta property="og:image:height" content="630">
    <meta property="og:image:alt" content="भारत एआई इनोवेशन दिल्ली 2027, 28–29 जुलाई 2027, भारत मंडपम, नई दिल्ली">
    <meta name="twitter:card" content="summary_large_image">
    <meta name="twitter:title" content="भारत एआई इनोवेशन दिल्ली 2027">
    <meta name="twitter:description" content="भारत का B2B एआई सम्मेलन और प्रदर्शनी 28–29 जुलाई 2027 को भारत मंडपम, नई दिल्ली में।">
    <meta name="twitter:image" content="https://bharataiinnovation.com/images/og/delhi.jpg">
    <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1">
    <!-- Made by scripts/gen-delhi-hi.mjs from public/index.html. Do not edit by hand. -->`);
swap('<html lang="en">', '<html lang="hi">');
swap('    <style>\n', "    <style>\n    /* Hindi: Devanagari letters come from Mukta (fonts.css), the rest stays the site's own. */\n    :root { --font-body: 'Manrope', 'Mukta', sans-serif; --font-display: 'Bricolage Grotesque', 'Mukta', sans-serif; }\n    body { font-family: var(--font-body); }\n");
swap('<a href="#main-content" class="skip-link">Skip to main content</a>', '<a href="#main-content" class="skip-link">मुख्य सामग्री पर जाएँ</a>');

// ---- the menu (its links stay the English pages): the grouped menu of 16 Dec 2026, its Hindi words
// kept beside the English in scripts/lib/site-menu.mjs ----
for (const [a, b] of siteMenuHindiPairs()) swap(a, b);
swap('Get your pass', 'अपना पास लें', 4);

// ---- the hero ----
swap('<span>28–29 July 2027</span>', '<span>28–29 जुलाई 2027</span>');
swap('<span>Bharat Mandapam<span class="dl-wide">, New Delhi</span></span>', '<span>भारत मंडपम<span class="dl-wide">, नई दिल्ली</span></span>');
swap('<p class="dl-kicker">International AI Conference &amp; Exhibition</p>', '<p class="dl-kicker">अंतरराष्ट्रीय एआई कॉन्फ्रेंस और प्रदर्शनी</p>');
swap('India’s B2B platform for AI. The government ministries and departments, enterprises and startups already running AI in production, the AI companies providing it, and the policymakers shaping it for empowering Bharat.',
  'भारत का B2B एआई प्लेटफ़ॉर्म। सरकार के मंत्रालय और विभाग, वे उद्यम और स्टार्टअप जो एआई को असल काम में चला रहे हैं, उसे उपलब्ध कराने वाली एआई कंपनियाँ, और भारत को सशक्त बनाने के लिए उसे दिशा देने वाले नीति-निर्माता।');
// Who it is for, above the button (8 Dec 2026); the same words as the Take part cards
swap('<ul class="dl-aud" aria-label="Who it is for"><li>Government</li><li>Embassies</li><li>Corporates</li><li>Startups</li><li>MSMEs</li><li>Academia</li><li>Media</li></ul>',
  '<ul class="dl-aud" aria-label="यह किनके लिए है"><li>सरकार</li><li>दूतावास</li><li>कॉर्पोरेट</li><li>स्टार्टअप्स</li><li>एमएसएमई</li><li>शिक्षा जगत</li><li>मीडिया</li></ul>');
swap('</i> Save the date</a>', '</i> कैलेंडर में जोड़ें</a>', 2);
swap('<a href="#how-to-participate">How to participate</a>', '<a href="#how-to-participate">कैसे भाग लें</a>');

// ---- How to participate (16 Dec 2026), right under the hero ----
swap('How to <span class="accent">participate</span>', 'कैसे <span class="accent">भाग लें</span>');
for (const [a, b, n = 1] of [
  ['Pick the way that fits you. Each one starts online and takes a few minutes.', 'अपने लिए सही तरीका चुनें। हर तरीका ऑनलाइन शुरू होता है और कुछ ही मिनट लेता है।'],
  ['<b>Choose how you take part</b>', '<b>चुनें कि आप कैसे भाग लेंगे</b>'],
  ['Visit, attend, speak, exhibit, sponsor or show your government’s AI work.', 'प्रदर्शनी देखें, कॉन्फ़्रेंस में शामिल हों, मंच पर बोलें, बूथ लगाएँ, प्रायोजक बनें या अपनी सरकार का एआई काम दिखाएँ।'],
  ['<b>Book or apply online</b>', '<b>ऑनलाइन बुक करें या आवेदन करें</b>'],
  ['Passes are booked and paid on the pass page. Booths, talks and partnerships start with a short form.', 'पास, पास वाले पेज पर बुक और भुगतान होते हैं। बूथ, टॉक और पार्टनरशिप एक छोटे फ़ॉर्म से शुरू होते हैं।'],
  ['<b>Hear back from us</b>', '<b>हम आपको जवाब देंगे</b>'],
  ['Your pass receipt comes by email straight away. For a booth, we reply within 2 working days.', 'पास की रसीद तुरंत ईमेल पर आती है। बूथ के लिए हम 2 कार्यदिवसों में जवाब देते हैं।'],
  ['<b>How:</b>', '<b>कैसे:</b>', 8],
  ['<h3>Visit the exhibition</h3>', '<h3>प्रदर्शनी देखें</h3>'],
  ['The free Visitor Pass, for the exhibition only, with entry by time slot.', 'मुफ़्त विज़िटर पास, केवल प्रदर्शनी के लिए, तय समय-स्लॉट में प्रवेश।'],
  ['join the waiting list. We email you when your free pass is confirmed.', 'प्रतीक्षा सूची में नाम जोड़ें। मुफ़्त पास पक्का होने पर हम आपको ईमेल करेंगे।'],
  ['>Join the free waiting list</a>', '>मुफ़्त प्रतीक्षा सूची में जुड़ें</a>'],
  ['<h3>Attend the conference</h3>', '<h3>कॉन्फ़्रेंस में शामिल हों</h3>'],
  ['A Delegate, Premium Delegate or VIP Pass covers the conference and the exhibition on both days.', 'डेलीगेट, प्रीमियम डेलीगेट या वीआईपी पास में दोनों दिन कॉन्फ़्रेंस और प्रदर्शनी शामिल हैं।'],
  ['choose your pass and pay online. Your receipt comes by email straight away.', 'अपना पास चुनें और ऑनलाइन भुगतान करें। रसीद तुरंत ईमेल पर आती है।'],
  ['>Choose a pass</a>', '>पास चुनें</a>'],
  ['<h3>Students and faculty</h3>', '<h3>छात्र और शिक्षक</h3>'],
  ['The Academic Pass, for students and faculty with a valid ID.', 'एकेडमिक पास, मान्य पहचान पत्र वाले छात्रों और शिक्षकों के लिए।'],
  ['book it on the pass page, the same way as any other pass.', 'इसे पास वाले पेज पर बुक करें, बाकी पास की तरह ही।'],
  ['>Book an Academic Pass</a>', '>एकेडमिक पास बुक करें</a>'],
  ['<h3>Speak on stage</h3>', '<h3>मंच पर बोलें</h3>'],
  ['Speaking is free. Speakers get a free Speaker Pass for both days.', 'बोलना मुफ़्त है। वक्ताओं को दोनों दिनों का मुफ़्त स्पीकर पास मिलता है।'],
  ['send a proposal on the conference page. It takes about five minutes.', 'कॉन्फ़्रेंस पेज पर प्रस्ताव भेजें। इसमें लगभग पाँच मिनट लगते हैं।'],
  ['>Send a talk proposal</a>', '>टॉक का प्रस्ताव भेजें</a>'],
  ['<h3>Exhibit with a booth</h3>', '<h3>बूथ के साथ प्रदर्शन करें</h3>'],
  ['Show your AI products and services to buyers on the exhibition floor.', 'प्रदर्शनी में ख़रीदारों को अपने एआई उत्पाद और सेवाएँ दिखाएँ।'],
  ['apply and tell us what you will show. We reply within 2 working days.', 'आवेदन करें और बताएँ कि आप क्या दिखाएँगे। हम 2 कार्यदिवसों में जवाब देते हैं।'],
  ['>Apply for a booth</a>', '>बूथ के लिए आवेदन करें</a>'],
  ['<h3>Startup Pod and Pitch</h3>', '<h3>स्टार्टअप पॉड और पिच</h3>'],
  ['A Startup Pod with an Innovation Talk, and the Startup Pitch on stage.', 'इनोवेशन टॉक के साथ एक स्टार्टअप पॉड, और मंच पर स्टार्टअप पिच।'],
  ['apply for a pod. We review every application and reply within 2 working days.', 'पॉड के लिए आवेदन करें। हम हर आवेदन देखते हैं और 2 कार्यदिवसों में जवाब देते हैं।'],
  ['>Apply as a startup</a>', '>स्टार्टअप के रूप में आवेदन करें</a>'],
  ['<h3>Partner or sponsor</h3>', '<h3>पार्टनर या प्रायोजक बनें</h3>'],
  ['<p class="hw-what">Put your brand in front of the people who buy AI, build it and write its rules.</p>', '<p class="hw-what">अपना ब्रांड उन लोगों के सामने रखें जो एआई ख़रीदते हैं, उसे बनाते हैं और उसके नियम लिखते हैं।</p>'],
  ['see what you can sponsor and leave your details. Our team gets in touch.', 'देखें कि आप क्या प्रायोजित कर सकते हैं और अपना विवरण दें। हमारी टीम आपसे संपर्क करेगी।'],
  ['>See what you can sponsor</a>', '>देखें कि आप क्या प्रायोजित कर सकते हैं</a>'],
  ['<h3>Government AI work</h3>', '<h3>सरकार का एआई काम</h3>'],
  ['Ministries, state governments and departments show AI that improved public services.', 'मंत्रालय, राज्य सरकारें और विभाग वह एआई दिखाएँ जिसने जन सेवाओं को बेहतर बनाया।'],
  ['nominate your initiative on the Govt page.', 'सरकार वाले पेज पर अपनी पहल नामांकित करें।'],
  ['>Nominate an initiative</a>', '>पहल नामांकित करें</a>'],
  ['Coming as a team? Each person needs their own pass, in their own name. Tell us how many are coming and which pass, and our team will help you book. <a href="/contact">Contact us</a>', 'टीम के साथ आ रहे हैं? हर व्यक्ति को अपने नाम का अलग पास चाहिए। बताएँ कि कितने लोग आ रहे हैं और कौन-सा पास, हमारी टीम बुकिंग में मदद करेगी। <a href="/contact">हमसे संपर्क करें</a>'],
]) swap(a, b, n);
swap('<a href="/delhi-hi" hreflang="hi" lang="hi">हिन्दी में पढ़ें</a>', '<a href="/" hreflang="en" lang="en">Read in English</a>');

// ---- the programme ----
swap('What is on in <span class="ev-acc">New Delhi</span>', '<span class="ev-acc">नई दिल्ली</span> में क्या होगा');
// 9 Dec 2026: the programme's opening link and the cards' round arrows (the Evevit-style cards)
swap('>See the conference <i class="fas fa-arrow-right" aria-hidden="true"></i></a>', '>सम्मेलन के बारे में जानें <i class="fas fa-arrow-right" aria-hidden="true"></i></a>');
for (const [a, b] of [
  ['Innovation Talks &amp; Showcase by startups and corporates: see the exhibition', 'इनोवेशन टॉक्स और शोकेस (स्टार्टअप्स और कॉर्पोरेट्स द्वारा): और जानें'],
  ['Innovation Talks &amp; Showcase by government departments, ministries and state governments: see the government showcase', 'इनोवेशन टॉक्स और शोकेस (सरकारी विभागों, मंत्रालयों और राज्य सरकारों द्वारा): और जानें'],
  ['Keynotes: see the conference', 'मुख्य वक्तव्य: और जानें'],
  ['Panel discussions: see the conference', 'पैनल चर्चाएँ: और जानें'],
  ['AI workshops: see the workshops', 'एआई वर्कशॉप: और जानें'],
  ['Closed-door roundtables: see the conference', 'बंद कमरे की गोलमेज़ बैठकें: और जानें'],
  ['Exhibition: see the exhibition', 'प्रदर्शनी: और जानें'],
  ['Cross-border dialogue: see India and the world', 'अंतरराष्ट्रीय संवाद: और जानें'],
  ['B2B networking: see networking', 'B2B नेटवर्किंग: और जानें'],
]) swap(`aria-label="${a}"`, `aria-label="${b}"`);
// Devanagari needs room above and below its line, and has no capitals to tighten
swap('letter-spacing: -0.035em; color: var(--charcoal); text-wrap: balance;', 'letter-spacing: 0; color: var(--charcoal); text-wrap: balance;');
swap('font-size: clamp(2.35rem, 10.5vw, 4.7rem) !important; line-height: 0.94 !important;', 'font-size: clamp(2.1rem, 9vw, 4rem) !important; line-height: 1.2 !important;');
swap('text-transform: uppercase; font-size: 1.05rem; line-height: 1.02; letter-spacing: -0.01em; }', 'text-transform: uppercase; font-size: 1.05rem; line-height: 1.3; letter-spacing: 0; }');
swap('The full Bharat AI Innovation format, for two days at Bharat Mandapam.', 'भारत मंडपम में दो दिन, भारत एआई इनोवेशन का पूरा कार्यक्रम।');
swap('<b>Innovation Talks &amp; Showcase</b><i class="by">By startups and corporates</i><span>Short talks on stage and a live look at what they have built.</span>',
  '<b>इनोवेशन टॉक्स और शोकेस</b><i class="by">स्टार्टअप्स और कॉर्पोरेट्स द्वारा</i><span>मंच पर छोटी वार्ताएँ और उनके बनाए समाधानों की लाइव झलक।</span>');
swap('<b>Innovation Talks &amp; Showcase</b><i class="by">By government departments, ministries and state governments</i><span>How government teams are using AI, shown on stage.</span>',
  '<b>इनोवेशन टॉक्स और शोकेस</b><i class="by">सरकारी विभागों, मंत्रालयों और राज्य सरकारों द्वारा</i><span>सरकारी टीमें एआई का उपयोग कैसे कर रही हैं, मंच पर।</span>');
for (const [a, b] of [
  ['<b>Keynotes</b><span>Where AI in India is going.</span>', '<b>मुख्य वक्तव्य</b><span>भारत में एआई किस दिशा में जा रहा है।</span>'],
  ['<b>Panel discussions</b><span>What worked, and what did not.</span>', '<b>पैनल चर्चाएँ</b><span>क्या काम आया, और क्या नहीं।</span>'],
  ['<b>AI workshops</b><span>Hands-on, led by practitioners.</span>', '<b>एआई वर्कशॉप</b><span>व्यावहारिक, अनुभवी विशेषज्ञों के साथ।</span>'],
  ['<b>Hackathons</b><span>Teams build working AI, fast.</span>', '<b>हैकथॉन</b><span>टीमें तेज़ी से काम करने वाला एआई बनाती हैं।</span>'],
  ['<b>Closed-door roundtables</b><span>Small rooms for senior leaders.</span>', '<b>बंद कमरे की गोलमेज़ बैठकें</b><span>वरिष्ठ नेतृत्व के लिए छोटे सत्र।</span>'],
  ['<b>Exhibition</b><span>AI products, live, for buyers.</span>', '<b>प्रदर्शनी</b><span>ख़रीदारों के लिए एआई उत्पाद, लाइव।</span>'],
  ['<b>Cross-border dialogue</b><span>India and the world on AI.</span>', '<b>अंतरराष्ट्रीय संवाद</b><span>एआई पर भारत और दुनिया।</span>'],
  ['<b>B2B networking</b><span>Book meetings before you arrive.</span>', '<b>B2B नेटवर्किंग</b><span>आने से पहले ही मीटिंग तय करें।</span>'],
  ['<li class="lead">Also:</li>', '<li class="lead">यह भी:</li>'],
  ['<li>CXO AI Leadership Panels</li>', '<li>सीएक्सओ एआई लीडरशिप पैनल</li>'],
  ['<li>Startup Pitch</li>', '<li>स्टार्टअप पिच</li>'],
  ['<li>Bharat AI Leaders’ Evening</li>', '<li>भारत एआई लीडर्स इवनिंग</li>'],
  ['<li>Private boardrooms</li>', '<li>निजी बोर्डरूम</li>'],
  ['<li>AI Marketplace</li>', '<li>एआई मार्केटप्लेस</li>'],
  ['<li>Bharat AI Connect app</li>', '<li>भारत एआई कनेक्ट ऐप</li>'],
  ['Photos from Bharat AI Innovation in Mumbai, November 2026. The workshop, hackathon and cross-border photos are from Data Science Congress, the predecessor to Bharat AI Innovation. The roundtable photo is a World Trade Center Mumbai boardroom.', 'तस्वीरें भारत एआई इनोवेशन मुंबई, नवंबर 2026 की हैं। वर्कशॉप, हैकथॉन और अंतरराष्ट्रीय संवाद की तस्वीरें डेटा साइंस कांग्रेस (भारत एआई इनोवेशन का पहले का रूप) की हैं। गोलमेज़ बैठक की तस्वीर वर्ल्ड ट्रेड सेंटर मुंबई के एक बोर्डरूम की है।'],
]) swap(a, b);

// ---- the vision and the plan (24 Nov 2026) ----
swap('Our vision: AI for a <span class="accent">Viksit Bharat</span>', 'हमारा विज़न: <span class="accent">विकसित भारत</span> के लिए एआई');
swap('India’s ministries, public sector companies and leading enterprises make their AI decisions in Delhi. Bharat AI Innovation brings together the people who buy AI, the people who build it and the people who write its rules, so that good ideas become real projects across India. Let us build AI that not only ignites but empowers the dreams of 1.4 billion Indians.',
  'भारत के मंत्रालय, सार्वजनिक क्षेत्र की कंपनियाँ और प्रमुख उद्यम अपने एआई फ़ैसले दिल्ली में लेते हैं। भारत एआई इनोवेशन एआई ख़रीदने वालों, उसे बनाने वालों और उसके नियम लिखने वालों को एक साथ लाता है, ताकि अच्छे विचार पूरे भारत में असली परियोजनाएँ बनें। आइए ऐसा एआई बनाएँ जो 1.4 अरब भारतीयों के सपनों को न केवल जगाए, बल्कि उन्हें साकार करने की शक्ति भी दे।');
// a phone's short lines (11 Dec 2026, the organiser: "on mobile this text is too much ... be taciturn"): the long
// texts above are hidden on a phone and these show instead
swap('<p class="dl-who-short">Let us build AI that not only ignites but empowers the dreams of 1.4 billion Indians.</p>',
  '<p class="dl-who-short">आइए ऐसा एआई बनाएँ जो 1.4 अरब भारतीयों के सपनों को न केवल जगाए, बल्कि उन्हें साकार करने की शक्ति भी दे।</p>');
swap('<p class="dl-photo-note m-only">Photos from our past events.</p>', '<p class="dl-photo-note m-only">तस्वीरें हमारे पिछले आयोजनों की हैं।</p>');
swap('<p class="dl-split-lead m-only">Ministries and state governments show the AI work they have already done.</p>',
  '<p class="dl-split-lead m-only">मंत्रालय और राज्य सरकारें वह एआई काम दिखाती हैं जो वे कर चुकी हैं।</p>');
swap('<p class="dl-split-lead m-only">Embassies and delegations: meet India’s AI buyers, builders and government.</p>',
  '<p class="dl-split-lead m-only">दूतावास और प्रतिनिधिमंडल: भारत के एआई ख़रीदारों, निर्माताओं और सरकार से मिलें।</p>');
swap('<p class="dl-plan-head">Our plan for the two days</p>', '<p class="dl-plan-head">दो दिनों की हमारी योजना</p>');
for (const [a, b] of [
  ['<b>Show what works</b><span>Startups, companies and government teams show AI already in use, on stage and on the exhibition floor.</span>', '<b>जो काम करता है, वह दिखाएँ</b><span>स्टार्टअप्स, कंपनियाँ और सरकारी टीमें मंच पर और प्रदर्शनी में वह एआई दिखाती हैं जो पहले से उपयोग में है।</span>'],
  ['<b>Decide together</b><span>Leaders from government and industry meet in panels and closed-door roundtables to agree on what comes next.</span>', '<b>मिलकर तय करें</b><span>सरकार और उद्योग के लीडर पैनल और बंद कमरे की गोलमेज़ बैठकों में आगे की दिशा तय करते हैं।</span>'],
  ['<b>Do business</b><span>Buyers meet the companies building AI, in meetings booked before the event and on the floor.</span>', '<b>व्यापार करें</b><span>ख़रीदार एआई बनाने वाली कंपनियों से मिलते हैं, पहले से तय मीटिंग में और प्रदर्शनी में।</span>'],
  ['<b>Build skills</b><span>Hands-on workshops and hackathons for working teams, faculty and students.</span>', '<b>कौशल बढ़ाएँ</b><span>कामकाजी टीमों, शिक्षकों और छात्रों के लिए व्यावहारिक वर्कशॉप और हैकथॉन।</span>'],
]) swap(a, b);

// ---- the Government AI Showcase ----
swap('Government <span class="accent">AI Showcase</span>', 'सरकारी <span class="accent">एआई शोकेस</span>');
swap('Central ministries, state governments and their departments show the AI work they have already done: to improve governance, to make citizens’ lives better and to deliver public services faster and more simply.',
  'केंद्रीय मंत्रालय, राज्य सरकारें और उनके विभाग वह एआई काम दिखाते हैं जो वे कर चुके हैं: शासन बेहतर बनाने, नागरिकों का जीवन आसान बनाने और सार्वजनिक सेवाएँ तेज़ और सरल बनाने के लिए।');
for (const [a, b] of [
  ['<li><b>On stage.</b> Innovation Talks &amp; Showcase by ministries, departments and state governments.</li>', '<li><b>मंच पर।</b> मंत्रालयों, विभागों और राज्य सरकारों के इनोवेशन टॉक्स और शोकेस।</li>'],
  ['<li><b>On the floor.</b> Pavilions for central and state governments, with live demonstrations.</li>', '<li><b>प्रदर्शनी में।</b> केंद्र और राज्य सरकारों के पवेलियन, लाइव प्रदर्शन के साथ।</li>'],
  ['<li><b>Behind closed doors.</b> Roundtables where officials and industry plan what to build next.</li>', '<li><b>बैठकों में।</b> बंद कमरे की गोलमेज़ बैठकें, जहाँ अधिकारी और उद्योग तय करते हैं कि आगे क्या बनाना है।</li>'],
  ['<li><b>Across states.</b> See what has worked in one state, and take it to another.</li>', '<li><b>राज्यों के बीच।</b> देखें कि एक राज्य में क्या सफल रहा, और उसे दूसरे राज्य तक ले जाएँ।</li>'],
  ['Showcase your initiative <i', 'अपनी पहल दिखाएँ <i'],
]) swap(a, b);

// ---- India and the world ----
swap('India and <span class="accent">the world</span>', 'भारत और <span class="accent">दुनिया</span>');
swap('Embassies, high commissions, trade offices and delegations from other countries are invited to take part: to meet India’s AI buyers and builders, and to talk to government.',
  'दूतावासों, उच्चायोगों, व्यापार कार्यालयों और दूसरे देशों के प्रतिनिधिमंडलों को भाग लेने का निमंत्रण है: भारत के एआई ख़रीदारों और निर्माताओं से मिलने, और सरकार से बात करने के लिए।');
for (const [a, b] of [
  ['<li><b>Country pavilions.</b> Show your country’s AI companies on the exhibition floor.</li>', '<li><b>देश के पवेलियन।</b> प्रदर्शनी में अपने देश की एआई कंपनियाँ दिखाएँ।</li>'],
  ['<li><b>Delegations.</b> Bring a business or government delegation, with meetings booked before you arrive.</li>', '<li><b>प्रतिनिधिमंडल।</b> व्यापार या सरकारी प्रतिनिधिमंडल लाएँ, आने से पहले तय मीटिंग के साथ।</li>'],
  ['<li><b>Cross-border dialogue.</b> Speak on stage about AI cooperation with India.</li>', '<li><b>अंतरराष्ट्रीय संवाद।</b> भारत के साथ एआई सहयोग पर मंच से बोलें।</li>'],
  ['<li><b>Roundtables.</b> Closed-door, between two countries or several, on a theme you set.</li>', '<li><b>गोलमेज़ बैठकें।</b> बंद कमरे में, दो या कई देशों के बीच, आपके तय किए विषय पर।</li>'],
  ['Bring a delegation <i', 'प्रतिनिधिमंडल लाएँ <i'],
  ['<p class="dl-photo-credit">Photo: Mike Fleming,', '<p class="dl-photo-credit">फ़ोटो: Mike Fleming,'],
  [', cropped</p>', ', क्रॉप की गई</p>'],
  ['>Visa letter</a>', '>वीज़ा पत्र</a>'],
]) swap(a, b);

// ---- take part ----
swap('Take part in <span class="accent">New Delhi</span>', '<span class="accent">नई दिल्ली</span> में भाग लें');
swap('For government, companies, startups, small businesses, campuses, the media and embassies.', 'सरकार, कंपनियों, स्टार्टअप्स, छोटे व्यवसायों, शिक्षण संस्थानों, मीडिया और दूतावासों के लिए।');
for (const [a, b] of [
  ['<h3>Corporates</h3>', '<h3>कॉर्पोरेट</h3>'],
  ['Enterprises, and the companies that bring them AI.', 'उद्यम, और वे कंपनियाँ जो उन तक एआई पहुँचाती हैं।'],
  ['<li>Speak on a CXO panel or host a roundtable</li>', '<li>सीएक्सओ पैनल में बोलें या गोलमेज़ बैठक की मेज़बानी करें</li>'],
  ['<li>Show your AI products to buyers</li>', '<li>ख़रीदारों को अपने एआई उत्पाद दिखाएँ</li>'],
  ['<li>Partner with the event</li>', '<li>आयोजन के पार्टनर बनें</li>'],
  ['>Partner with us</a>', '>हमारे पार्टनर बनें</a>'],
  ['<h3>Government</h3>', '<h3>सरकार</h3>'],
  ['Central ministries, state governments and their departments, and public sector companies.', 'केंद्रीय मंत्रालय, राज्य सरकारें और उनके विभाग, और सार्वजनिक क्षेत्र की कंपनियाँ।'],
  ['<li>Show your AI work on stage</li>', '<li>मंच पर अपना एआई काम दिखाएँ</li>'],
  ['<li>A pavilion with live demonstrations</li>', '<li>लाइव प्रदर्शन के साथ एक पवेलियन</li>'],
  ['<li>Closed-door roundtables with industry</li>', '<li>उद्योग के साथ बंद कमरे में गोलमेज़ बैठकें</li>'],
  ['>Nominate your initiative</a>', '>अपनी पहल नामांकित करें</a>'],
  ['<h3>Startups</h3>', '<h3>स्टार्टअप्स</h3>'],
  ['Startups building AI products.', 'एआई उत्पाद बनाने वाले स्टार्टअप्स।'],
  ['<li>A Startup Pod with an Innovation Talk</li>', '<li>इनोवेशन टॉक के साथ एक स्टार्टअप पॉड</li>'],
  ['<li>Startup Pitch on stage</li>', '<li>मंच पर स्टार्टअप पिच</li>'],
  ['<li>Meet enterprise and government buyers</li>', '<li>उद्यमों और सरकार के ख़रीदारों से मिलें</li>'],
  ['>Apply for a Startup Pod</a>', '>स्टार्टअप पॉड के लिए आवेदन करें</a>'],
  ['<h3>MSMEs</h3>', '<h3>एमएसएमई</h3>'],
  ['Small and medium businesses ready to use AI.', 'एआई अपनाने को तैयार छोटे और मध्यम व्यवसाय।'],
  ['<li>See AI tools you can use now</li>', '<li>ऐसे एआई टूल देखें जिन्हें आप अभी उपयोग कर सकते हैं</li>'],
  ['<li>Hands-on workshops for your team</li>', '<li>आपकी टीम के लिए व्यावहारिक वर्कशॉप</li>'],
  ['<li>Meet vendors in booked meetings</li>', '<li>तय मीटिंग में वेंडरों से मिलें</li>'],
  ['<h3>Academia</h3>', '<h3>शिक्षा जगत</h3>'],
  ['Universities, colleges, faculty and students.', 'विश्वविद्यालय, कॉलेज, शिक्षक और छात्र।'],
  ['<li>An Academic Pass for students and faculty</li>', '<li>छात्रों और शिक्षकों के लिए एकेडमिक पास</li>'],
  ['<li>Hackathons and workshops</li>', '<li>हैकथॉन और वर्कशॉप</li>'],
  ['<li>Meet the companies that use and build AI</li>', '<li>एआई का उपयोग करने और उसे बनाने वाली कंपनियों से मिलें</li>'],
  ['>Get an Academic Pass</a>', '>एकेडमिक पास लें</a>'],
  ['<h3>Media</h3>', '<h3>मीडिया</h3>'],
  ['Newspapers, TV channels, online media and journalists.', 'अख़बार, टीवी चैनल, ऑनलाइन मीडिया और पत्रकार।'],
  ['<li>Become a Media Partner of the event</li>', '<li>आयोजन के मीडिया पार्टनर बनें</li>'],
  ['<li>Cover the conference and the exhibition</li>', '<li>कॉन्फ़्रेंस और प्रदर्शनी की कवरेज करें</li>'],
  ['<li>Meet speakers, founders and buyers</li>', '<li>वक्ताओं, संस्थापकों और ख़रीदारों से मिलें</li>'],
  ['>Become a media partner</a>', '>मीडिया पार्टनर बनें</a>'],
  ['<h3>Embassies</h3>', '<h3>दूतावास</h3>'],
  ['Embassies, high commissions, trade offices and country delegations.', 'दूतावास, उच्चायोग, व्यापार कार्यालय और देशों के प्रतिनिधिमंडल।'],
  ['<li>A country pavilion on the exhibition floor</li>', '<li>प्रदर्शनी में अपने देश का पवेलियन</li>'],
  ['<li>Bring a business or government delegation</li>', '<li>व्यापार या सरकारी प्रतिनिधिमंडल लेकर आएँ</li>'],
  ['<li>Roundtables between countries</li>', '<li>देशों के बीच गोलमेज़ बैठकें</li>'],
  ['>Bring a delegation</a>', '>प्रतिनिधिमंडल लाएँ</a>'],
]) swap(a, b);

// ---- partners: what can be sponsored (the prices are on /partner#delhi) ----
swap('Partner with us in <span class="accent">New Delhi</span>', '<span class="accent">नई दिल्ली</span> में हमारे पार्टनर बनें');
swap('Put your brand in front of the people who buy AI, build it and write its rules, in the capital.', 'अपने ब्रांड को राजधानी में उन लोगों के सामने रखें जो एआई ख़रीदते हैं, बनाते हैं और उसके नियम लिखते हैं।');
for (const [a, b] of [
  ['<li>Title Partner</li>', '<li>टाइटल पार्टनर</li>'],
  ['<li>Powered Partner</li>', '<li>पावर्ड पार्टनर</li>'],
  ['<li>Knowledge Partner</li>', '<li>नॉलेज पार्टनर</li>'],
  ['<li>Associate Partner</li>', '<li>एसोसिएट पार्टनर</li>'],
  ['<li>Innovation Partner</li>', '<li>इनोवेशन पार्टनर</li>'],
  ['<li>AI Partner</li>', '<li>एआई पार्टनर</li>'],
  ['<li>Banking Partner</li>', '<li>बैंकिंग पार्टनर</li>'],
  ['<li>University Partner</li>', '<li>यूनिवर्सिटी पार्टनर</li>'],
  ['<li>AI Leadership Panel</li>', '<li>एआई लीडरशिप पैनल</li>'],
  ['<li>Leaders Round Table</li>', '<li>लीडर्स राउंड टेबल</li>'],
  ['<li>Bharat AI Leaders’ Evening Partner</li>', '<li>भारत एआई लीडर्स इवनिंग पार्टनर</li>'],
  ['<li>Networking Lunch</li>', '<li>नेटवर्किंग लंच</li>'],
  ['<li>Lanyard and bag</li>', '<li>लैन्यार्ड और बैग</li>'],
  ['<li>Custom activation</li>', '<li>कस्टम एक्टिवेशन</li>'],
  ['See all partnerships <i', 'सभी पार्टनरशिप देखें <i'],
  ['>Talk to our team</a>', '>हमारी टीम से बात करें</a>'],
]) swap(a, b);

// ---- booths: the kinds of booth (the sizes and prices are on /exhibition#delhi) ----
swap('Exhibit in <span class="accent">New Delhi</span>', '<span class="accent">नई दिल्ली</span> में प्रदर्शन करें');
swap('Show your AI to the people who come to buy it. We will publish the floor plan later.', 'अपना एआई उन लोगों को दिखाएँ जो उसे ख़रीदने आते हैं। फ़्लोर प्लान बाद में प्रकाशित होगा।');
swap('Tell us what you will show. We review every application so the floor stays relevant for the people who come to buy. We reply within 2 working days. If approved, our team confirms your place and the next step for booking your booth.',
  'बताइए आप क्या दिखाएँगे। हम हर आवेदन की समीक्षा करते हैं, ताकि प्रदर्शनी उन लोगों के काम की रहे जो ख़रीदने आते हैं। हम 2 कार्यदिवसों में जवाब देते हैं। स्वीकृति मिलने पर हमारी टीम आपकी जगह और बूथ बुकिंग का अगला कदम बताएगी।');
swap('A full hall at Bharat AI Innovation in Mumbai, November 2026.', 'भारत एआई इनोवेशन मुंबई (नवंबर 2026) का खचाखच भरा हॉल।');
for (const [a, b] of [
  ['<li>Startup Pod</li>', '<li>स्टार्टअप पॉड</li>'],
  ['<li>Explorer Booth</li>', '<li>एक्सप्लोरर बूथ</li>'],
  ['<li>Innovator Booth</li>', '<li>इनोवेटर बूथ</li>'],
  ['<li>Enterprise Booth</li>', '<li>एंटरप्राइज़ बूथ</li>'],
  ['<li>Accelerator Booth</li>', '<li>एक्सेलरेटर बूथ</li>'],
  ['<li>Flagship Pavilion</li>', '<li>फ़्लैगशिप पवेलियन</li>'],
  ['<li>Mega Pavilion</li>', '<li>मेगा पवेलियन</li>'],
  ['Apply for a booth <i', 'बूथ के लिए आवेदन करें <i'],
  ['>See all booths</a>', '>सभी बूथ देखें</a>'],
]) swap(a, b);

// ---- passes: on /delhi-register only (24 Nov 2026) ----

// ---- the venue ----
swap('Bharat Mandapam, <span class="accent">New Delhi</span>', 'भारत मंडपम, <span class="accent">नई दिल्ली</span>');
swap('The international convention and exhibition centre at Pragati Maidan, in the heart of the capital.', 'प्रगति मैदान स्थित अंतरराष्ट्रीय सम्मेलन और प्रदर्शनी केंद्र, राजधानी के बीचोंबीच।');
swap('<li>Hosted the G20 Leaders’ Summit in September 2023</li>', '<li>सितंबर 2023 में G20 लीडर्स समिट की मेज़बानी की</li>');
swap('<li>Conference halls and exhibition space in one complex</li>', '<li>एक ही परिसर में सम्मेलन हॉल और प्रदर्शनी स्थल</li>');
swap('<li>A bronze Nataraja stands at its entrance</li>', '<li>प्रवेश द्वार पर कांस्य की नटराज प्रतिमा</li>');
swap('Get directions <i', 'रास्ता देखें <i');

// ---- the free pass and enquiry form ----
swap('<h2 id="dl-form-title">Join the <span class="accent">free-pass waiting list</span></h2>', '<h2 id="dl-form-title">मुफ़्त पास की <span class="accent">प्रतीक्षा सूची</span> से जुड़ें</h2>');
swap('<p id="dl-form-text">Exhibition only, entry by time slot. We will email you when your free pass is confirmed.</p>', '<p id="dl-form-text">केवल प्रदर्शनी, तय समय-स्लॉट में प्रवेश। आपका मुफ़्त पास पक्का होने पर हम आपको ईमेल करेंगे।</p>');
swap('<legend>I want to</legend>', '<legend>आप क्या करना चाहते हैं?</legend>');
swap('value="attend" checked><span>Attend</span>', 'value="attend" checked><span>भाग लेना</span>');
swap('value="exhibit"><span>Exhibit</span>', 'value="exhibit"><span>प्रदर्शन</span>');
swap('value="sponsor"><span>Sponsor</span>', 'value="sponsor"><span>स्पॉन्सर</span>');
swap('value="speak"><span>Speak</span>', 'value="speak"><span>वक्ता</span>');
swap('<label for="dl-name">Your name</label>', '<label for="dl-name">आपका नाम</label>');
swap('<label for="dl-email">Email</label>', '<label for="dl-email">ईमेल</label>');
swap('<label for="dl-phone">Mobile <span', '<label for="dl-phone">मोबाइल <span');
swap('<span>Send me updates on WhatsApp (reply STOP any time)</span>', '<span>मुझे WhatsApp पर अपडेट भेजें (कभी भी STOP लिखकर बंद करें)</span>');
swap('<label for="dl-org">Organisation <span', '<label for="dl-org">संस्था <span');
swap('<label for="dl-job">Designation</label>', '<label for="dl-job">पद</label>');
swap('<label for="dl-city">City</label>', '<label for="dl-city">शहर</label>');
swap('<label for="dl-website">Leave this empty</label>', '<label for="dl-website">इसे खाली छोड़ें</label>');
swap('Join the waiting list <i', 'प्रतीक्षा सूची से जुड़ें <i', 2);
swap('We only email you about Delhi. <a href="/privacy">Privacy policy</a>', 'हम आपको सिर्फ़ दिल्ली आयोजन के बारे में ईमेल करेंगे। <a href="/privacy">गोपनीयता नीति</a>');
swap('<h3 id="dl-done-title">You are waitlisted</h3>', '<h3 id="dl-done-title">आप प्रतीक्षा सूची में हैं</h3>');
// The form's own messages, in its script. A third item is how often the English appears (default 1).
for (const [a, b, n] of [
  ["'You chose: '", "'आपने चुना: '"],
  ["'Send <i class=\"fas fa-arrow-right\" aria-hidden=\"true\"></i>'", "'भेजें <i class=\"fas fa-arrow-right\" aria-hidden=\"true\"></i>'"],
  ["(i === 'speak' ? '(optional)' : '(we will call you)')", "(i === 'speak' ? '(वैकल्पिक)' : '(हम आपको कॉल करेंगे)')"],
  ["orgHint.textContent = pass ? '' : '(optional)';", "orgHint.textContent = pass ? '' : '(वैकल्पिक)';"],
  ["'Join the <span class=\"accent\">free-pass waiting list</span>' : 'Talk to <span class=\"accent\">our team</span>'", "'मुफ़्त पास की <span class=\"accent\">प्रतीक्षा सूची</span> से जुड़ें' : '<span class=\"accent\">हमारी टीम</span> से बात करें'"],
  ["'Questions about exhibiting? Leave your details. To book a booth, <a href=\"/delhi-exhibit\">apply here</a>.'", "'प्रदर्शनी के बारे में सवाल हैं? अपनी जानकारी दें। बूथ बुक करने के लिए <a href=\"/delhi-exhibit\">यहाँ आवेदन करें</a>।'"],
  ["'Exhibition only, entry by time slot. We will email you when your free pass is confirmed.' : 'Leave your details and our team will get in touch with you.'", "'केवल प्रदर्शनी, तय समय-स्लॉट में प्रवेश। आपका मुफ़्त पास पक्का होने पर हम आपको ईमेल करेंगे।' : 'अपनी जानकारी दें, हमारी टीम आपसे संपर्क करेगी।'"],
  ["fail('Please write your name.'", "fail('कृपया अपना नाम लिखें।'"],
  ["fail('Please check your email. It should look like name@example.com.'", "fail('कृपया अपना ईमेल जाँचें। यह name@example.com जैसा होना चाहिए।'"],
  ["fail('Please add your mobile number.'", "fail('कृपया अपना मोबाइल नंबर जोड़ें।'"],
  ["fail('Please add your mobile number so our team can call you.'", "fail('कृपया मोबाइल नंबर जोड़ें, ताकि हमारी टीम आपको कॉल कर सके।'"],
  ["fail('Please check your mobile number. It needs at least 10 digits.'", "fail('कृपया मोबाइल नंबर जाँचें। इसमें कम से कम 10 अंक होने चाहिए।'"],
  ["fail('Please add your organisation.'", "fail('कृपया अपनी संस्था का नाम जोड़ें।'"],
  ["fail('Please add your designation.'", "fail('कृपया अपना पद जोड़ें।'"],
  ["fail('Please add your city.'", "fail('कृपया अपना शहर जोड़ें।'"],
  ["(pass ? 'Registering...' : 'Sending...')", "(pass ? 'रजिस्टर हो रहा है...' : 'भेजा जा रहा है...')"],
  ["'Something went wrong. Please try again.'", "'कुछ गड़बड़ हुई। कृपया फिर कोशिश करें।'", 2], // the form and the subscribe band
  ["'Could not send. Please check your internet and try again.'", "'भेजा नहीं जा सका। कृपया इंटरनेट जाँचकर फिर कोशिश करें।'", 2],
  ["var title = 'We have your details';", "var title = 'हमें आपकी जानकारी मिल गई है';"],
  ["'Thank you, ' + first + '. ' + (chosen ? 'We have your request for: ' + chosen + '. Our team will call you to confirm it. ' : 'Our team will get in touch with you. ') + 'We will write to you at ' + email + '.'",
    "'धन्यवाद, ' + first + '। ' + (chosen ? 'आपका अनुरोध मिल गया है: ' + chosen + '। पुष्टि के लिए हमारी टीम आपको कॉल करेगी। ' : 'हमारी टीम आपसे संपर्क करेगी। ') + 'हम आपको ' + email + ' पर लिखेंगे।'"],
  ["already ? 'You are already waitlisted' : 'You are waitlisted'", "already ? 'आप पहले से प्रतीक्षा सूची में हैं' : 'आप प्रतीक्षा सूची में हैं'"],
  ["first + ', ' + email + ' is already waitlisted for a free Visitor Pass for Delhi. There is no need to register again.'",
    "first + ', ' + email + ' दिल्ली के मुफ़्त विज़िटर पास की प्रतीक्षा सूची में पहले से है। दोबारा रजिस्टर करने की ज़रूरत नहीं है।'"],
  ["'Thank you, ' + first + '. You are waitlisted for a free Visitor Pass for Delhi, and an email is on its way to ' + email + '. We will email you when your pass is confirmed.'",
    "'धन्यवाद, ' + first + '। आप दिल्ली के मुफ़्त विज़िटर पास की प्रतीक्षा सूची में हैं, और ' + email + ' पर ईमेल भेजा जा रहा है। पास की पुष्टि होने पर हम आपको ईमेल करेंगे।'"],
]) swap(a, b, n);

// ---- the subscribe band (10 Dec 2026): an email only; the script sends source 'home-hi' from this page ----
swap('<h2 id="dl-sub-title">Subscribe for the latest updates</h2>', '<h2 id="dl-sub-title">ताज़ा अपडेट के लिए सब्सक्राइब करें</h2>');
swap('<p class="dl-sub-lead">News of speakers, the programme and passes for Delhi 2027, by email.</p>', '<p class="dl-sub-lead">दिल्ली 2027 के वक्ताओं, कार्यक्रम और पास की ख़बरें, ईमेल पर।</p>');
swap('<label class="dl-sub-label" for="dl-sub-email">Your email</label>', '<label class="dl-sub-label" for="dl-sub-email">आपका ईमेल</label>');
swap('placeholder="Your email" required>', 'placeholder="आपका ईमेल" required>');
swap('<label for="dl-sub-website">Leave this empty</label>', '<label for="dl-sub-website">इसे खाली छोड़ें</label>');
swap('id="dl-sub-btn">Subscribe</button>', 'id="dl-sub-btn">सब्सक्राइब करें</button>');
swap('<p class="dl-sub-note">Unsubscribe any time. <a href="/privacy">Privacy policy</a></p>', '<p class="dl-sub-note">आप कभी भी सूची से हट सकते हैं। <a href="/privacy">गोपनीयता नीति</a></p>');
swap("say('Please check your email. It should look like name@example.com.'", "say('कृपया अपना ईमेल जाँचें। यह name@example.com जैसा होना चाहिए।'");
swap("btn.textContent = 'Subscribing...';", "btn.textContent = 'सब्सक्राइब हो रहा है...';");
swap("'You are already on the list: ' + email + '.'", "'आप पहले से सूची में हैं: ' + email + '।'");
swap("'Thank you. We will email Delhi 2027 updates to ' + email + '.'", "'धन्यवाद। हम दिल्ली 2027 के अपडेट ' + email + ' पर ईमेल करेंगे।'");

// ---- questions ----
swap('<h2 class="section-title">Questions</h2>', '<h2 class="section-title">सवाल</h2>');
for (const [a, b] of [
  ['When and where is it? <i', 'यह कब और कहाँ है? <i'],
  ['<p>On Wednesday 28 and Thursday 29 July 2027, at Bharat Mandapam, Pragati Maidan, New Delhi.</p>', '<p>बुधवार 28 और गुरुवार 29 जुलाई 2027 को, भारत मंडपम, प्रगति मैदान, नई दिल्ली में।</p>'],
  ['Can I get a pass for Delhi now? <i', 'क्या दिल्ली का पास अभी मिल सकता है? <i'],
  ['<p>Yes. Delegate, Premium Delegate, VIP and Academic passes are <a href="/delhi-register">on sale now</a>. The free Visitor Pass is exhibition only, with entry by time slot: <a href="#updates" data-interest="attend">join the waiting list here</a>.</p>',
    '<p>हाँ। डेलीगेट, प्रीमियम डेलीगेट, वीआईपी और एकेडमिक पास <a href="/delhi-register">अभी बिक्री पर हैं</a>। मुफ़्त विज़िटर पास केवल प्रदर्शनी के लिए है, तय समय-स्लॉट में प्रवेश के साथ: <a href="#updates" data-interest="attend">यहाँ प्रतीक्षा सूची से जुड़ें</a>।</p>'],
  // eight more questions (7 Dec 2026)
  ['Who is it for? <i', 'यह किनके लिए है? <i'],
  ['<p>For the people who buy AI, the people who build it and the people who write its rules: central ministries, state governments and their departments, enterprises, startups, MSMEs, universities and colleges, and delegations from other countries.</p>',
    '<p>उन लोगों के लिए जो एआई ख़रीदते हैं, जो इसे बनाते हैं और जो इसके नियम लिखते हैं: केंद्रीय मंत्रालय, राज्य सरकारें और उनके विभाग, उद्यम, स्टार्टअप्स, MSME, विश्वविद्यालय और कॉलेज, और दूसरे देशों के प्रतिनिधिमंडल।</p>'],
  ['What does each pass include? <i', 'हर पास में क्या शामिल है? <i'],
  ['<p>A Delegate Pass covers the conference and the exhibition on both days, with lunch and the delegate kit. A Premium Delegate Pass adds one hands-on workshop. A VIP Pass adds the Bharat AI Leaders’ Evening and the VIP lounge. The Academic Pass is for students and faculty with a valid ID, without lunch. The free Visitor Pass is for the exhibition only. Every pass and its price is on <a href="/delhi-register">the pass page</a>.</p>',
    '<p>डेलीगेट पास में दोनों दिन कॉन्फ्रेंस और प्रदर्शनी, दोपहर का भोजन और डेलीगेट किट शामिल हैं। प्रीमियम डेलीगेट पास में एक हैंड्स-ऑन वर्कशॉप भी जुड़ जाती है। वीआईपी पास में भारत एआई लीडर्स ईवनिंग और वीआईपी लाउंज भी शामिल हैं। एकेडमिक पास वैध पहचान पत्र वाले छात्रों और शिक्षकों के लिए है, भोजन के बिना। मुफ़्त विज़िटर पास केवल प्रदर्शनी के लिए है। हर पास और उसकी कीमत <a href="/delhi-register">पास पेज</a> पर है।</p>'],
  ['Who has spoken at your events before? <i', 'आपके आयोजनों में पहले कौन बोल चुका है? <i'],
  ['<p>At Bharat AI Innovation in Mumbai in November 2026: Dr. Ashish Tendulkar of Google, Mukesh Jain of Capgemini, Dr. Rajkumar Upadhyay of C-DOT and many more. Before that, at Data Science Congress: Vint Cerf, Juergen Schmidhuber, Usama Fayyad, Toby Walsh, and three Union Ministers of State while in office. <a href="/past-speakers">See all past speakers</a>.</p>',
    '<p>नवंबर 2026 में मुंबई के भारत एआई इनोवेशन में: Google के डॉ. आशीष तेंदुलकर, Capgemini के मुकेश जैन, C-DOT के डॉ. राजकुमार उपाध्याय और कई अन्य। उससे पहले डेटा साइंस कांग्रेस में: Vint Cerf, Juergen Schmidhuber, Usama Fayyad, Toby Walsh, और पद पर रहते हुए तीन केंद्रीय राज्य मंत्री। <a href="/past-speakers">सभी पूर्व वक्ता देखें</a>।</p>'],
  ['Can I book passes for my team? <i', 'क्या अपनी टीम के लिए पास बुक किए जा सकते हैं? <i'],
  ['<p>Yes. Each person needs their own pass, in their own name. For a group, <a href="/contact">tell us</a> how many are coming and which pass, and our team will help you book.</p>',
    '<p>हाँ। हर व्यक्ति का अपना पास होना चाहिए, उसके अपने नाम से। समूह के लिए <a href="/contact">हमें बताइए</a> कि कितने लोग आ रहे हैं और कौन-सा पास चाहिए, हमारी टीम बुकिंग में मदद करेगी।</p>'],
  ['Will there be an app to meet people? <i', 'क्या लोगों से मिलने के लिए कोई ऐप होगा? <i'],
  ['<p>Yes. Closer to the event, pass holders get the Bharat AI Connect app, with the programme, the people coming and meetings. With a paid pass you can ask anyone for a meeting; every pass can reply.</p>',
    '<p>हाँ। आयोजन के क़रीब पास धारकों को Bharat AI Connect ऐप मिलेगा, जिसमें कार्यक्रम, आने वाले लोग और मीटिंग्स होंगी। पेड पास से आप किसी से भी मीटिंग का अनुरोध कर सकते हैं; हर पास से जवाब दिया जा सकता है।</p>'],
  ['How do I get to Bharat Mandapam? <i', 'भारत मंडपम कैसे पहुँचें? <i'],
  ['<p>By metro, get off at Supreme Court station, once called Pragati Maidan, on the Blue Line. The venue is about 500 metres away. From Indira Gandhi International Airport it is about 16 km by road from Terminal 1, and about 22 km from Terminals 2 and 3. Allow an hour at busy times.</p>',
    '<p>मेट्रो से, ब्लू लाइन पर सुप्रीम कोर्ट स्टेशन पर उतरें, जिसका पुराना नाम प्रगति मैदान था। वहाँ से आयोजन स्थल लगभग 500 मीटर है। इंदिरा गांधी अंतरराष्ट्रीय हवाई अड्डे से सड़क के रास्ते टर्मिनल 1 से लगभग 16 किमी और टर्मिनल 2 और 3 से लगभग 22 किमी है। भीड़ के समय एक घंटा रखें।</p>'],
  ['Where can I stay? <i', 'कहाँ ठहरें? <i'],
  ['<p>We list hotels near Bharat Mandapam, from luxury to mid-range, on <a href="/delhi-accommodation">Hotels near Bharat Mandapam</a>.</p>',
    '<p>भारत मंडपम के पास के होटल, लग्ज़री से लेकर मिड-रेंज तक, <a href="/delhi-accommodation">भारत मंडपम के पास होटल</a> पेज पर दिए गए हैं।</p>'],
  ['I am coming from outside India. Can you help with a visa? <i', 'भारत के बाहर से आ रहे हैं? क्या वीज़ा में मदद मिल सकती है? <i'],
  ['<p>First check which visa you need on the official site, indianvisaonline.gov.in. If your application asks for a letter from the organisers, <a href="/delhi-visa">ask us for one</a> and our team will reply by email. The visa itself is the Government of India’s decision.</p>',
    '<p>पहले आधिकारिक साइट indianvisaonline.gov.in पर देखें कि आपको कौन-सा वीज़ा चाहिए। अगर आवेदन में आयोजकों का पत्र माँगा जाए, तो <a href="/delhi-visa">हमसे पत्र माँगें</a>, हमारी टीम ईमेल से जवाब देगी। वीज़ा देना भारत सरकार का निर्णय है।</p>'],
  ['How do I book a booth, sponsor or speak? <i', 'बूथ, स्पॉन्सरशिप या वक्ता बनने के लिए क्या करें? <i'],
  ['<p>For a booth, <a href="/delhi-exhibit">apply here</a> and tell us what you will show. We review every application and reply within 2 working days; if approved, our team confirms your place and the next step for booking. We will publish the floor plan later. For a partnership, <a href="/partner#delhi">see what you can sponsor</a> and leave your details. To speak, <a href="/conference#speak">send a proposal on the conference page</a>. Speaking is free.</p>',
    '<p>बूथ के लिए <a href="/delhi-exhibit">यहाँ आवेदन करें</a> और बताइए आप क्या दिखाएँगे। हम हर आवेदन की समीक्षा करते हैं और 2 कार्यदिवसों में जवाब देते हैं; स्वीकृति मिलने पर हमारी टीम आपकी जगह और बुकिंग का अगला कदम बताएगी। फ़्लोर प्लान बाद में प्रकाशित होगा। पार्टनरशिप के लिए <a href="/partner#delhi">विकल्प देखें</a> और अपनी जानकारी दें। वक्ता बनने के लिए <a href="/conference#speak">कॉन्फ़्रेंस पेज पर प्रस्ताव भेजें</a>। वक्ता बनना निःशुल्क है।</p>'],
  ['What happens after I pay for a pass? <i', 'पास का भुगतान करने के बाद क्या होगा? <i'],
  ['<p>Your receipt comes by email straight away, and your GST invoice follows from the accounts team. Closer to the event we will email you your entry pass and open the app for Delhi.</p>',
    '<p>रसीद तुरंत ईमेल पर आ जाएगी, और जीएसटी इनवॉइस अकाउंट्स टीम से बाद में आएगा। आयोजन के क़रीब हम आपको प्रवेश पास ईमेल करेंगे और दिल्ली के लिए ऐप खोलेंगे।</p>'],
  ['Is this the same as the Mumbai event? <i', 'क्या यह मुंबई वाला ही आयोजन है? <i'],
  ['<p>No, they are two separate events. Bharat AI Innovation 2026 was held on 20–21 November 2026 at World Trade Center Mumbai. The Delhi edition is on 28–29 July 2027 at Bharat Mandapam. A pass for one does not cover the other.</p>',
    '<p>नहीं, ये दो अलग आयोजन हैं। भारत एआई इनोवेशन 2026, 20–21 नवंबर 2026 को वर्ल्ड ट्रेड सेंटर मुंबई में हुआ। दिल्ली संस्करण 28–29 जुलाई 2027 को भारत मंडपम में है। एक आयोजन का पास दूसरे के लिए मान्य नहीं है।</p>'],
]) swap(a, b);

// ---- before Delhi, Mumbai ----
swap('<h2>Before Delhi, <span class="accent">Mumbai</span></h2>', '<h2>दिल्ली से पहले, <span class="accent">मुंबई</span></h2>');
swap('<p>Bharat AI Innovation 2026 took place on 20–21 November at World Trade Center Mumbai. Here are a few moments from it.</p>', '<p>भारत एआई इनोवेशन 2026, 20–21 नवंबर को वर्ल्ड ट्रेड सेंटर मुंबई में हुआ। देखिए उसकी कुछ झलकियाँ।</p>');
swap('<nav class="dl-social" aria-label="Follow Bharat AI Innovation">', '<nav class="dl-social" aria-label="भारत एआई इनोवेशन को फ़ॉलो करें">');
// The Delhi 2027 film (11 Dec 2026): its cover's label, and the player's title in the script
swap('aria-label="Play the video: Bharat AI Innovation, New Delhi 2027"', 'aria-label="वीडियो चलाएँ: भारत एआई इनोवेशन, नई दिल्ली 2027"');
swap("f.title = 'Bharat AI Innovation, New Delhi 2027';", "f.title = 'भारत एआई इनोवेशन, नई दिल्ली 2027';");
// Data Science Congress photos (8 Dec 2026)
swap('<h3>And before it, <span class="accent">Data Science Congress</span></h3>', '<h3>और उससे पहले, <span class="accent">डेटा साइंस कांग्रेस</span></h3>');
swap('<p>The predecessor to Bharat AI Innovation, which started in 2017.</p>', '<p>भारत एआई इनोवेशन से पहले का आयोजन, जो 2017 में शुरू हुआ।</p>');
// Our past speakers (7 Dec 2026): names stay as written, their roles in Hindi
swap('<h3>Our past <span class="accent">speakers</span></h3>', '<h3>हमारे पिछले <span class="accent">वक्ता</span></h3>');
swap('<p class="dl-past-lead">At Bharat AI Innovation in Mumbai, and before it at Data Science Congress, the predecessor to Bharat AI Innovation.</p>', '<p class="dl-past-lead">मुंबई में भारत एआई इनोवेशन में, और उससे पहले डेटा साइंस कांग्रेस में, जो भारत एआई इनोवेशन से पहले का आयोजन है।</p>');
swap('id="past-world">From around the world</p>', 'id="past-world">दुनिया भर से</p>');
swap('id="past-gov">From government</p>', 'id="past-gov">सरकार से</p>');
swap('id="past-industry">From industry and research</p>', 'id="past-industry">उद्योग और शोध से</p>');
swap('<small>Data Science Congress</small>', '<small>डेटा साइंस कांग्रेस</small>', 22);
swap('<small>Mumbai 2026</small>', '<small>मुंबई 2026</small>', 10);
// 10 Dec 2026: the speakers became tall photo cards; the round buttons that move a row, and room for Hindi roles
swap('aria-label="Earlier speakers"', 'aria-label="पहले के वक्ता देखें"', 3);
swap('aria-label="More speakers"', 'aria-label="और वक्ता देखें"', 3);
swap('.sp-text span { font-size: 0.8125rem; line-height: 1.35;', '.sp-text span { font-size: 0.8125rem; line-height: 1.55;');
for (const [a, b] of [
  ["<span>Father of the Internet, Google</span>", "<span>इंटरनेट के जनक, Google</span>"],
  ["<span>Director, Google Research India</span>", "<span>निदेशक, Google Research India</span>"],
  ["<span>AI pioneer, co-creator of LSTM. IDSIA and KAUST</span>", "<span>एआई के अग्रणी, LSTM के सह-निर्माता। IDSIA और KAUST</span>"],
  // 10 Dec 2026: Dr. Fayyad left Yahoo! in 2008 (organiser: "is not with yahoo"); Tareq Amin, Jürgen Hase and Nikola Sucevic join the row
  ["<span>The world’s first Chief Data Officer. Chairman, Open Insights</span>", "<span>दुनिया के पहले चीफ़ डेटा ऑफ़िसर। चेयरमैन, Open Insights</span>"],
  ["<span>CEO, HUMAIN, Saudi Arabia</span>", "<span>सीईओ, HUMAIN, सऊदी अरब</span>"],
  ["<span>CEO, Unlimit by Reliance</span>", "<span>सीईओ, Unlimit by Reliance</span>"],
  ["<span>Telecom Analytics Specialist, Smartfren and Jio</span>", "<span>टेलीकॉम एनालिटिक्स विशेषज्ञ, Smartfren और Jio</span>"],
  ["<span>AI professor, UNSW Sydney</span>", "<span>एआई प्रोफ़ेसर, UNSW सिडनी</span>"],
  ["<span>IBM Fellow</span>", "<span>IBM फ़ेलो</span>"],
  // 9 Dec 2026: five who were a line of text now have faces, and Dr. Kodliuk joins them
  ["<span>Chief Scientist, IBM Research</span>", "<span>चीफ़ साइंटिस्ट, IBM Research</span>"],
  ["<span>Co-creator of TensorFlow, Google</span>", "<span>TensorFlow के सह-निर्माता, Google</span>"],
  ["<span>Known for teaching AI to design chips</span>", "<span>एआई से चिप डिज़ाइन करवाने के काम के लिए जानी जाती हैं</span>"],
  ["<span>CTO, Hanson Robotics, makers of Sophia</span>", "<span>सीटीओ, Hanson Robotics, सोफ़िया रोबोट के निर्माता</span>"],
  ["<span>Senior Director, ML and AI, Sony PlayStation</span>", "<span>सीनियर डायरेक्टर, एमएल और एआई, Sony PlayStation</span>"],
  ["<span>Data Scientist, V.I.Tech</span>", "<span>डेटा साइंटिस्ट, V.I.Tech</span>"],
  ["<span>President, Asian Screen Institute, Singapore</span>", "<span>अध्यक्ष, एशियन स्क्रीन इंस्टिट्यूट, सिंगापुर</span>"],
  ["<span>Then Union Minister of State for Electronics and IT</span>", "<span>तत्कालीन केंद्रीय इलेक्ट्रॉनिक्स और आईटी राज्य मंत्री</span>"],
  ["<span>Then Union Minister of State for Statistics</span>", "<span>तत्कालीन केंद्रीय सांख्यिकी राज्य मंत्री</span>"],
  ["<span>Then Union Minister of State for Science and Technology</span>", "<span>तत्कालीन केंद्रीय विज्ञान और प्रौद्योगिकी राज्य मंत्री</span>"],
  ["<span>Chief architect of India’s first data protection bill</span>", "<span>भारत के पहले डेटा संरक्षण विधेयक के मुख्य शिल्पकार</span>"],
  ["<span>Director, Digital, Department of Agriculture and Farmers Welfare</span>", "<span>निदेशक (डिजिटल), कृषि एवं किसान कल्याण विभाग</span>"],
  ["<span>Director, UIDAI</span>", "<span>निदेशक, UIDAI</span>"],
  ["<span>Joint CEO, MIDC</span>", "<span>संयुक्त सीईओ, MIDC</span>"],
  ["<span>Deputy Secretary, Ministry of Tribal Affairs</span>", "<span>उप सचिव, जनजातीय कार्य मंत्रालय</span>"],
  ["<span>Lead AI, Google</span>", "<span>एआई प्रमुख, Google</span>"],
  ["<span>Managing Director, NVIDIA South Asia</span>", "<span>प्रबंध निदेशक, NVIDIA दक्षिण एशिया</span>"],
  ["<span>Global EVP and CTO, Capgemini</span>", "<span>ग्लोबल ईवीपी और सीटीओ, Capgemini</span>"],
  ["<span>CEO and Chairman, C-DOT</span>", "<span>सीईओ और अध्यक्ष, C-DOT</span>"],
  ["<span>Co-founder and CEO, Uniphore</span>", "<span>सह-संस्थापक और सीईओ, Uniphore</span>"],
  ["<span>President and COO, Comviva</span>", "<span>अध्यक्ष और सीओओ, Comviva</span>"],
  ["<span>MD and CEO, Bajaj Life Insurance</span>", "<span>एमडी और सीईओ, Bajaj Life Insurance</span>"],
  ["<span>Co-founder and CEO, NIRAMAI</span>", "<span>सह-संस्थापक और सीईओ, NIRAMAI</span>"],
]) swap(a, b);
swap('Speak in Delhi <i', 'दिल्ली में वक्ता बनें <i');
swap('>See all past speakers</a>', '>सभी पूर्व वक्ता देखें</a>');
swap('>More photos from Mumbai</a>', '>मुंबई की और तस्वीरें</a>');

// ---- AI by sector (11 Dec 2026): the strip after the programme; the links stay the English pages ----
swap('<h2 class="section-title" id="dl-sectors-h">AI in <span class="accent">your sector</span></h2>', '<h2 class="section-title" id="dl-sectors-h"><span class="accent">आपके क्षेत्र</span> में एआई</h2>');
swap('<p>Delhi 2027 is organised in 17 sector tracks. Each has its own panels, roundtables and zone on the exhibition floor.</p>', '<p>दिल्ली 2027 का आयोजन 17 सेक्टर ट्रैक में है। हर ट्रैक के अपने पैनल, राउंडटेबल और प्रदर्शनी में अपना ज़ोन है।</p>');
for (const [a, b] of [
  ['<li><a href="/ai-in-healthcare">Healthcare</a></li>', '<li><a href="/ai-in-healthcare">स्वास्थ्य सेवा</a></li>'],
  ['<li><a href="/ai-in-banking">Banking &amp; Finance</a></li>', '<li><a href="/ai-in-banking">बैंकिंग और वित्त</a></li>'],
  ['<li><a href="/ai-in-insurance">Insurance</a></li>', '<li><a href="/ai-in-insurance">बीमा</a></li>'],
  ['<li><a href="/ai-in-agriculture">Agriculture</a></li>', '<li><a href="/ai-in-agriculture">कृषि</a></li>'],
  ['<li><a href="/ai-in-manufacturing">Manufacturing</a></li>', '<li><a href="/ai-in-manufacturing">विनिर्माण</a></li>'],
  ['<li><a href="/ai-in-robotics">Robotics</a></li>', '<li><a href="/ai-in-robotics">रोबोटिक्स</a></li>'],
  ['<li><a href="/ai-in-energy">Energy &amp; Climate</a></li>', '<li><a href="/ai-in-energy">ऊर्जा और जलवायु</a></li>'],
  ['<li><a href="/ai-in-transport-and-logistics">Transport &amp; Logistics</a></li>', '<li><a href="/ai-in-transport-and-logistics">परिवहन और लॉजिस्टिक्स</a></li>'],
  ['<li><a href="/ai-in-defence">Defence &amp; Security</a></li>', '<li><a href="/ai-in-defence">रक्षा और सुरक्षा</a></li>'],
  ['<li><a href="/ai-in-education">Education</a></li>', '<li><a href="/ai-in-education">शिक्षा</a></li>'],
  ['<li><a href="/ai-in-telecom">Telecom</a></li>', '<li><a href="/ai-in-telecom">टेलीकॉम</a></li>'],
  ['<li><a href="/ai-in-cybersecurity">Cybersecurity</a></li>', '<li><a href="/ai-in-cybersecurity">साइबर सुरक्षा</a></li>'],
  ['<li><a href="/ai-in-retail">Retail</a></li>', '<li><a href="/ai-in-retail">रिटेल</a></li>'],
  ['<li><a href="/ai-in-media">Media &amp; Tourism</a></li>', '<li><a href="/ai-in-media">मीडिया और पर्यटन</a></li>'],
  ['<li><a href="/ai-in-smart-cities">Smart Cities</a></li>', '<li><a href="/ai-in-smart-cities">स्मार्ट सिटी</a></li>'],
  ['<li><a href="/ai-in-science-and-space">Science &amp; Space</a></li>', '<li><a href="/ai-in-science-and-space">विज्ञान और अंतरिक्ष</a></li>'],
  ['<li><a href="/ai-for-social-good">Social Good</a></li>', '<li><a href="/ai-for-social-good">सामाजिक भलाई</a></li>'],
  ['<li><a href="/ai-in-governance">Governance</a></li>', '<li><a href="/ai-in-governance">शासन</a></li>'],
  ['<li><a href="/ai-infrastructure-and-cloud">Infrastructure &amp; Cloud</a></li>', '<li><a href="/ai-infrastructure-and-cloud">इंफ्रास्ट्रक्चर और क्लाउड</a></li>'],
  ['<li><a href="/sovereign-ai">Sovereign AI</a></li>', '<li><a href="/sovereign-ai">संप्रभु एआई</a></li>'],
  ['<li><a href="/ai-in-gccs">GCCs</a></li>', '<li><a href="/ai-in-gccs">जीसीसी</a></li>'],
  ['<li><a href="/generative-ai">Generative AI</a></li>', '<li><a href="/generative-ai">जनरेटिव एआई</a></li>'],
]) swap(a, b);
swap('<p class="dl-sectors-all"><a href="/sectors">All 17 sectors <i', '<p class="dl-sectors-all"><a href="/sectors">सभी 17 सेक्टर <i');

// ---- footer and the bar at the bottom ----
swap("Advancing India's Future Through AI Innovation. Join us in creating a Viksit Bharat by 2047.", 'एआई इनोवेशन के ज़रिए भारत के भविष्य को आगे बढ़ाना। 2047 तक विकसित भारत बनाने में हमारे साथ जुड़ें।');
swap('<h4>Quick Links</h4>', '<h4>उपयोगी लिंक</h4>');
swap('<h4>Event Info</h4>', '<h4>आयोजन की जानकारी</h4>');
swap('<h4>Contact Us</h4>', '<h4>संपर्क करें</h4>');
swap('</i> Delhi edition: Bharat Mandapam, Pragati Maidan, New Delhi</p>', '</i> दिल्ली संस्करण: भारत मंडपम, प्रगति मैदान, नई दिल्ली</p>');
swap('aria-label="Register for Delhi 2027"', 'aria-label="दिल्ली 2027 के लिए रजिस्टर करें"');
swap('<b>28–29 July 2027</b><span>Bharat Mandapam, New Delhi</span>', '<b>28–29 जुलाई 2027</b><span>भारत मंडपम, नई दिल्ली</span>');

// ---- the Prime Minister's quote (kept on the home page, 24 Nov 2026): the quote stays in his words ----
swap('alt="Shri Narendra Modi, Hon\'ble Prime Minister of India, speaking on Artificial Intelligence"', 'alt="माननीय प्रधानमंत्री श्री नरेन्द्र मोदी, आर्टिफ़िशियल इंटेलिजेंस पर बोलते हुए"');
swap('<blockquote class="pm-vision-quote">', '<blockquote class="pm-vision-quote" lang="en">');
swap('<div class="pm-vision-name">Shri Narendra Modi</div>', '<div class="pm-vision-name">श्री नरेन्द्र मोदी</div>');
swap('<div class="pm-vision-title">Hon\'ble Prime Minister of India</div>', '<div class="pm-vision-title">माननीय प्रधानमंत्री, भारत</div>');
swap('This conference is built on PM Modi\'s conviction that AI must strengthen innovation, empower citizens, and drive inclusive growth across every sector of the Indian economy.',
  'यह सम्मेलन प्रधानमंत्री मोदी के इस विश्वास पर आधारित है कि एआई नवाचार को मज़बूत करे, नागरिकों को सशक्त बनाए और भारतीय अर्थव्यवस्था के हर क्षेत्र में समावेशी विकास को आगे बढ़ाए।');

if (problems.length) {
  console.error('gen-delhi-hi: the English page has changed. Update these pairs:\n  ' + problems.join('\n  '));
  process.exit(1);
}
const out = crlf ? s.replace(/\n/g, '\r\n') : s;
if (process.argv.includes('--check')) {
  let have = '';
  try { have = readFileSync(OUT, 'utf8'); } catch {}
  // Line endings differ between checkouts (git stores LF); only the words count.
  if (have.replace(/\r\n/g, '\n') !== out.replace(/\r\n/g, '\n')) { console.error('gen-delhi-hi: public/delhi-hi.html is out of date. Run node scripts/gen-delhi-hi.mjs'); process.exit(1); }
  console.log('gen-delhi-hi: public/delhi-hi.html is up to date');
} else {
  writeFileSync(OUT, out);
  console.log('gen-delhi-hi: wrote public/delhi-hi.html');
}
