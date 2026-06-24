// lib/paths.ts
// The trustworthy spine. Hand-curated from the India career-pathways reference,
// NOT AI-generated — so the stable structure (stages, real exams, official links)
// can never be hallucinated. The agent enriches this with current specifics.

export interface Exam { name: string; url: string }
export interface Pathway {
  id: string;
  title: string;
  blurb: string;
  exams: Exam[];
}
export interface Stream { id: string; label: string; pathways: Pathway[] }
export interface Stage {
  id: string;
  label: string;
  sublabel: string;
  streams?: Stream[];
  pathways?: Pathway[];
}

export const SCHOLARSHIPS: Exam[] = [
  { name: "National Scholarship Portal", url: "https://scholarships.gov.in/" },
  { name: "AICTE Scholarships", url: "https://www.aicte-india.org/bureaus/rifd/Scholarship-Schemes" },
  { name: "JN Tata Endowment", url: "https://jntataendowment.org" },
  { name: "Reliance Foundation Scholarships", url: "https://www.scholarships.reliancefoundation.org" },
  { name: "Aditya Birla Scholarships", url: "https://www.adityabirlascholars.net" },
  { name: "Buddy4Study (aggregator)", url: "https://www.buddy4study.com" },
];

export const STAGES: Stage[] = [
  {
    id: "after10",
    label: "After Class 10",
    sublabel: "Stream choice, ITI, diploma, or short courses",
    pathways: [
      { id: "sci", title: "Science (11th–12th)", blurb: "Opens engineering, medical, and pure-science degrees. Choose PCM, PCB, or both.", exams: [] },
      { id: "com", title: "Commerce (11th–12th)", blurb: "Leads to B.Com, CA/CS/CMA, BBA, economics and finance.", exams: [] },
      { id: "arts", title: "Arts / Humanities (11th–12th)", blurb: "Leads to law, design, journalism, civil services, social sciences.", exams: [] },
      { id: "diploma", title: "Diploma (Polytechnic)", blurb: "3-year diploma; lets you enter engineering directly in 2nd year (lateral entry).", exams: [] },
      { id: "iti", title: "ITI / Skilled trades", blurb: "Fitter, electrician, welder, plumber and more — fast route to employment.", exams: [] },
    ],
  },
  {
    id: "after12",
    label: "After Class 12",
    sublabel: "Degree and entrance-exam choices by stream",
    streams: [
      {
        id: "pcm",
        label: "Science · PCM",
        pathways: [
          { id: "eng", title: "Engineering (B.E / B.Tech)", blurb: "CSE, AI, mechanical, civil, electronics and more.", exams: [
            { name: "JEE Main", url: "https://nta.ac.in/Engineeringexam" },
            { name: "JEE Advanced (IITs)", url: "https://jeeadv.ac.in/" },
          ]},
          { id: "arch", title: "Architecture (B.Arch)", blurb: "Design + engineering of the built environment.", exams: [{ name: "NATA", url: "https://nata.in" }, { name: "JEE Main Paper 2", url: "https://nta.ac.in/Engineeringexam" }] },
          { id: "bscm", title: "Science degree (B.Sc)", blurb: "Physics, maths, data science and more, via central universities.", exams: [{ name: "CUET-UG", url: "https://cuet.nta.nic.in/" }] },
          { id: "def", title: "Defence (NDA)", blurb: "Officer entry to the armed forces after 12th.", exams: [{ name: "NDA & NA (UPSC)", url: "https://www.upsc.gov.in" }] },
        ],
      },
      {
        id: "pcb",
        label: "Science · PCB",
        pathways: [
          { id: "med", title: "Medicine (MBBS / BDS / AYUSH)", blurb: "Doctor, dentist, or Ayurveda/Homeopathy via NEET.", exams: [{ name: "NEET-UG", url: "https://neet.nta.nic.in" }] },
          { id: "allied", title: "Nursing & Allied Health", blurb: "B.Sc Nursing, physiotherapy, lab tech, optometry, pharmacy.", exams: [{ name: "NEET-UG", url: "https://neet.nta.nic.in" }, { name: "CUET-UG", url: "https://cuet.nta.nic.in/" }] },
          { id: "bscb", title: "Life-science degree (B.Sc)", blurb: "Biotech, microbiology, biochemistry, agriculture.", exams: [{ name: "CUET-UG", url: "https://cuet.nta.nic.in/" }, { name: "ICAR AIEEA (agri)", url: "https://nta.ac.in/" }] },
        ],
      },
      {
        id: "commerce",
        label: "Commerce",
        pathways: [
          { id: "bcom", title: "B.Com / BBA", blurb: "Foundation for finance, business, and management careers.", exams: [{ name: "CUET-UG", url: "https://cuet.nta.nic.in/" }] },
          { id: "ca", title: "CA / CS / CMA", blurb: "Professional finance qualifications, started right after 12th.", exams: [{ name: "CA Foundation (ICAI)", url: "https://icai.org" }, { name: "CS (ICSI)", url: "https://www.icsi.edu" }, { name: "CMA (ICMAI)", url: "https://icmai.in" }] },
          { id: "eco", title: "Economics", blurb: "Quantitative path into policy, banking, and analytics.", exams: [{ name: "CUET-UG", url: "https://cuet.nta.nic.in/" }] },
        ],
      },
      {
        id: "arts",
        label: "Arts / Humanities",
        pathways: [
          { id: "law", title: "Law (BA LLB)", blurb: "5-year integrated law at the National Law Universities.", exams: [{ name: "CLAT", url: "https://consortiumofnlus.ac.in" }, { name: "AILET (NLU Delhi)", url: "https://nationallawuniversitydelhi.in" }] },
          { id: "design", title: "Design (B.Des)", blurb: "UI/UX, product, fashion, communication design.", exams: [{ name: "UCEED (IIT)", url: "https://www.uceed.iitb.ac.in/" }, { name: "NID DAT", url: "https://admissions.nid.edu" }] },
          { id: "ba", title: "BA / Journalism / Social work", blurb: "Humanities, media, and social-science degrees.", exams: [{ name: "CUET-UG", url: "https://cuet.nta.nic.in/" }] },
          { id: "civil", title: "Civil services track", blurb: "A BA can be your base for UPSC and state services later.", exams: [{ name: "CUET-UG", url: "https://cuet.nta.nic.in/" }] },
        ],
      },
    ],
  },
  {
    id: "graduate",
    label: "After graduation",
    sublabel: "Jobs, postgraduate study, or competitive exams",
    pathways: [
      { id: "mba", title: "MBA / Management", blurb: "Management roles across finance, marketing, operations.", exams: [{ name: "CAT (IIMs)", url: "https://iimcat.ac.in" }, { name: "XAT", url: "https://xatonline.in" }, { name: "CMAT", url: "https://cmat.nta.nic.in" }] },
      { id: "mtech", title: "M.Tech / M.Sc / research", blurb: "Deeper technical study, R&D, or a path to PhD.", exams: [{ name: "GATE", url: "https://gate2026.iitg.ac.in/" }, { name: "CUET-PG", url: "https://cuet.nta.nic.in/" }, { name: "CSIR-UGC NET", url: "https://csirnet.nta.nic.in/" }] },
      { id: "govt", title: "Government services", blurb: "UPSC, SSC, state PSCs, banking, PSUs, railways.", exams: [{ name: "UPSC", url: "https://www.upsc.gov.in" }, { name: "SSC", url: "https://ssc.gov.in/" }, { name: "Employment News", url: "https://employmentnews.gov.in" }] },
      { id: "teach", title: "Teaching / academia", blurb: "Lectureship and research fellowships via NET.", exams: [{ name: "UGC NET", url: "https://ugcnet.nta.ac.in" }, { name: "CTET", url: "https://ctet.nic.in/" }] },
      { id: "job", title: "Private-sector jobs", blurb: "Apply directly via company career portals and campus hiring.", exams: [] },
    ],
  },
];

export function findStage(id: string) {
  return STAGES.find((s) => s.id === id);
}
