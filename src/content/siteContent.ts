import {
  Braces,
  BrainCircuit,
  Bug,
  Code2,
  Crosshair,
  Eye,
  FileCheck2,
  Github,
  GraduationCap,
  Linkedin,
  LockKeyhole,
  Network,
  Play,
  Radar,
  RotateCcw,
  Route,
  Scale,
  Server,
  ShieldCheck,
  Swords,
  Terminal,
  Waypoints,
  Wrench,
  Youtube,
} from 'lucide-react';

export const links = {
  contact: '#contact',
  methodology: '#methodology',
  services: '#services',
  youtube: '#youtube-link-placeholder',
  academy: '#academy',
  github: '#github-link-placeholder',
  linkedin: '#linkedin-link-placeholder',
};

export const navigation = [
  { label: 'Xidmətlər', href: '#services' },
  { label: 'Red / Blue', href: '#redblue' },
  { label: 'Metodologiya', href: '#methodology' },
  { label: 'Training', href: '#training' },
  { label: 'Əlaqə', href: '#contact' },
];

export const hero = {
  title: 'Təhlükəsizlik risklərini görünür et, yoxla və gücləndir.',
  lead: 'SECODEX komandalar üçün attack surface analizi, pentest, Red Team yanaşması, Blue Team müdafiəsi və secure development istiqamətində praktik təhlükəsizlik həlləri təqdim edir.',
  primaryCta: 'Security konsultasiya üçün əlaqə saxla',
  secondaryCta: 'Metodologiyaya bax',
};

export const telemetry = [
  { label: 'Phase 01', title: 'Attack Surface Visibility', code: 'TGT-SCAN-ACTV', tone: 'teal' },
  { label: 'Phase 02', title: 'Controlled Validation', code: 'PNT-EXEC-RUN', tone: 'cobalt' },
  { label: 'Phase 03', title: 'Prioritized Reporting', code: 'REP-GEN-IDLE', tone: 'copper' },
  { label: 'Phase 04', title: 'Defense Hardening', code: 'SEC-PATCH-PEND', tone: 'steel' },
];

export const attackPath = [
  {
    phase: '01',
    label: 'Discover',
    text: 'Aktivlərin və rəqəmsal izin xəritəsinin çıxarılması, zəifliklərin aşkarlanması.',
    tone: 'teal',
  },
  {
    phase: '02',
    label: 'Validate',
    text: 'Zəifliklərin real mühitdə yoxlanılması və istismar ssenarilərinin icrası.',
    tone: 'cobalt',
  },
  {
    phase: '03',
    label: 'Report',
    text: 'Tapıntıların risk səviyyəsinə görə prioritetləşdirilməsi və hesabatın hazırlanması.',
    tone: 'copper',
  },
  {
    phase: '04',
    label: 'Harden',
    text: 'Həll yollarının tətbiqi və sistemlərin təhlükəsizlik baxımından gücləndirilməsi.',
    tone: 'steel',
  },
  {
    phase: '05',
    label: 'Retest',
    text: 'Tətbiq edilmiş həllərin effektivliyinin yenidən yoxlanılması.',
    tone: 'teal',
  },
];

export const capabilities = [
  {
    code: 'SEC.01',
    title: 'Web & Mobile Penetration Testing',
    text: 'Tətbiqlərinizin təhlükəsizliyini real kiberhücum ssenariləri ilə yoxlayır, zəiflikləri aşkar edir və həll yolları təqdim edirik.',
    tags: ['OWASP', 'DAST'],
    icon: ShieldCheck,
    tone: 'teal',
    wide: true,
  },
  {
    code: 'SEC.02',
    title: 'Infrastructure Security',
    text: 'Şəbəkə, server və bulud infrastrukturunuzun təhlükəsizlik vəziyyətinin qiymətləndirilməsi.',
    tags: [],
    icon: Server,
    tone: 'copper',
    wide: false,
  },
  {
    code: 'SEC.03',
    title: 'Secure Code Review',
    text: 'Mənbə kod səviyyəsində zəifliklərin aşkarlanması və təhlükəsiz proqramlaşdırma standartlarının yoxlanılması.',
    tags: [],
    icon: Braces,
    tone: 'cobalt',
    wide: false,
  },
  {
    code: 'SEC.04',
    title: 'Compliance & Governance',
    text: 'ISO 27001, PCI-DSS və digər beynəlxalq standartlara uyğunluğun yoxlanılması və proseslərin tənzimlənməsi.',
    tags: ['ISO27001'],
    icon: Scale,
    tone: 'risk',
    wide: true,
  },
];

export const redBlueModel = [
  {
    label: 'Red Team',
    title: 'Nəzarətli hücum ssenariləri',
    text: 'Real risk yolları təsdiqlənmiş scope daxilində modelləşdirilir və sübutlar qərar verilə bilən formada toplanır.',
    icon: Swords,
  },
  {
    label: 'Blue Team',
    title: 'Müdafiə qatlarının sabitləşdirilməsi',
    text: 'Monitorinq, hardening və response düşüncəsi ilə aşkar edilmiş risklərin yenidən yaranmaması üçün müdafiə xətti qurulur.',
    icon: Network,
  },
];

export const trainingItems = [
  {
    title: 'Secure Development',
    text: 'Komandalar üçün threat thinking, kod review və təhlükəsiz proqramlaşdırma vərdişləri.',
    icon: FileCheck2,
    href: '#training',
    external: false,
  },
  {
    title: 'Retest Discipline',
    text: 'Düzəlişdən sonra nəticənin yenidən yoxlanılması və qalan risklərin aydınlaşdırılması.',
    icon: RotateCcw,
    href: '#training',
    external: false,
  },
  {
    title: 'Methodology Workshops',
    text: 'Scope, test, report və hardening mərhələlərinin praktik iş axını kimi qurulması.',
    icon: Waypoints,
    href: '#training',
    external: false,
  },
];

export const brandPoints = [
  {
    title: 'Security-first mövqe',
    text: 'Əsas fokus sistemlərin risklərini anlamaq, prioritetləşdirmək və daha dayanıqlı qurulmasına kömək etməkdir.',
  },
  {
    title: 'Praktik texniki yanaşma',
    text: 'Risklər scope, test, report, hardening və secure development düşüncəsi üzərində izah olunur.',
  },
  {
    title: 'Təlim dəstəyi',
    text: 'Təlim məzmunu təhlükəsizlik mədəniyyətini və texniki icmanı dəstəkləyən ikinci qatdır.',
  },
];

export const securityServices = [
  {
    title: 'Penetration Testing',
    text: 'Web tətbiqlər, konfiqurasiya və giriş nöqtələri üzərində risk əsaslı təhlükəsizlik yoxlaması.',
    label: 'Offensive',
    icon: Crosshair,
    tone: 'cyan',
  },
  {
    title: 'Red Team Operations',
    text: 'Hücum ssenarilərini təhlükəsiz scope daxilində modelləşdirən praktiki offensive security istiqaməti.',
    label: 'Red Team',
    icon: Bug,
    tone: 'red',
  },
  {
    title: 'Blue Team & Defense',
    text: 'Müdafiə qatları, monitorinq düşüncəsi, hardening və hadisələrə hazırlıq üzrə praktik yönləndirmə.',
    label: 'Defense',
    icon: ShieldCheck,
    tone: 'cyan',
  },
  {
    title: 'Security Assessment',
    text: 'Sistemin texniki borcunu, zəif nöqtələrini və prioritet risk sahələrini aydınlaşdıran qiymətləndirmə.',
    label: 'Audit',
    icon: Radar,
    tone: 'violet',
  },
  {
    title: 'Security Consulting',
    text: 'Komandalar üçün təhlükəsizlik qərarları, roadmap, proses və texniki risklərin izahı.',
    label: 'Strategy',
    icon: Eye,
    tone: 'violet',
  },
  {
    title: 'Secure Development Guidance',
    text: 'Kod review, threat thinking və development workflow daxilində təhlükəsiz qurma praktikası.',
    label: 'Build securely',
    icon: Code2,
    tone: 'cyan',
  },
];

export const attackPathPhases = attackPath.map((item) => ({
  phase: item.phase,
  label: item.label,
  title: item.text,
  text: item.text,
  detail: item.label,
  team: item.label,
}));

export const methodology = [
  { step: 'Scope', text: 'Sərhədlər, sistemlər, risklər və təhlükəsiz test qaydaları dəqiqləşdirilir.' },
  { step: 'Assess', text: 'Arxitektura, konfiqurasiya və açıq hücum səthi analiz olunur.' },
  { step: 'Test safely', text: 'Təsdiqlənmiş scope daxilində praktik yoxlamalar aparılır.' },
  { step: 'Report', text: 'Tapıntılar təsir, sübut və prioritet düzəliş addımları ilə təqdim olunur.' },
  { step: 'Harden', text: 'Komanda ilə birlikdə müdafiə və secure development addımları planlaşdırılır.' },
  { step: 'Retest', text: 'Düzəlişlərin effektivliyi yenidən yoxlanılır və növbəti risklər ayrılır.' },
];

export const featuredContent = [
  { title: 'Web Security', icon: LockKeyhole, tone: 'cyan' },
  { title: 'Penetration Testing', icon: Crosshair, tone: 'red' },
  { title: 'Blue Team Defense', icon: ShieldCheck, tone: 'cyan' },
  { title: 'Linux & Terminal', icon: Terminal, tone: 'violet' },
  { title: 'Secure Development', icon: Code2, tone: 'cyan' },
  { title: 'AI Coding Workflow', icon: BrainCircuit, tone: 'violet' },
];

export const socialLinks = [
  { label: 'Security konsultasiya', href: links.contact, icon: ShieldCheck },
  { label: 'YouTube', href: links.youtube, icon: Youtube },
  { label: 'GitHub', href: links.github, icon: Github },
  { label: 'LinkedIn', href: links.linkedin, icon: Linkedin },
  { label: 'Academy', href: links.academy, icon: GraduationCap },
  { label: 'Training', href: '#training', icon: Play },
];

export const securityTools = [
  { label: 'PENTEST', icon: Crosshair },
  { label: 'DEFENSE', icon: ShieldCheck },
  { label: 'AUDIT', icon: Radar },
  { label: 'HARDEN', icon: Wrench },
  { label: 'SECURE DEV', icon: Route },
];

export const youtubePillars = trainingItems;
export const academyTracks = [
  'Security-first öyrənmə yolu',
  'Praktik tapşırıqlar və review düşüncəsi',
  'Secure development və portfolio yönümlü nəticə',
  'AI-assisted workflow və texniki analiz',
];
export const aiWorkflow = [
  { step: 'Analyze', text: 'Tələbi, kod bazasını və təhlükəsizlik riskini düzgün oxu.' },
  { step: 'Implement', text: 'AI köməyi ilə izahlı və nəzarətli dəyişiklik et.' },
  { step: 'Review', text: 'Kod keyfiyyəti, risk və struktur qərarlarını yoxla.' },
  { step: 'Test', text: 'Build, test, manual QA və edge-case yoxlamalarını apar.' },
  { step: 'Fix', text: 'Bug, performance və readability problemlərini düzəlt.' },
];
export const cybersecurityTopics = securityServices.map((service) => service.title);
export const workflowItems = [
  { title: 'Git və GitHub', text: 'Commit, branch, pull request və portfolio hazırlığı.', icon: Github },
  { title: 'Debugging', text: 'Problemi təxminlə yox, sübutla tapmaq və izah etmək.', icon: Wrench },
  { title: 'Secure Architecture', text: 'Komponent, modul və təhlükəsizlik sərhədlərini düzgün qurmaq.', icon: ShieldCheck },
];
export const projectTypes = [
  'Security-aware web mini layihələri',
  'Secure development review tapşırıqları',
  'AI-assisted developer workflow nümunələri',
  'GitHub portfolio üçün təqdim edilə bilən işlər',
];
export const roadmap = methodology.map((item) => ({ title: item.step, text: item.text }));
