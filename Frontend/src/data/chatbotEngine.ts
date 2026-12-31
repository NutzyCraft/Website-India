import { type AppLanguage } from '../i18n/LanguageContext'
import { type IndianEggId } from '../components/IndiaEasterEggs'

export interface ChatAction {
  label: string
  type: 'navigate' | 'contact' | 'library' | 'whatsapp' | 'egg' | 'lang' | 'estimator'
  value: string
  accent?: string
}

export interface BotReply {
  text: string
  actions?: ChatAction[]
  triggerEgg?: IndianEggId
  switchLang?: AppLanguage
}

function hasDevanagari(str: string): boolean {
  return /[\u0900-\u097F]/.test(str)
}

/**
 * Optional backend hook: if VITE_CHAT_API_URL is set (e.g. when connected to Backend/ Gemini or OpenAI),
 * queries the live API first and gracefully falls back to the built-in Nutzy Studio AI engine.
 */
export async function getNutzyBotReply(
  rawInput: string,
  siteLang: AppLanguage,
  history: Array<{ role: 'user' | 'bot'; text: string }>,
): Promise<BotReply> {
  const input = rawInput.trim()
  const replyInHindi = siteLang === 'hi' || hasDevanagari(input)

  const apiUrl = import.meta.env.VITE_CHAT_API_URL as string | undefined
  if (apiUrl) {
    try {
      const res = await fetch(apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: input,
          lang: replyInHindi ? 'hi' : 'en',
          history: history.slice(-6),
        }),
      })
      if (res.ok) {
        const data = (await res.json()) as { reply?: string; text?: string }
        const remoteText = data.reply || data.text
        if (remoteText) {
          return {
            text: remoteText,
            actions: [
              {
                label: replyInHindi ? 'प्रोजेक्ट शुरू करें →' : 'Start a Project →',
                type: 'contact',
                value: input.slice(0, 80),
                accent: '#5EEAD4',
              },
            ],
          }
        }
      }
    } catch {
      // Gracefully fall back to local Nutzy AI Studio Engine
    }
  }

  return generateLocalStudioReply(input, replyInHindi)
}

function generateLocalStudioReply(input: string, hi: boolean): BotReply {
  const q = input.toLowerCase()

  // 1. Language Switch Requests
  if (
    q.includes('switch to hindi') ||
    q.includes('hindi mode') ||
    q === 'hindi' ||
    q.includes('हिंदी में') ||
    q.includes('हिन्दी में')
  ) {
    return {
      text: 'नमस्ते! मैंने वेबसाइट की भाषा हिन्दी में बदल दी है। अब आप वेबसाइट, मोबाइल ऐप, AI या बजट (₹3,500+ से शुरू) के बारे में कुछ भी पूछ सकते हैं।',
      switchLang: 'hi',
      actions: [
        { label: '₹3,500 वेबसाइट जानें', type: 'estimator', value: '#brand', accent: '#5EEAD4' },
        { label: 'सभी 09 सेवाएं देखें ↗', type: 'navigate', value: '/services' },
      ],
    }
  }

  if (q.includes('switch to english') || q.includes('english mode') || q === 'english') {
    return {
      text: 'Switched the website to English! Ask me anything about websites from ₹3,500+, mobile apps, AI agents, timelines, or our Bhopal & Colombo studios.',
      switchLang: 'en',
      actions: [
        { label: 'Open Live Estimator', type: 'estimator', value: '#brand', accent: '#5EEAD4' },
        { label: 'Explore 09 Services ↗', type: 'navigate', value: '/services' },
      ],
    }
  }

  // 2. Easter Eggs (Diwali / Chai / Secrets)
  if (q.includes('diwali') || q.includes('rangoli') || q.includes('firework') || q.includes('दिवाली')) {
    return {
      text: hi
        ? '✨ शुभ दीपावली और शुभ कोड! भोपाल से खास दिवाली रंगोली स्पार्कलर शुरू कर दिया गया है!'
        : '✨ Shubh Craft! Launching our Bhopal Diwali phuljhadi & geometric Rangoli bloom right across your screen!',
      triggerEgg: 'diwali',
      actions: [
        { label: hi ? 'भोपाल चाय पिएं ☕' : 'Pour Cutting Chai ☕', type: 'egg', value: 'chai', accent: '#FF9933' },
      ],
    }
  }

  if (q.includes('chai') || q.includes('tea') || q.includes('coffee') || q.includes('चाय')) {
    return {
      text: hi
        ? '☕ गरमा-गरम भोपाल कटिंग चाय तैयार है! भारत में कोई भी बढ़िया सॉफ्टवेयर बिना चाय के नहीं बनता।'
        : '☕ Hot Bhopal masala cutting chai poured! Nothing ships at 60fps in India without fresh chai fuel.',
      triggerEgg: 'chai',
      actions: [
        { label: hi ? 'दिवाली स्पार्कलर ✨' : 'Diwali Sparklers ✨', type: 'egg', value: 'diwali', accent: '#FF9933' },
      ],
    }
  }

  if (q.includes('secret') || q.includes('easter') || q.includes('discount') || q.includes('coupon') || q.includes('सीक्रेट')) {
    return {
      text: hi
        ? '🎉 आपने हमारे भोपाल सीक्रेट पास को खोज लिया! प्रोजेक्ट फॉर्म में कोड **NAMASTE10** इस्तेमाल करें — या कीबोर्ड पर "diwali", "chai", "bhopal" टाइप करें!'
        : '🎉 You found a studio secret! You can trigger 5 hidden Indian Easter eggs (try typing "diwali", "chai", "namaste", "bhopal", or Konami code) — and unlock perk code **NAMASTE10**!',
      triggerEgg: 'bhopal',
      actions: [
        { label: hi ? 'NAMASTE10 लगाएं →' : 'Claim NAMASTE10 →', type: 'contact', value: 'Project with Secret Code NAMASTE10', accent: '#FFB703' },
      ],
    }
  }

  // 3. Pricing / Cost / Budget
  if (
    q.includes('price') ||
    q.includes('cost') ||
    q.includes('how much') ||
    q.includes('budget') ||
    q.includes('rate') ||
    q.includes('cheap') ||
    q.includes('3500') ||
    q.includes('3,500') ||
    q.includes('₹') ||
    q.includes('inr') ||
    q.includes('usd') ||
    q.includes('कीमत') ||
    q.includes('बजट') ||
    q.includes('खर्च') ||
    q.includes('कितने') ||
    q.includes('रुपये')
  ) {
    return {
      text: hi
        ? 'हमारी पारदर्शी भारतीय प्राइसिंग (UPI / GST INR या USD):\n• सिंपल बिज़नेस वेबसाइट: **₹3,500+** ($45+) · 3–5 दिन\n• वेब ऐप / ई-कॉमर्स: **₹10,000+** ($125+) · 1–2 सप्ताह\n• AI चैटबॉट / ऑटोमेशन: **₹12,000+** ($150+)\n• Android / iOS मोबाइल ऐप: **₹15,000+** ($190+)\n• कस्टम ERP / बिज़नेस सॉफ्टवेयर: **₹25,000+** ($320+)\n\n100% सोर्स कोड और 30 दिन का मुफ़्त सपोर्ट शामिल है!'
        : 'Here is our transparent NutzyCraft India pricing (UPI / GST INR or USD):\n• Simple Website: **₹3,500+** ($45+) · 3–5 days\n• Web App / E-Commerce: **₹10,000+** ($125+) · 1–2 weeks\n• AI Chatbots & Automation: **₹12,000+** ($150+)\n• Mobile Apps (iOS & Android): **₹15,000+** ($190+)\n• Custom ERP / Enterprise Software: **₹25,000+** ($320+)\n\nEvery build includes 100% source code ownership & 30 days of free support.',
      actions: [
        { label: hi ? 'लाइव कैलकुलेटर खोलें' : 'Open Live Estimator', type: 'estimator', value: '#brand', accent: '#5EEAD4' },
        { label: hi ? '₹3,500+ कोटेशन लें →' : 'Get ₹3.5K+ Quote →', type: 'contact', value: 'Simple Website (From ₹3,500+)', accent: '#B890FF' },
      ],
    }
  }

  // 4. Careers / Jobs (Always truthful: 0 open roles!)
  if (
    q.includes('career') ||
    q.includes('job') ||
    q.includes('hiring') ||
    q.includes('vacancy') ||
    q.includes('intern') ||
    q.includes('apply') ||
    q.includes('नौकरी') ||
    q.includes('करियर') ||
    q.includes('भर्ती')
  ) {
    return {
      text: hi
        ? 'फिलहाल नट्ज़ीक्राफ्ट इंडिया में **0 खाली पद** हैं — हमारी टीम अभी पूरी क्षमता पर काम कर रही है। लेकिन आप भविष्य के अवसरों के लिए अपना पोर्टफोलियो हमारे करियर पेज पर साझा कर सकते हैं।'
        : 'Right now NutzyCraft India has **0 open positions** — our engineering pods are at full capacity. You are still welcome to share your portfolio on our Careers page for future openings!',
      actions: [
        { label: hi ? 'करियर पेज देखें ↗' : 'Open Careers Page ↗', type: 'navigate', value: '/careers', accent: '#F3F1EC' },
      ],
    }
  }

  // 5. Location / Bhopal / Sri Lanka / About
  if (
    q.includes('bhopal') ||
    q.includes('location') ||
    q.includes('office') ||
    q.includes('where') ||
    q.includes('sri lanka') ||
    q.includes('colombo') ||
    q.includes('who are you') ||
    q.includes('about') ||
    q.includes('भोपाल') ||
    q.includes('कहाँ') ||
    q.includes('ऑफिस') ||
    q.includes('परिचय')
  ) {
    return {
      text: hi
        ? 'NutzyCraft की शुरुआत **कोलंबो, श्रीलंका** (nutzycraft.com) से हुई और अब हमारी नई भारतीय शाखा **भोपाल, मध्य प्रदेश (भारत)** में है। हमने **10+ देशों में 100+ IT प्रोजेक्ट्स** पूरे किए हैं। समय: सोम–शनि, सुबह 9:30 से शाम 7:00 IST।'
        : 'NutzyCraft started in **Colombo, Sri Lanka** (nutzycraft.com) and has now expanded with our new India branch in **Bhopal, Madhya Pradesh**. Together we have shipped **100+ IT projects across 10+ countries** (India, Sri Lanka, USA, UK, UAE, Germany, Singapore, Japan & Australia). Hours: Mon–Sat, 9:30–19:00 IST.',
      actions: [
        { label: hi ? 'संपर्क पेज खोलें ↗' : 'Open Contact Page ↗', type: 'navigate', value: '/contact', accent: '#5EEAD4' },
        { label: hi ? 'हमारे बारे में जानें' : 'About NutzyCraft ↗', type: 'navigate', value: '/about' },
      ],
    }
  }

  // 6. Specific Services: Mobile Apps
  if (q.includes('mobile') || q.includes('android') || q.includes('ios') || q.includes('flutter') || q.includes('react native') || q.includes('ऐप')) {
    return {
      text: hi
        ? 'हम Flutter और React Native से तेज़ **Android और iOS मोबाइल ऐप्स** बनाते हैं — UPI/Razorpay पेमेंट्स, पुश नोटिफिकेशन, लाइव ट्रैकिंग और Play Store / App Store लॉन्च के साथ। शुरुआती कीमत **₹15,000+** ($190+) से।'
        : 'We build high-performance **Android & iOS mobile apps** using Flutter, React Native, or native stacks — including UPI/Razorpay checkout, push alerts, admin backends & Play Store/App Store publishing starting from **₹15,000+** ($190+).',
      actions: [
        { label: hi ? 'ऐप डेवलपमेंट पेज ↗' : 'App Development Specs ↗', type: 'navigate', value: '/services/app-development', accent: '#7B9EFF' },
        { label: hi ? 'ऐप कोटेशन लें →' : 'Scope My App →', type: 'contact', value: 'Mobile App (Android / iOS — ₹15,000+)', accent: '#5EEAD4' },
      ],
    }
  }

  // 7. Specific Services: AI / Chatbots / Automation / ML
  if (
    q.includes('ai') ||
    q.includes('bot') ||
    q.includes('chatbot') ||
    q.includes('agent') ||
    q.includes('ocr') ||
    q.includes('ml') ||
    q.includes('automation') ||
    q.includes('ऑटोमेशन')
  ) {
    return {
      text: hi
        ? 'हम कस्टम **AI एजेंट्स, व्हाट्सएप AI चैटबॉट्स, डॉक्यूमेंट OCR और प्रेडिक्टिव ML सिस्टम** बनाते हैं — जैसे हमारा PilotAI और AutoPulse ML प्लेटफॉर्म। कीमत **₹12,000+** ($150+) से शुरू।'
        : 'We engineer custom **AI Agents, WhatsApp AI bots, Document OCR/Vision, and predictive ML pipelines** (like PilotAI & AutoPulse ML). Integrations start from **₹10,000–₹12,000+** ($125–$150+).',
      actions: [
        { label: hi ? 'AI एजेंट्स पेज ↗' : 'Explore AI Agents ↗', type: 'navigate', value: '/services/ai-agents', accent: '#B890FF' },
        { label: hi ? 'AI प्रोजेक्ट शुरू करें →' : 'Build an AI Bot →', type: 'contact', value: 'AI Agents & WhatsApp Bot (₹12,000+)', accent: '#5EEAD4' },
      ],
    }
  }

  // 8. Specific Services: ERP / CRM / Business Software
  if (q.includes('erp') || q.includes('crm') || q.includes('billing') || q.includes('gst') || q.includes('inventory') || q.includes('software') || q.includes('सॉफ्टवेयर')) {
    return {
      text: hi
        ? 'हम भारतीय बिज़नेस के लिए **कस्टम ERP, CRM, GST बिलिंग, इन्वेंट्री और ऑपरेशनल सॉफ्टवेयर** बनाते हैं (जैसे हमारा BudgetFlow प्लेटफॉर्म)। कीमत **₹12,000–₹25,000+** से शुरू और पूरा डेटा आपका रहता है।'
        : 'We build custom **Business Systems, ERP, CRM, GST billing, and inventory software** tailored to your exact workflow (like BudgetFlow tracking ₹18Cr+/mo). Builds start from **₹12,000–₹25,000+** with zero per-seat SaaS lock-in.',
      actions: [
        { label: hi ? 'बिज़नेस सिस्टम पेज ↗' : 'Business Systems ↗', type: 'navigate', value: '/services/business-systems', accent: '#FF786F' },
        { label: hi ? 'सॉफ्टवेयर कोटेशन →' : 'Scope Software →', type: 'contact', value: 'Custom Business Software / ERP', accent: '#5EEAD4' },
      ],
    }
  }

  // 9. Websites / Landing Pages / 3D / E-commerce
  if (q.includes('website') || q.includes('web') || q.includes('site') || q.includes('ecommerce') || q.includes('e-commerce') || q.includes('shop') || q.includes('वेबसाइट')) {
    return {
      text: hi
        ? 'हम **₹3,500+ ($45+)** से कस्टम, मोबाइल-फ्रेंडली बिज़नेस वेबसाइट्स (3–5 दिन में) और **₹10,000+** से ई-कॉमर्स, पोर्टल और 3D इंटरैक्टिव वेबसाइट्स बनाते हैं। इसमें व्हाट्सएप बटन, बेसिक SEO और होस्टिंग सपोर्ट शामिल है।'
        : 'We craft fast, custom responsive **business websites from ₹3,500+ ($45+)** delivered in 3–5 days, plus **e-commerce stores, portals & 3D flagship websites from ₹10,000+**. Includes WhatsApp integration, SEO & hosting setup!',
      actions: [
        { label: hi ? 'वेब डेवलपमेंट पेज ↗' : 'Web Development ↗', type: 'navigate', value: '/services/web-development', accent: '#5EEAD4' },
        { label: hi ? '₹3,500 वेबसाइट शुरू करें →' : 'Start ₹3,500 Site →', type: 'contact', value: 'Simple Website (₹3,500+)', accent: '#B890FF' },
      ],
    }
  }

  // 10. All Services Overview
  if (q.includes('service') || q.includes('what do you do') || q.includes('offer') || q.includes('सेवा')) {
    return {
      text: hi
        ? 'हम **9 प्रमुख इंजीनियरिंग और AI सेवाएं** देते हैं:\n• **इंजीनियरिंग:** वेब डेवलपमेंट (₹3.5K+), मोबाइल ऐप (₹15K+), बिज़नेस ERP (₹20K+), ऑटोमेशन (₹8K+), डेटा इंजीनियरिंग।\n• **AI:** AI एजेंट्स (₹12K+), कस्टम AI मॉडल, डॉक्यूमेंट OCR और आपके मौजूदा ऐप में AI जोड़ना।'
        : 'We deliver **9 core Engineering & AI services**:\n• **Engineering:** Web Development (₹3.5K+), Mobile Apps (₹15K+), Business ERP (₹20K+), Integration & Automation (₹8K+), Data Engineering.\n• **AI:** AI Agents & Assistants (₹12K+), Custom AI Models, Document AI/OCR, and AI in Your Product.',
      actions: [
        { label: hi ? 'सभी 09 सेवाएं देखें ↗' : 'Browse All 09 Services ↗', type: 'navigate', value: '/services', accent: '#5EEAD4' },
        { label: hi ? 'लाइव कैलकुलेटर' : 'Live Estimator', type: 'estimator', value: '#brand' },
      ],
    }
  }

  // 11. Portfolio / Completed Work / Case Studies
  if (
    q.includes('work') ||
    q.includes('project') ||
    q.includes('portfolio') ||
    q.includes('case') ||
    q.includes('demo') ||
    q.includes('example') ||
    q.includes('प्रोजेक्ट') ||
    q.includes('काम')
  ) {
    return {
      text: hi
        ? 'हमने **10+ देशों में 100+ प्रोजेक्ट्स** पूरे किए हैं! कुछ प्रमुख उदाहरण:\n• **PilotAI** — 4.2 सेकंड AI लेक्चर इंजन (12K+ यूज़र्स)\n• **BudgetFlow** — ₹18Cr+ UPI/GST फिनटेक प्लेटफॉर्म\n• **AutoPulse ML** — 95.4% R² ऑटो वैल्यूएशन AI\n• **MediLink RX** — <28 मिनट डिजिटल फार्मेसी\n• **RailTrack Live** & **Greenwave**'
        : 'We have shipped **100+ projects across 10+ countries**! Featured case studies include:\n• **PilotAI** — 4.2s AI lecture engine (12K+ learners)\n• **BudgetFlow** — ₹18Cr+/mo UPI & GST FinTech SaaS\n• **AutoPulse ML** — 95.4% R² vehicle valuation engine\n• **MediLink RX** — <28 min digital pharmacy network\n• **RailTrack Live** & **Greenwave**',
      actions: [
        { label: hi ? 'सभी प्रोजेक्ट्स देखें ↗' : 'View All Work ↗', type: 'navigate', value: '/work', accent: '#5EEAD4' },
        { label: hi ? '3D CRT में देखें ↵' : 'Enter CRT OS ↵', type: 'library', value: '0', accent: '#B890FF' },
      ],
    }
  }

  // 12. Timeline / Process
  if (q.includes('time') || q.includes('long') || q.includes('days') || q.includes('fast') || q.includes('process') || q.includes('दिन') || q.includes('समय')) {
    return {
      text: hi
        ? 'सामान्य डिलीवरी समय:\n• सिंपल वेबसाइट: **3–5 दिन**\n• वेब ऐप / AI बॉट: **1–3 सप्ताह**\n• मोबाइल ऐप / कस्टम ERP: **2–6 सप्ताह**\n\nहर हफ्ते लाइव प्रीव्यू लिंक मिलते हैं और लॉन्च के बाद 30 दिन का मुफ़्त सपोर्ट मिलता है।'
        : 'Typical NutzyCraft India delivery timelines:\n• Simple Website: **3–5 days**\n• Web Apps & AI Bots: **1–3 weeks**\n• Mobile Apps & Custom ERPs: **2–6 weeks**\n\nWe share weekly live staging links so you track real progress from Day 1.',
      actions: [
        { label: hi ? 'टाइमलाइन कैलकुलेटर' : 'Calculate Timeline', type: 'estimator', value: '#brand', accent: '#5EEAD4' },
        { label: hi ? 'इंजीनियर से बात करें →' : 'Talk to Engineer →', type: 'contact', value: 'Project Timeline Inquiry' },
      ],
    }
  }

  // 13. Direct Contact / WhatsApp / Email / Call
  if (
    q.includes('contact') ||
    q.includes('whatsapp') ||
    q.includes('phone') ||
    q.includes('number') ||
    q.includes('call') ||
    q.includes('email') ||
    q.includes('talk') ||
    q.includes('संपर्क') ||
    q.includes('नंबर') ||
    q.includes('बात')
  ) {
    return {
      text: hi
        ? 'आप हमारी भोपाल और कोलंबो टीम से सीधे जुड़ सकते हैं:\n• **व्हाट्सएप / कॉल:** +94 76 689 9735\n• **ईमेल:** info@nutzycraft.com\n• जवाब का समय: आमतौर पर कुछ ही घंटों में (अधिकतम 24 घंटे)।'
        : 'Reach our Bhopal & Colombo engineers directly:\n• **WhatsApp / Direct:** +94 76 689 9735\n• **Email:** info@nutzycraft.com\n• Response time: Usually within a few hours (under 24h guaranteed).',
      actions: [
        { label: hi ? 'व्हाट्सएप चैट ↗' : 'Chat on WhatsApp ↗', type: 'whatsapp', value: input, accent: '#5EEAD4' },
        { label: hi ? 'संपर्क फॉर्म खोलें →' : 'Open Contact Page →', type: 'navigate', value: '/contact', accent: '#B890FF' },
      ],
    }
  }

  // 14. Greetings
  if (/^(hi|hello|hey|hlo|namaste|namaskar|hola|good morning|good evening|नमस्ते|हेलो|हाय)\b/i.test(q)) {
    return {
      text: hi
        ? 'नमस्ते! मैं **Nutzy AI** हूँ — NutzyCraft India (भोपाल शाखा) का स्मार्ट असिस्टेंट। बताइए, क्या आप ₹3,500+ से वेबसाइट, मोबाइल ऐप, AI बॉट या कस्टम सॉफ्टवेयर बनवाना चाहते हैं?'
        : 'Namaste! I am **Nutzy AI**, your NutzyCraft India studio assistant from Bhopal. Looking to build a website (from ₹3,500+), mobile app, AI assistant, or custom ERP? Ask me anything!',
      actions: [
        { label: hi ? '₹3,500 वेबसाइट' : '₹3,500 Websites', type: 'estimator', value: '#brand', accent: '#5EEAD4' },
        { label: hi ? '100+ प्रोजेक्ट्स देखें' : 'See 100+ Projects', type: 'navigate', value: '/work' },
        { label: hi ? 'संपर्क करें →' : "Let's Talk →", type: 'navigate', value: '/contact', accent: '#B890FF' },
      ],
    }
  }

  // 15. Smart General Fallback
  return {
    text: hi
      ? `बढ़िया सवाल! हमारी भोपाल और कोलंबो इंजीनियरिंग टीम किसी भी IT प्रोजेक्ट (वेबसाइट ₹3,500+, मोबाइल ऐप, AI एजेंट्स, ERP या कस्टम सॉफ्टवेयर) पर काम करती है। क्या आप इसे सीधे हमारे इंजीनियर को भेजना चाहेंगे?`
      : `Great question! Our Bhopal & Colombo engineering pods handle any custom IT build — from ₹3,500+ websites to mobile apps, AI bots, and ERPs. Want to send "${input.slice(0, 70)}" straight to an engineer for an honest quote?`,
    actions: [
      { label: hi ? 'इंजीनियर को भेजें →' : 'Send to Engineer →', type: 'contact', value: input.slice(0, 120), accent: '#5EEAD4' },
      { label: hi ? 'व्हाट्सएप पर पूछें ↗' : 'Ask on WhatsApp ↗', type: 'whatsapp', value: input, accent: '#B890FF' },
    ],
  }
}
