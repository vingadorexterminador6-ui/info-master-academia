import { useEffect, useState, type FormEvent } from "react";
import { supabase } from "../lib/supabase";
import { Activity, BookOpen, CalendarClock, CreditCard, ShieldAlert, Video } from "lucide-react";

type Summary = { students:number; courses:number; lessons:number; pendingVideos:number; activeSubscriptions:number; expiredSubscriptions:number };

const integrations = [
  { name:"Supabase", detail:"Autenticação e base de dados", configured:true },
  { name:"YouTube Data API", detail:"Pesquisa e metadados de vídeo", configured:false },
  { name:"M-Pesa", detail:"Confirmação de pagamentos", configured:false },
  { name:"e-Mola", detail:"Confirmação de pagamentos", configured:false },
  { name:"Cron Jobs", detail:"Publicação e verificação diária", configured:false }
];

export default function AdminMaster() {
  const [email,setEmail]=useState("");
  const [password,setPassword]=useState("");
  const [session,setSession]=useState<any>(null);
  const [role,setRole]=useState<string|null>(null);
  const [error,setError]=useState("");
  const [summary,setSummary]=useState<Summary|null>(null);
  const [loading,setLoading]=useState(true);

  useEffect(()=> {
    if (!supabase) { setLoading(false); return; }
    supabase.auth.getSession().then(({data})=>setSession(data.session));
    const {data:{subscription}}=supabase.auth.onAuthStateChange((_event,next)=>setSession(next));
    return ()=>subscription.unsubscribe();
  },[]);

  useEffect(()=> {
    let cancelled=false;
    async function load() {
      if (!supabase || !session?.user) { setLoading(false); return; }
      const {data:profile,error:profileError}=await supabase.from("profiles").select("role").eq("id",session.user.id).single();
      if (cancelled) return;
      if (profileError) { setError("Não foi possível validar o perfil de administrador."); setLoading(false); return; }
      setRole(profile?.role ?? "student");
      if (profile?.role !== "admin") { setLoading(false); return; }
      const [students,courses,lessons,videos,active,expired]=await Promise.all([
        supabase.from("profiles").select("id",{count:"exact",head:true}).eq("role","student"),
        supabase.from("courses").select("id",{count:"exact",head:true}),
        supabase.from("courses_modules_lessons").select("id",{count:"exact",head:true}).eq("item_type","lesson"),
        supabase.from("video_recommendations_queue").select("id",{count:"exact",head:true}).eq("status","pending"),
        supabase.from("subscriptions").select("id",{count:"exact",head:true}).eq("status","active").gt("expires_at",new Date().toISOString()),
        supabase.from("subscriptions").select("id",{count:"exact",head:true}).or("status.eq.expired,expires_at.lte."+new Date().toISOString())
      ]);
      if (!cancelled) {
        setSummary({students:students.count??0,courses:courses.count??0,lessons:lessons.count??0,pendingVideos:videos.count??0,activeSubscriptions:active.count??0,expiredSubscriptions:expired.count??0});
        setLoading(false);
      }
    }
    load();
    return ()=>{cancelled=true;};
  },[session]);

  async function signIn(e:FormEvent) {
    e.preventDefault(); setError("");
    if (!supabase) { setError("Configura primeiro VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY."); return; }
    const {error}=await supabase.auth.signInWithPassword({email,password});
    if(error) setError("Credenciais inválidas ou conta ainda não confirmada.");
  }

  if (!supabase) return <section className="admin-panel"><h2>Admin Master</h2><p>O Supabase ainda não está configurado. Liga o projecto para activar autenticação e dados reais.</p></section>;
  if (!session) return <section className="admin-panel"><div className="eyebrow">ÁREA RESTRITA</div><h2>Entrar no Admin Master</h2><p>Autentica-te com uma conta cujo perfil tenha a função <b>admin</b>.</p><form className="admin-login" onSubmit={signIn}><input type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="Email administrativo" required/><input type="password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="Palavra-passe" required/><button className="primary-button">Entrar com segurança</button></form>{error&&<p className="admin-error">{error}</p>}</section>;
  if (loading) return <section className="admin-panel">A validar permissões e a carregar indicadores…</section>;
  if (role !== "admin") return <section className="admin-panel"><ShieldAlert/><h2>Acesso não autorizado</h2><p>Esta conta não tem permissões de administrador.</p><button className="secondary-button" onClick={()=>supabase.auth.signOut()}>Terminar sessão</button></section>;

  const metrics = [
    {label:"Estudantes",value:summary?.students??0,icon:Activity},
    {label:"Cursos",value:summary?.courses??0,icon:BookOpen},
    {label:"Aulas",value:summary?.lessons??0,icon:CalendarClock},
    {label:"Vídeos por rever",value:summary?.pendingVideos??0,icon:Video},
    {label:"Assinaturas activas",value:summary?.activeSubscriptions??0,icon:CreditCard},
    {label:"Assinaturas expiradas",value:summary?.expiredSubscriptions??0,icon:ShieldAlert}
  ];
  return <section className="admin-panel"><div className="admin-heading"><div><div className="eyebrow">CONTROLO DA PLATAFORMA</div><h2>Admin Master</h2><p>Indicadores consultados directamente na base de dados.</p></div><button className="secondary-button" onClick={()=>supabase.auth.signOut()}>Terminar sessão</button></div><div className="admin-metrics">{metrics.map(m=>{const Icon=m.icon;return <article className="admin-metric" key={m.label}><Icon/><strong>{m.value}</strong><span>{m.label}</span></article>})}</div><h3>Estado das integrações</h3><div className="integration-list">{integrations.map(item=><div className="integration-row" key={item.name}><div><b>{item.name}</b><small>{item.detail}</small></div><span className={item.configured?"status-on":"status-off"}>{item.configured?"Configurado":"Aguardando configuração"}</span></div>)}</div><p className="admin-footnote">A presença de credenciais não confirma, por si só, que um gateway esteja operacional. M-Pesa, e-Mola, YouTube e tarefas agendadas só serão marcados como activos após implementação e teste de ponta a ponta.</p></section>;
}
