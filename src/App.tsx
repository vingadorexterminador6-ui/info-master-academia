import { useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowRight, BookOpen, CalendarDays, CheckCircle2, ChevronRight,
  CirclePlay, Clock3, GraduationCap, LayoutDashboard, Menu, Search,
  ShieldCheck, Sparkles, X, Zap
} from "lucide-react";
import { isSupabaseConfigured } from "./lib/supabase";
import AdminMaster from "./components/AdminMaster";

const courses = [
  { id: 1, title: "Informática Essencial", category: "Tecnologia", level: "Iniciante", lessons: 18, progress: 72, color: "blue", icon: "⌘" },
  { id: 2, title: "Marketing Digital", category: "Negócios", level: "Intermédio", lessons: 24, progress: 35, color: "cyan", icon: "↗" },
  { id: 3, title: "Contabilidade Prática", category: "Gestão", level: "Iniciante", lessons: 20, progress: 0, color: "violet", icon: "▤" }
];

function App() {
  const [active, setActive] = useState("Visão geral");
  const [menuOpen, setMenuOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [selectedCourse, setSelectedCourse] = useState<number | null>(null);
  const filtered = courses.filter(c => c.title.toLowerCase().includes(search.toLowerCase()));

  const nav = [
    { label: "Visão geral", icon: LayoutDashboard },
    { label: "Os meus cursos", icon: BookOpen },
    { label: "Calendário", icon: CalendarDays },
    { label: "Certificados", icon: GraduationCap },
    { label: "Admin Master", icon: ShieldCheck }
  ];

  return (
    <div className="app-shell">
      <aside className={`sidebar ${menuOpen ? "sidebar-open" : ""}`}>
        <div className="brand"><div className="brand-mark"><Zap size={20} fill="currentColor" /></div><div><strong>INFO <span>MASTER</span></strong><small>ACADEMIA DIGITAL</small></div></div>
        <div className="side-label">MENU PRINCIPAL</div>
        <nav>{nav.map(item => { const Icon = item.icon; return <button key={item.label} className={active === item.label ? "nav-item active" : "nav-item"} onClick={() => { setActive(item.label); setMenuOpen(false); }}><Icon size={18} />{item.label}{item.label === "Os meus cursos" && <span className="nav-count">3</span>}</button>; })}</nav>
        <div className="sidebar-bottom"><div className="support-card"><div className="support-icon"><ShieldCheck size={18} /></div><strong>Aprende com confiança</strong><p>O teu progresso é guardado em segurança.</p></div><div className="profile"><div className="avatar">IM</div><div><strong>Estudante</strong><small>Plano gratuito</small></div><button aria-label="Abrir perfil">•••</button></div></div>
      </aside>

      {menuOpen && <button className="mobile-scrim" aria-label="Fechar menu" onClick={() => setMenuOpen(false)} />}
      <main className="main-area">
        <header className="topbar"><button className="mobile-menu" aria-label="Abrir menu" onClick={() => setMenuOpen(true)}><Menu /></button><div className="breadcrumb">Academia <ChevronRight size={14} /> <strong>{active}</strong></div><div className="top-actions"><div className="live-status"><span /> Plataforma online</div><div className="avatar top-avatar">IM</div></div></header>
        <div className="content">{active === "Admin Master" ? <AdminMaster /> : <>
          <motion.section className="welcome-row" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}><div><div className="eyebrow"><Sparkles size={14} /> O TEU FUTURO COMEÇA AQUI</div><h1>Continua a tua <span>evolução.</span></h1><p>Aprende ao teu ritmo. Desenvolve competências. Alcança os teus objectivos.</p></div><div className="date-chip"><CalendarDays size={16} /> Academia • 2026</div></motion.section>

          <section className="hero-card"><div className="hero-glow" /><div className="hero-copy"><div className="hero-tag"><span className="tag-dot" /> ACADEMIA DIGITAL</div><h2>Conhecimento que<br /><em>abre caminhos.</em></h2><p>Uma nova competência pode mudar o teu futuro. Dá hoje o próximo passo.</p><button className="primary-button" onClick={() => { setActive("Os meus cursos"); document.getElementById("courses")?.scrollIntoView({ behavior: "smooth" }); }}>Explorar aprendizagem <ArrowRight size={17} /></button></div><div className="hero-art"><div className="orbit orbit-one" /><div className="orbit orbit-two" /><div className="hero-emblem"><GraduationCap size={68} strokeWidth={1.2} /></div><div className="float-card float-top"><BookOpen size={16} /><span><b>Aprendizagem</b><small>Sem limites</small></span></div><div className="float-card float-bottom"><CheckCircle2 size={17} /><span><b>O teu progresso</b><small>Passo a passo</small></span></div></div></section>

          <section className="stats-grid"><div className="stat-card"><div className="stat-icon blue"><BookOpen size={19} /></div><div><strong>03</strong><span>Cursos disponíveis</span></div><small className="stat-note">Catálogo inicial</small></div><div className="stat-card"><div className="stat-icon cyan"><Clock3 size={19} /></div><div><strong>12h</strong><span>Tempo de aprendizagem</span></div><small className="stat-note">Exemplo demonstrativo</small></div><div className="stat-card"><div className="stat-icon violet"><GraduationCap size={19} /></div><div><strong>01</strong><span>Certificado em preparação</span></div><small className="stat-note">Sujeito a avaliação</small></div></section>

          <section className="section-heading" id="courses"><div><div className="eyebrow">A TUA JORNADA</div><h2>{active === "Os meus cursos" ? "Os meus cursos" : "Continua a aprender"}</h2><p>Escolhe uma formação e avança para o próximo nível.</p></div><label className="search-box"><Search size={17} /><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Pesquisar cursos..." /></label></section>
          <section className="course-grid">{filtered.map((course, index) => <motion.article className="course-card" key={course.id} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * .08 }}><div className={`course-cover ${course.color}`}><span className="course-symbol">{course.icon}</span><span className="course-category">{course.category}</span><div className="cover-orb" /></div><div className="course-body"><div className="course-meta"><span>{course.level}</span><span><CirclePlay size={13} /> {course.lessons} aulas</span></div><h3>{course.title}</h3><div className="progress-label"><span>Progresso</span><b>{course.progress}%</b></div><div className="progress-track"><div style={{ width: `${course.progress}%` }} /></div><button className="course-link" onClick={() => setSelectedCourse(course.id)}>{course.progress ? "Continuar curso" : "Ver formação"} <ArrowRight size={16} /></button></div></motion.article>)}</section>
          {filtered.length === 0 && <div className="empty-state">Não encontrámos cursos com esse nome.</div>}

          <section className="bottom-grid"><div className="schedule-card"><div className="panel-heading"><div><span className="eyebrow">ORGANIZA A TUA ROTINA</span><h3>Próximas aulas</h3></div><CalendarDays size={20} /></div><div className="empty-schedule"><div className="empty-icon"><CalendarDays size={22} /></div><strong>O teu calendário está pronto</strong><p>As aulas agendadas serão apresentadas aqui quando forem publicadas pela administração.</p></div></div><div className="milestone-card"><div className="milestone-icon"><GraduationCap size={23} /></div><span className="eyebrow">O TEU OBJECTIVO</span><h3>Aprender. Praticar. Certificar.</h3><p>Conclui a teoria, realiza os exercícios e alcança a nota mínima nas avaliações para desbloquear o certificado.</p><div className="milestone-foot"><ShieldCheck size={16} /> Certificação baseada no mérito</div></div></section>
          <footer><span>© 2026 INFO MASTER — Academia Digital</span><span className={isSupabaseConfigured ? "connection connected" : "connection"}><i /> {isSupabaseConfigured ? "Supabase configurado" : "Modo demonstração · Supabase por configurar"}</span></footer>
        </div>
      </> }</div>
      </main>
      {selectedCourse !== null && <div className="modal-backdrop" onClick={() => setSelectedCourse(null)}><div className="course-modal" onClick={e => e.stopPropagation()}><button className="modal-close" onClick={() => setSelectedCourse(null)} aria-label="Fechar"><X size={19} /></button><div className="eyebrow">FORMAÇÃO INFO MASTER</div><h2>{courses.find(c => c.id === selectedCourse)?.title}</h2><p>Esta área será ligada ao conteúdo real das aulas, vídeos autorizados, exercícios e avaliações após a configuração da base de dados.</p><div className="notice"><ShieldCheck size={18} /> O avanço entre módulos será validado por critérios académicos.</div><button className="primary-button" onClick={() => setSelectedCourse(null)}>Entendido <ArrowRight size={16} /></button></div></div>}
    </div>
  );
}

export default App;