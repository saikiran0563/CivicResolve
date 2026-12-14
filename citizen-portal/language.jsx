import React,{useState,useEffect} from 'react';
const messages={
 "Language": {
  "te": "భాష",
  "hi": "भाषा"
 },
 "Citizen": {
  "te": "పౌరుడు",
  "hi": "नागरिक"
 },
 "Administration": {
  "te": "పరిపాలన",
  "hi": "प्रशासन"
 },
 "Field work": {
  "te": "క్షేత్ర పని",
  "hi": "मैदानी कार्य"
 },
 "Sign in": {
  "te": "లాగిన్",
  "hi": "साइन इन"
 },
 "Sign out": {
  "te": "లాగ్ అవుట్",
  "hi": "साइन आउट"
 },
 "Register": {
  "te": "నమోదు చేసుకోండి",
  "hi": "पंजीकरण करें"
 },
 "Create an account": {
  "te": "ఖాతా సృష్టించండి",
  "hi": "खाता बनाएँ"
 },
 "Back to sign in": {
  "te": "లాగిన్‌కు తిరిగి వెళ్ళండి",
  "hi": "साइन इन पर लौटें"
 },
 "Create citizen account": {
  "te": "పౌర ఖాతా సృష్టించండి",
  "hi": "नागरिक खाता बनाएँ"
 },
 "Citizen sign in": {
  "te": "పౌర లాగిన్",
  "hi": "नागरिक साइन इन"
 },
 "Administrator sign in": {
  "te": "నిర్వాహక లాగిన్",
  "hi": "प्रशासक साइन इन"
 },
 "Worker sign in": {
  "te": "కార్మిక లాగిన్",
  "hi": "कर्मचारी साइन इन"
 },
 "Email": {
  "te": "ఇమెయిల్",
  "hi": "ईमेल"
 },
 "Password": {
  "te": "పాస్‌వర్డ్",
  "hi": "पासवर्ड"
 },
 "Password (12+ characters)": {
  "te": "పాస్‌వర్డ్ (12+ అక్షరాలు)",
  "hi": "पासवर्ड (12+ अक्षर)"
 },
 "Refresh": {
  "te": "తాజా సమాచారం",
  "hi": "रीफ़्रेश"
 },
 "Refreshing…": {
  "te": "తాజా సమాచారం పొందుతోంది…",
  "hi": "रीफ़्रेश हो रहा है…"
 },
 "Signing in…": {
  "te": "లాగిన్ అవుతోంది…",
  "hi": "साइन इन हो रहा है…"
 },
 "Saving…": {
  "te": "సేవ్ అవుతోంది…",
  "hi": "सहेजा जा रहा है…"
 },
 "Submitting…": {
  "te": "సమర్పిస్తోంది…",
  "hi": "जमा हो रहा है…"
 },
 "Your community dashboard": {
  "te": "మీ సమాజ డ్యాష్‌బోర్డ్",
  "hi": "आपका समुदाय डैशबोर्ड"
 },
 "Community overview": {
  "te": "సమాజ అవలోకనం",
  "hi": "समुदाय का अवलोकन"
 },
 "My work orders": {
  "te": "నా పని ఆదేశాలు",
  "hi": "मेरे कार्य आदेश"
 },
 "Report issue": {
  "te": "సమస్యను నివేదించండి",
  "hi": "समस्या दर्ज करें"
 },
 "Report a community issue": {
  "te": "సమాజ సమస్యను నివేదించండి",
  "hi": "सामुदायिक समस्या दर्ज करें"
 },
 "My reports": {
  "te": "నా నివేదికలు",
  "hi": "मेरी रिपोर्टें"
 },
 "Title": {
  "te": "శీర్షిక",
  "hi": "शीर्षक"
 },
 "Description": {
  "te": "వివరణ",
  "hi": "विवरण"
 },
 "Use my location": {
  "te": "నా స్థానాన్ని ఉపయోగించండి",
  "hi": "मेरा स्थान उपयोग करें"
 },
 "Latitude": {
  "te": "అక్షాంశం",
  "hi": "अक्षांश"
 },
 "Longitude": {
  "te": "రేఖాంశం",
  "hi": "देशांतर"
 },
 "Photo (optional, max 1 MB)": {
  "te": "ఫోటో (ఐచ్ఛికం, గరిష్ఠం 1 MB)",
  "hi": "फ़ोटो (वैकल्पिक, अधिकतम 1 MB)"
 },
 "Submit report": {
  "te": "నివేదిక సమర్పించండి",
  "hi": "रिपोर्ट जमा करें"
 },
 "Search reports": {
  "te": "నివేదికలను వెతకండి",
  "hi": "रिपोर्ट खोजें"
 },
 "Search work orders": {
  "te": "పని ఆదేశాలను వెతకండి",
  "hi": "कार्य आदेश खोजें"
 },
 "Search title or category": {
  "te": "శీర్షిక లేదా వర్గం వెతకండి",
  "hi": "शीर्षक या श्रेणी खोजें"
 },
 "Title or category": {
  "te": "శీర్షిక లేదా వర్గం",
  "hi": "शीर्षक या श्रेणी"
 },
 "Filter status": {
  "te": "స్థితి వడపోత",
  "hi": "स्थिति फ़िल्टर"
 },
 "Status": {
  "te": "స్థితి",
  "hi": "स्थिति"
 },
 "Total": {
  "te": "మొత్తం",
  "hi": "कुल"
 },
 "Open": {
  "te": "పరిష్కారం కానివి",
  "hi": "खुले"
 },
 "Resolved": {
  "te": "పరిష్కరించినవి",
  "hi": "हल किए गए"
 },
 "Assigned": {
  "te": "కేటాయించినవి",
  "hi": "सौंपे गए"
 },
 "In progress": {
  "te": "పని జరుగుతోంది",
  "hi": "कार्य प्रगति पर"
 },
 "all": {
  "te": "అన్నీ",
  "hi": "सभी"
 },
 "open": {
  "te": "పరిష్కారం కానివి",
  "hi": "खुले"
 },
 "reported": {
  "te": "నివేదించినవి",
  "hi": "दर्ज"
 },
 "assigned": {
  "te": "కేటాయించినవి",
  "hi": "सौंपे गए"
 },
 "in_progress": {
  "te": "పని జరుగుతోంది",
  "hi": "कार्य प्रगति पर"
 },
 "resolved": {
  "te": "పరిష్కరించినవి",
  "hi": "हल किए गए"
 },
 "water": {
  "te": "నీరు",
  "hi": "पानी"
 },
 "roads": {
  "te": "రోడ్లు",
  "hi": "सड़कें"
 },
 "sanitation": {
  "te": "పారిశుధ్యం",
  "hi": "स्वच्छता"
 },
 "electricity": {
  "te": "విద్యుత్",
  "hi": "बिजली"
 },
 "drainage": {
  "te": "మురుగునీటి పారుదల",
  "hi": "जल निकासी"
 },
 "other": {
  "te": "ఇతర",
  "hi": "अन्य"
 },
 "Activity timeline": {
  "te": "కార్యకలాపాల చరిత్ర",
  "hi": "गतिविधि क्रम"
 },
 "Notifications": {
  "te": "నోటిఫికేషన్లు",
  "hi": "सूचनाएँ"
 },
 "unread": {
  "te": "చదవనివి",
  "hi": "अपठित"
 },
 "Live": {
  "te": "ప్రత్యక్షం",
  "hi": "लाइव"
 },
 "Connecting": {
  "te": "కనెక్ట్ అవుతోంది",
  "hi": "कनेक्ट हो रहा है"
 },
 "Reconnecting": {
  "te": "మళ్లీ కనెక్ట్ అవుతోంది",
  "hi": "फिर से जुड़ रहा है"
 },
 "Offline — sign in again": {
  "te": "ఆఫ్‌లైన్ — మళ్లీ లాగిన్ చేయండి",
  "hi": "ऑफ़लाइन — फिर साइन इन करें"
 },
 "View activity": {
  "te": "కార్యకలాపాలను చూడండి",
  "hi": "गतिविधि देखें"
 },
 "Reload notifications": {
  "te": "నోటిఫికేషన్లను నవీకరించండి",
  "hi": "सूचनाएँ रीफ़्रेश करें"
 },
 "Mark all read": {
  "te": "అన్నీ చదివినట్లు గుర్తించండి",
  "hi": "सभी को पढ़ा हुआ चिह्नित करें"
 },
 "No recent activity.": {
  "te": "ఇటీవలి కార్యకలాపాలు లేవు.",
  "hi": "कोई हाल की गतिविधि नहीं।"
 },
 "New": {
  "te": "కొత్తది",
  "hi": "नया"
 },
 "Overview": {
  "te": "అవలోకనం",
  "hi": "अवलोकन"
 },
 "Map": {
  "te": "పటం",
  "hi": "नक्शा"
 },
 "Incidents": {
  "te": "సమస్యలు",
  "hi": "घटनाएँ"
 },
 "Operational analytics": {
  "te": "కార్యాచరణ విశ్లేషణ",
  "hi": "परिचालन विश्लेषण"
 },
 "Resolution rate": {
  "te": "పరిష్కార శాతం",
  "hi": "समाधान दर"
 },
 "Average time to resolution": {
  "te": "సగటు పరిష్కార సమయం",
  "hi": "औसत समाधान समय"
 },
 "Open high-priority reports": {
  "te": "అధిక ప్రాధాన్యత గల పెండింగ్ నివేదికలు",
  "hi": "खुली उच्च प्राथमिकता रिपोर्टें"
 },
 "Reports by category": {
  "te": "వర్గాల వారీ నివేదికలు",
  "hi": "श्रेणीवार रिपोर्टें"
 },
 "Issue map": {
  "te": "సమస్యల పటం",
  "hi": "समस्याओं का नक्शा"
 },
 "Enable map": {
  "te": "పటం ప్రారంభించండి",
  "hi": "नक्शा चालू करें"
 },
 "Hide map": {
  "te": "పటం దాచండి",
  "hi": "नक्शा छिपाएँ"
 },
 "Incident queue": {
  "te": "సమస్యల జాబితా",
  "hi": "समस्याओं की सूची"
 },
 "Clear filters": {
  "te": "వడపోతలను తొలగించండి",
  "hi": "फ़िल्टर हटाएँ"
 },
 "Search title, description or ID": {
  "te": "శీర్షిక, వివరణ లేదా ID వెతకండి",
  "hi": "शीर्षक, विवरण या आईडी खोजें"
 },
 "Category": {
  "te": "వర్గం",
  "hi": "श्रेणी"
 },
 "Priority": {
  "te": "ప్రాధాన్యత",
  "hi": "प्राथमिकता"
 },
 "Sort": {
  "te": "క్రమబద్ధీకరణ",
  "hi": "क्रमबद्ध करें"
 },
 "All categories": {
  "te": "అన్ని వర్గాలు",
  "hi": "सभी श्रेणियाँ"
 },
 "All priorities": {
  "te": "అన్ని ప్రాధాన్యతలు",
  "hi": "सभी प्राथमिकताएँ"
 },
 "High (4–5)": {
  "te": "అధిక (4–5)",
  "hi": "उच्च (4–5)"
 },
 "Other (1–3)": {
  "te": "ఇతర (1–3)",
  "hi": "अन्य (1–3)"
 },
 "Priority, oldest first": {
  "te": "ప్రాధాన్యత, పాతవి ముందు",
  "hi": "प्राथमिकता, सबसे पुराने पहले"
 },
 "Newest first": {
  "te": "కొత్తవి ముందు",
  "hi": "नए पहले"
 },
 "Oldest first": {
  "te": "పాతవి ముందు",
  "hi": "पुराने पहले"
 },
 "Assign worker": {
  "te": "కార్మికుడిని కేటాయించండి",
  "hi": "कर्मचारी नियुक्त करें"
 },
 "Select worker": {
  "te": "కార్మికుడిని ఎంచుకోండి",
  "hi": "कर्मचारी चुनें"
 },
 "Work notes": {
  "te": "పని గమనికలు",
  "hi": "कार्य नोट्स"
 },
 "Evidence photo (optional)": {
  "te": "ఆధార ఫోటో (ఐచ్ఛికం)",
  "hi": "प्रमाण फ़ोटो (वैकल्पिक)"
 },
 "Start work": {
  "te": "పని ప్రారంభించండి",
  "hi": "कार्य शुरू करें"
 },
 "Mark resolved": {
  "te": "పరిష్కరించినట్లు గుర్తించండి",
  "hi": "हल किया हुआ चिह्नित करें"
 },
 "No work orders match your filters.": {
  "te": "మీ వడపోతలకు సరిపడే పనులు లేవు.",
  "hi": "आपके फ़िल्टर से कोई कार्य नहीं मिला।"
 },
 "No reports match the selected filters.": {
  "te": "ఎంచుకున్న వడపోతలకు సరిపడే నివేదికలు లేవు.",
  "hi": "चुने गए फ़िल्टर से कोई रिपोर्ट नहीं मिली।"
 },
 "No reports yet.": {
  "te": "ఇంకా నివేదికలు లేవు.",
  "hi": "अभी कोई रिपोर्ट नहीं है।"
 },
 "Geographic hotspots": {
  "te": "భౌగోళిక హాట్‌స్పాట్‌లు",
  "hi": "भौगोलिक हॉटस्पॉट"
 },
 "No hotspots in this sample.": {
  "te": "ఈ నమూనాలో హాట్‌స్పాట్‌లు లేవు.",
  "hi": "इस नमूने में कोई हॉटस्पॉट नहीं है।"
 },
 "Report clusters": {
  "te": "నివేదికల సమూహాలు",
  "hi": "रिपोर्ट समूह"
 },
 "Skip to content": {
  "te": "విషయానికి వెళ్ళండి",
  "hi": "सामग्री पर जाएँ"
 }
};
export function useLanguage(){
 const [language,setLanguage]=useState(()=>{try{const v=localStorage.getItem('civic-language');return ['en','te','hi'].includes(v)?v:'en';}catch{return 'en';}});
 useEffect(()=>{document.documentElement.lang=language;try{localStorage.setItem('civic-language',language);}catch{}},[language]);
 const t=key=>messages[key]?.[language]||key.replaceAll('_',' ');
 return {language,setLanguage,t};
}
export function LanguagePicker({language,setLanguage,t}){
 return <div className="language-picker"><label htmlFor="language">{t('Language')}</label><select id="language" value={language} onChange={e=>setLanguage(e.target.value)}><option value="en">English</option><option value="te" lang="te">తెలుగు</option><option value="hi" lang="hi">हिन्दी</option></select></div>;
}
