import { useState, useRef, useEffect, useCallback } from "react";

const OPENROUTER_KEY = import.meta.env.VITE_OPENROUTER_API_KEY;
const OPENROUTER_MODEL = "meta-llama/llama-3.3-70b-instruct:free";
const API_URL = "https://openrouter.ai/api/v1/chat/completions";

async function callClaude(system, user) {
  const res = await fetch(API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${OPENROUTER_KEY}`,
    },
    body: JSON.stringify({
      model: OPENROUTER_MODEL,
      max_tokens: 1000,
      messages: [
        { role: "system", content: system },
        { role: "user", content: user },
      ],
    }),
  });
  const data = await res.json();
  return data.choices?.[0]?.message?.content ?? "";
}

function Md({ text }) {
  const html = text
    .replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;")
    .replace(/\*\*(.+?)\*\*/g,"<strong>$1</strong>")
    .replace(/\*(.+?)\*/g,"<em>$1</em>")
    .replace(/^### (.+)$/gm,"<h3>$1</h3>")
    .replace(/^## (.+)$/gm,"<h2>$1</h2>")
    .replace(/^# (.+)$/gm,"<h1>$1</h1>")
    .replace(/^- (.+)$/gm,"<li>$1</li>")
    .replace(/(<li>[\s\S]*?<\/li>)/g, m => `<ul>${m}</ul>`)
    .replace(/\n{2,}/g,"</p><p>").replace(/\n/g,"<br/>");
  return <div className="md" dangerouslySetInnerHTML={{__html:`<p>${html}</p>`}} />;
}

function Spin({ label = "Thinking…" }) {
  return (
    <div style={{display:"flex",alignItems:"center",gap:10,padding:"8px 0",color:"#8896b3",fontSize:14}}>
      <div className="spin-ring" />
      {label && <span>{label}</span>}
    </div>
  );
}

// ── AUTH ──────────────────────────────────────────────────────────
function AuthScreen({ onAuth }) {
  const [mode, setMode] = useState("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [pass, setPass] = useState("");
  const [confirm, setConfirm] = useState("");
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);

  function validate() {
    if (mode === "signup") {
      if (!name.trim()) return "Enter your full name.";
      if (pass.length < 6) return "Password must be at least 6 characters.";
      if (pass !== confirm) return "Passwords don't match.";
    }
    if (!email.includes("@")) return "Enter a valid email.";
    if (mode !== "forgot" && !pass) return "Enter your password.";
    return null;
  }

  async function submit() {
    const e = validate();
    if (e) { setErr(e); return; }
    setErr(""); setLoading(true);
    await new Promise(r => setTimeout(r, 800));
    setLoading(false);
    if (mode === "forgot") { setMode("login"); return; }
    onAuth({ name: name || email.split("@")[0], email, avatar: (name || email)[0].toUpperCase() });
  }

  return (
    <div className="auth-bg">
      <div className="aurora" />
      <div className="auth-card">
        <div className="auth-logo">
          <div className="logo-mark">✦</div>
          <span className="logo-name">Lumina AI</span>
        </div>
        <h1 className="auth-h1">
          {mode === "login" ? "Welcome back" : mode === "signup" ? "Create account" : "Reset password"}
        </h1>
        <p className="auth-sub">
          {mode === "login" ? "Sign in to your study workspace" : mode === "signup" ? "Start learning smarter with AI" : "We'll send a reset link to your email"}
        </p>

        {mode === "login" && (
          <button className="google-btn" onClick={() => onAuth({ name: "Demo User", email: "demo@lumina.ai", avatar: "D" })}>
            <svg width="18" height="18" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
            </svg>
            Continue with Google
          </button>
        )}
        {mode === "login" && <div className="divider"><span>or</span></div>}

        <div className="fields">
          {mode === "signup" && (
            <div className="fg">
              <label className="fl">Full name</label>
              <input className="fi" type="text" placeholder="Jane Doe" value={name} onChange={e => setName(e.target.value)} />
            </div>
          )}
          <div className="fg">
            <label className="fl">Email address</label>
            <input className="fi" type="email" placeholder="you@university.edu" value={email} onChange={e => setEmail(e.target.value)} />
          </div>
          {mode !== "forgot" && (
            <div className="fg">
              <label className="fl" style={{display:"flex",justifyContent:"space-between"}}>
                Password
                {mode === "login" && <button className="link-btn" onClick={() => { setMode("forgot"); setErr(""); }}>Forgot password?</button>}
              </label>
              <div style={{position:"relative"}}>
                <input className="fi" type={showPass ? "text" : "password"} placeholder="••••••••" value={pass}
                  onChange={e => setPass(e.target.value)} onKeyDown={e => e.key==="Enter" && submit()} style={{paddingRight:44}} />
                <button onClick={() => setShowPass(s=>!s)} style={{position:"absolute",right:12,top:"50%",transform:"translateY(-50%)",background:"none",border:"none",cursor:"pointer",fontSize:14,opacity:.6}}>
                  {showPass ? "🙈" : "👁"}
                </button>
              </div>
            </div>
          )}
          {mode === "signup" && (
            <div className="fg">
              <label className="fl">Confirm password</label>
              <input className="fi" type="password" placeholder="••••••••" value={confirm}
                onChange={e => setConfirm(e.target.value)} onKeyDown={e => e.key==="Enter" && submit()} />
            </div>
          )}
        </div>

        {err && <p className="auth-err">⚠ {err}</p>}

        <button className="auth-cta" onClick={submit} disabled={loading}>
          {loading ? <Spin label="" /> : mode === "login" ? "Sign in →" : mode === "signup" ? "Create account →" : "Send reset link →"}
        </button>

        <p className="auth-switch">
          {mode === "login" && <>No account? <button className="link-btn" onClick={() => { setMode("signup"); setErr(""); }}>Sign up free</button></>}
          {mode === "signup" && <>Already have one? <button className="link-btn" onClick={() => { setMode("login"); setErr(""); }}>Sign in</button></>}
          {mode === "forgot" && <>Back to <button className="link-btn" onClick={() => { setMode("login"); setErr(""); }}>sign in</button></>}
        </p>
      </div>
    </div>
  );
}

// ── CHAT ──────────────────────────────────────────────────────────
function ChatTab({ user }) {
  const [msgs, setMsgs] = useState([{ role:"assistant", text:`Hey ${user.name.split(" ")[0]}! 👋 I'm your AI tutor. Ask me anything — concepts, problems, exam tips, or "explain X simply."` }]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const endRef = useRef(null);
  useEffect(() => endRef.current?.scrollIntoView({ behavior:"smooth" }), [msgs]);

  async function send() {
    const q = input.trim(); if (!q || loading) return;
    setInput("");
    const next = [...msgs, { role:"user", text:q }];
    setMsgs(next); setLoading(true);
    try {
      const res = await fetch(API_URL, { method:"POST", headers:{
          "Content-Type":"application/json",
          "Authorization": `Bearer ${OPENROUTER_KEY}`,
        },
        body: JSON.stringify({
          model: OPENROUTER_MODEL,
          max_tokens: 1000,
          messages: [
            { role: "system", content: "You are an expert academic tutor. Be clear, encouraging, and use examples. Format with markdown." },
            ...next.map(m => ({ role: m.role === "assistant" ? "assistant" : "user", content: m.text })),
          ],
        }) });
      const data = await res.json();
      setMsgs(p => [...p, { role:"assistant", text: data.choices?.[0]?.message?.content ?? "Sorry, try again." }]);
    } catch { setMsgs(p => [...p, { role:"assistant", text:"Connection error — please retry." }]); }
    setLoading(false);
  }

  return (
    <div className="chat-shell">
      <div className="chat-feed">
        {msgs.map((m, i) => (
          <div key={i} className={`msg ${m.role}`}>
            <div className="msg-av">{m.role==="assistant" ? "✦" : user.avatar}</div>
            <div className="msg-bub"><Md text={m.text} /></div>
          </div>
        ))}
        {loading && <div className="msg assistant"><div className="msg-av">✦</div><div className="msg-bub"><Spin /></div></div>}
        <div ref={endRef} />
      </div>
      <div className="chat-bar">
        <textarea className="chat-ta" placeholder="Ask anything academic…" value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => { if(e.key==="Enter" && !e.shiftKey){ e.preventDefault(); send(); } }} rows={1} />
        <button className="chat-send" onClick={send} disabled={loading || !input.trim()}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/>
          </svg>
        </button>
      </div>
    </div>
  );
}

// ── SUMMARIZE ─────────────────────────────────────────────────────
function SummarizeTab() {
  const [notes, setNotes] = useState("");
  const [style, setStyle] = useState("concise");
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [fileName, setFileName] = useState("");
  const fileRef = useRef(null);

  function readFile(file) {
    if (!file) return;
    setFileName(file.name);
    const r = new FileReader();
    r.onload = e => setNotes(e.target.result);
    r.readAsText(file);
  }

  const onDrop = useCallback(e => {
    e.preventDefault(); setDragging(false);
    readFile(e.dataTransfer.files[0]);
  }, []);

  async function summarize() {
    if (!notes.trim() || loading) return;
    setLoading(true); setResult("");
    try {
      const text = await callClaude(
        "You are an expert at summarizing academic material. Be clear, accurate. Use markdown with headings and bullets.",
        `Summarize in a ${style} style:\n\n${notes.slice(0,6000)}`
      );
      setResult(text);
    } catch { setResult("⚠️ Error. Try again."); }
    setLoading(false);
  }

  const styles = [
    { id:"concise", icon:"⚡", label:"Concise", desc:"Key points" },
    { id:"detailed", icon:"📖", label:"Detailed", desc:"Full coverage" },
    { id:"bullet-points", icon:"•", label:"Bullets", desc:"Scannable" },
    { id:"executive", icon:"💼", label:"Executive", desc:"Overview" },
  ];

  return (
    <div className="panel">
      <h2 className="panel-h">Notes Summarizer</h2>
      <p className="panel-p">Drag & drop a file or paste your study material to get a smart summary.</p>

      <div className={`dropzone${dragging?" dz-over":""}${fileName?" dz-file":""}`}
        onDragOver={e=>{e.preventDefault();setDragging(true)}} onDragLeave={()=>setDragging(false)}
        onDrop={onDrop} onClick={()=>fileRef.current?.click()}>
        <input ref={fileRef} type="file" accept=".txt,.md,.csv,.json,.html" style={{display:"none"}} onChange={e=>readFile(e.target.files[0])} />
        <div style={{fontSize:28,marginBottom:8}}>{fileName ? "📎" : "☁"}</div>
        <p style={{fontSize:14,fontWeight:600,color:"#f0f4ff",marginBottom:4}}>{fileName || "Drop your file here"}</p>
        <p style={{fontSize:12,color:"#6b7a99"}}>{fileName ? "Loaded · click to replace" : <>or <span style={{color:"#9b82fd"}}>browse</span> · .txt .md .csv .html</>}</p>
      </div>

      <div className="or-row"><span>or paste text</span></div>

      <textarea className="big-ta" placeholder="Paste lecture notes, textbook passages, or any study material…"
        value={notes} onChange={e=>{setNotes(e.target.value);setFileName("");}} rows={6} />

      <div>
        <p style={{fontSize:12,fontWeight:600,color:"#8896b3",marginBottom:8,textTransform:"uppercase",letterSpacing:"0.05em"}}>Summary Style</p>
        <div style={{display:"flex",gap:10,flexWrap:"wrap"}}>
          {styles.map(s => (
            <button key={s.id} className={`chip${style===s.id?" chip-on":""}`} onClick={()=>setStyle(s.id)}>
              <span style={{fontSize:16}}>{s.icon}</span>
              <span style={{fontSize:13,fontWeight:600,color:"#f0f4ff"}}>{s.label}</span>
              <span style={{fontSize:11,color:"#6b7a99"}}>{s.desc}</span>
            </button>
          ))}
        </div>
      </div>

      <button className="cta" onClick={summarize} disabled={loading||!notes.trim()}>
        {loading ? <Spin label="Summarizing…" /> : "Generate Summary →"}
      </button>

      {result && (
        <div className="result-card">
          <div className="rc-head">
            <span className="rc-badge">Summary</span>
            <button className="copy-btn" onClick={()=>navigator.clipboard.writeText(result)}>Copy</button>
          </div>
          <div style={{padding:"16px 20px"}}><Md text={result} /></div>
        </div>
      )}
    </div>
  );
}

// ── QUIZ ──────────────────────────────────────────────────────────
function QuizTab() {
  const [topic, setTopic] = useState("");
  const [numQ, setNumQ] = useState(5);
  const [diff, setDiff] = useState("medium");
  const [quiz, setQuiz] = useState(null);
  const [answers, setAnswers] = useState({});
  const [revealed, setRevealed] = useState(false);
  const [loading, setLoading] = useState(false);

  async function generate() {
    if (!topic.trim()||loading) return;
    setLoading(true); setQuiz(null); setAnswers({}); setRevealed(false);
    try {
      const text = await callClaude(
        "Generate MCQ questions. Respond ONLY with valid JSON array, no markdown, no extra text.",
        `Generate ${numQ} ${diff}-difficulty MCQs about: "${topic}". Return ONLY JSON: [{"question":"...","options":["A) ...","B) ...","C) ...","D) ..."],"answer":"A","explanation":"..."}]`
      );
      setQuiz(JSON.parse(text.replace(/```json|```/g,"").trim()));
    } catch { setQuiz("error"); }
    setLoading(false);
  }

  function score() { return quiz.filter((q,i)=>answers[i]?.[0]===q.answer[0]).length; }

  return (
    <div className="panel">
      <h2 className="panel-h">Quiz Generator</h2>
      <p className="panel-p">Enter a topic and test your knowledge with AI-crafted questions.</p>
      <input className="fi" placeholder="e.g. Photosynthesis, French Revolution, Binary Trees…" value={topic} onChange={e=>setTopic(e.target.value)} />
      <div style={{display:"flex",gap:12,flexWrap:"wrap",alignItems:"flex-end"}}>
        <div><p className="sel-label">Questions</p>
          <select className="sel" value={numQ} onChange={e=>setNumQ(+e.target.value)}>
            {[3,5,7,10].map(n=><option key={n} value={n}>{n}</option>)}
          </select>
        </div>
        <div><p className="sel-label">Difficulty</p>
          <select className="sel" value={diff} onChange={e=>setDiff(e.target.value)}>
            <option value="easy">Easy</option><option value="medium">Medium</option><option value="hard">Hard</option>
          </select>
        </div>
        <button className="cta" style={{marginLeft:"auto"}} onClick={generate} disabled={loading||!topic.trim()}>
          {loading ? "…" : "Generate Quiz →"}
        </button>
      </div>
      {loading && <Spin label="Crafting questions…" />}
      {quiz==="error" && <p style={{color:"#f87171",fontSize:14}}>⚠ Couldn't parse quiz — try again.</p>}
      {Array.isArray(quiz) && (
        <div style={{display:"flex",flexDirection:"column",gap:14}}>
          {quiz.map((q,qi)=>(
            <div key={qi} className="qcard">
              <span className="q-pill">Q{qi+1}</span>
              <p style={{fontSize:15,fontWeight:600,margin:"8px 0 14px",color:"#f0f4ff",lineHeight:1.5}}>{q.question}</p>
              <div style={{display:"flex",flexDirection:"column",gap:8}}>
                {q.options.map((opt,oi)=>{
                  const letter=opt[0], sel=answers[qi]?.[0]===letter, correct=letter===q.answer[0];
                  let cls="opt";
                  if(revealed) cls+=correct?" opt-ok":sel?" opt-no":"";
                  else if(sel) cls+=" opt-sel";
                  return (
                    <button key={oi} className={cls} onClick={()=>!revealed&&setAnswers(a=>({...a,[qi]:opt}))}>
                      <span className="opt-lt">{letter}</span><span>{opt.slice(3)}</span>
                    </button>
                  );
                })}
              </div>
              {revealed && <div className="explanation">💡 {q.explanation}</div>}
            </div>
          ))}
          <div style={{display:"flex",justifyContent:"center",padding:"6px 0"}}>
            {!revealed ? (
              <button className="cta" onClick={()=>setRevealed(true)}>Submit answers →</button>
            ) : (
              <div className="score-banner">
                <span style={{fontSize:32,fontWeight:700,color:"#9b82fd"}}>{score()}/{quiz.length}</span>
                <span style={{fontSize:14,color:"#8896b3"}}>{Math.round(score()/quiz.length*100)}% correct</span>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// ── EXPLAIN ───────────────────────────────────────────────────────
function ExplainTab() {
  const [concept, setConcept] = useState("");
  const [level, setLevel] = useState("high school");
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);

  async function explain() {
    if (!concept.trim()||loading) return;
    setLoading(true); setResult("");
    try {
      const text = await callClaude(
        "You are a brilliant teacher. Explain concepts engagingly with real-world analogies. Use markdown.",
        `Explain "${concept}" for a ${level} student. Include: plain definition, real-world analogy, key points, and a worked example.`
      );
      setResult(text);
    } catch { setResult("⚠ Error. Try again."); }
    setLoading(false);
  }

  return (
    <div className="panel">
      <h2 className="panel-h">Concept Explainer</h2>
      <p className="panel-p">Any concept, broken down simply with analogies — at your exact level.</p>
      <input className="fi" placeholder="e.g. Quantum entanglement, Supply & demand, Recursion…" value={concept} onChange={e=>setConcept(e.target.value)} onKeyDown={e=>e.key==="Enter"&&explain()} />
      <div style={{display:"flex",gap:12,alignItems:"flex-end",flexWrap:"wrap"}}>
        <div><p className="sel-label">Explain for</p>
          <select className="sel" value={level} onChange={e=>setLevel(e.target.value)}>
            {["primary school","middle school","high school","undergraduate","graduate"].map(l=><option key={l} value={l}>{l}</option>)}
          </select>
        </div>
        <button className="cta" style={{marginLeft:"auto"}} onClick={explain} disabled={loading||!concept.trim()}>
          {loading ? "…" : "Explain →"}
        </button>
      </div>
      {loading && <Spin label="Crafting explanation…" />}
      {result && (
        <div className="result-card">
          <div className="rc-head"><span className="rc-badge">Explanation</span><button className="copy-btn" onClick={()=>navigator.clipboard.writeText(result)}>Copy</button></div>
          <div style={{padding:"16px 20px"}}><Md text={result} /></div>
        </div>
      )}
    </div>
  );
}

// ── PLAN ──────────────────────────────────────────────────────────
function PlanTab() {
  const [subject, setSubject] = useState("");
  const [goal, setGoal] = useState("");
  const [days, setDays] = useState(7);
  const [hours, setHours] = useState(2);
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);

  async function generate() {
    if (!subject.trim()||loading) return;
    setLoading(true); setResult("");
    try {
      const text = await callClaude(
        "You are an expert academic coach. Create detailed, actionable study plans. Use markdown tables and lists.",
        `Create a ${days}-day study plan for: "${subject}". Goal: ${goal||"General mastery"}. Daily time: ${hours}h. Include daily topics, activities, and review sessions.`
      );
      setResult(text);
    } catch { setResult("⚠ Error. Try again."); }
    setLoading(false);
  }

  return (
    <div className="panel">
      <h2 className="panel-h">Study Plan Generator</h2>
      <p className="panel-p">Get a tailored, day-by-day schedule built around your goals.</p>
      <input className="fi" placeholder="Subject — e.g. Organic Chemistry, Machine Learning…" value={subject} onChange={e=>setSubject(e.target.value)} />
      <input className="fi" placeholder="Your goal — e.g. Pass finals, Build a project…" value={goal} onChange={e=>setGoal(e.target.value)} />
      <div style={{display:"flex",gap:12,alignItems:"flex-end",flexWrap:"wrap"}}>
        <div><p className="sel-label">Duration</p>
          <select className="sel" value={days} onChange={e=>setDays(+e.target.value)}>
            {[3,5,7,10,14,21,30].map(d=><option key={d} value={d}>{d} days</option>)}
          </select>
        </div>
        <div><p className="sel-label">Hours/day</p>
          <select className="sel" value={hours} onChange={e=>setHours(+e.target.value)}>
            {[1,1.5,2,3,4,5,6].map(h=><option key={h} value={h}>{h}h</option>)}
          </select>
        </div>
        <button className="cta" style={{marginLeft:"auto"}} onClick={generate} disabled={loading||!subject.trim()}>
          {loading ? "…" : "Build Plan →"}
        </button>
      </div>
      {loading && <Spin label="Building your plan…" />}
      {result && (
        <div className="result-card">
          <div className="rc-head"><span className="rc-badge">Study Plan</span><button className="copy-btn" onClick={()=>navigator.clipboard.writeText(result)}>Copy</button></div>
          <div style={{padding:"16px 20px"}}><Md text={result} /></div>
        </div>
      )}
    </div>
  );
}

// ── TABS ──────────────────────────────────────────────────────────
const TABS = [
  { id:"chat", label:"Chat", icon:<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg> },
  { id:"summarize", label:"Summarize", icon:<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg> },
  { id:"quiz", label:"Quiz", icon:<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg> },
  { id:"explain", label:"Explain", icon:<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg> },
  { id:"plan", label:"Plan", icon:<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg> },
];

// ── APP ───────────────────────────────────────────────────────────
export default function App() {
  const [user, setUser] = useState(null);
  const [active, setActive] = useState("chat");
  const [sideOpen, setSideOpen] = useState(true);

  if (!user) return (
    <>
      <Styles />
      <AuthScreen onAuth={setUser} />
    </>
  );

  return (
    <>
      <Styles />
      <div style={{display:"flex",height:"100vh",overflow:"hidden",background:"#080c14"}}>
        {/* Sidebar */}
        <aside style={{width:sideOpen?210:0,flexShrink:0,background:"#0d1220",borderRight:"1px solid rgba(255,255,255,.07)",display:"flex",flexDirection:"column",overflow:"hidden",transition:"width .25s ease"}}>
          <div style={{padding:"18px 14px 14px",borderBottom:"1px solid rgba(255,255,255,.07)",display:"flex",alignItems:"center",gap:10}}>
            <div className="logo-mark" style={{width:28,height:28,fontSize:12}}>✦</div>
            <span style={{fontSize:14,fontWeight:700,color:"#f0f4ff",whiteSpace:"nowrap",letterSpacing:"-.01em"}}>Lumina AI</span>
          </div>
          <nav style={{flex:1,padding:"10px 8px",display:"flex",flexDirection:"column",gap:2}}>
            {TABS.map(t => (
              <button key={t.id} className={`s-tab${active===t.id?" s-on":""}`} onClick={()=>setActive(t.id)}>
                {t.icon}{t.label}
              </button>
            ))}
          </nav>
          <div style={{padding:"10px 8px",borderTop:"1px solid rgba(255,255,255,.07)"}}>
            <div style={{display:"flex",alignItems:"center",gap:9,padding:"8px 10px",marginBottom:4}}>
              <div className="logo-mark" style={{width:28,height:28,fontSize:12,borderRadius:"50%"}}>{user.avatar}</div>
              <div style={{overflow:"hidden"}}>
                <p style={{fontSize:12,fontWeight:600,color:"#f0f4ff",whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{user.name}</p>
                <p style={{fontSize:11,color:"#6b7a99",whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{user.email}</p>
              </div>
            </div>
            <button className="logout-btn" onClick={() => setUser(null)}>
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
              Sign out
            </button>
          </div>
        </aside>

        {/* Main */}
        <div style={{flex:1,display:"flex",flexDirection:"column",overflow:"hidden"}}>
          {/* Topbar */}
          <div style={{height:52,flexShrink:0,borderBottom:"1px solid rgba(255,255,255,.07)",display:"flex",alignItems:"center",gap:14,padding:"0 18px",background:"rgba(8,12,20,.9)"}}>
            <button className="icon-btn" onClick={()=>setSideOpen(s=>!s)}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>
            </button>
            <span style={{fontSize:14,fontWeight:600,color:"#f0f4ff"}}>{TABS.find(t=>t.id===active)?.label}</span>
            <span className="ai-badge">AI Powered</span>
          </div>
          {/* Content */}
          <div style={{flex:1,overflowY:"auto",padding:"24px 24px 60px",scrollbarWidth:"thin",scrollbarColor:"rgba(255,255,255,.08) transparent"}}>
            {active==="chat"      && <ChatTab user={user} />}
            {active==="summarize" && <SummarizeTab />}
            {active==="quiz"      && <QuizTab />}
            {active==="explain"   && <ExplainTab />}
            {active==="plan"      && <PlanTab />}
          </div>
        </div>
      </div>
    </>
  );
}

// ── STYLES ────────────────────────────────────────────────────────
function Styles() {
  return (
    <style>{`
      @import url('https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,300;9..40,400;9..40,500;9..40,600&family=Playfair+Display:wght@700&display=swap');
      *,*::before,*::after{box-sizing:border-box;margin:0;padding:0;}
      html,body,#root{height:100%;}
      body{font-family:'DM Sans',sans-serif;background:#080c14;color:#f0f4ff;-webkit-font-smoothing:antialiased;}

      /* Auth */
      .auth-bg{min-height:100vh;display:flex;align-items:center;justify-content:center;background:#080c14;position:relative;overflow:hidden;padding:20px;}
      .aurora{position:absolute;inset:-40%;background:radial-gradient(ellipse 60% 50% at 25% 40%,rgba(124,92,252,.3) 0%,transparent 60%),radial-gradient(ellipse 50% 60% at 75% 60%,rgba(56,217,245,.2) 0%,transparent 60%);animation:aShift 10s ease-in-out infinite alternate;pointer-events:none;}
      @keyframes aShift{0%{transform:rotate(0) scale(1);}100%{transform:rotate(7deg) scale(1.1);}}
      .auth-card{position:relative;z-index:2;background:rgba(13,18,32,.85);backdrop-filter:blur(24px);border:1px solid rgba(255,255,255,.12);border-radius:20px;padding:36px 32px;width:100%;max-width:400px;box-shadow:0 32px 80px rgba(0,0,0,.6),0 0 60px rgba(124,92,252,.1);}
      .auth-logo{display:flex;align-items:center;gap:10px;margin-bottom:24px;}
      .logo-mark{width:32px;height:32px;border-radius:9px;background:linear-gradient(135deg,#7c5cfc,#38d9f5);display:flex;align-items:center;justify-content:center;font-size:13px;color:#fff;font-weight:700;flex-shrink:0;}
      .logo-name{font-size:15px;font-weight:700;color:#f0f4ff;letter-spacing:-.01em;}
      .auth-h1{font-family:'Playfair Display',serif;font-size:1.7rem;color:#f0f4ff;margin-bottom:6px;}
      .auth-sub{font-size:13.5px;color:#8896b3;margin-bottom:22px;}
      .google-btn{width:100%;display:flex;align-items:center;justify-content:center;gap:10px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.12);color:#f0f4ff;border-radius:10px;padding:11px 16px;font-size:14px;font-weight:500;cursor:pointer;font-family:inherit;transition:background .2s;}
      .google-btn:hover{background:rgba(255,255,255,.1);}
      .divider{display:flex;align-items:center;gap:12px;color:#4b5563;font-size:12px;margin:18px 0;}
      .divider::before,.divider::after{content:"";flex:1;height:1px;background:rgba(255,255,255,.08);}
      .fields{display:flex;flex-direction:column;gap:13px;}
      .fg{display:flex;flex-direction:column;gap:5px;}
      .fl{font-size:12px;font-weight:500;color:#8896b3;}
      .fi{width:100%;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.1);color:#f0f4ff;border-radius:10px;padding:11px 14px;font-size:14px;font-family:'DM Sans',sans-serif;outline:none;transition:border-color .2s,box-shadow .2s;}
      .fi::placeholder{color:#4b5a72;}
      .fi:focus{border-color:#7c5cfc;box-shadow:0 0 0 3px rgba(124,92,252,.15);}
      .link-btn{background:none;border:none;cursor:pointer;color:#9b82fd;font-size:12px;font-family:inherit;font-weight:500;padding:0;transition:color .15s;}
      .link-btn:hover{color:#38d9f5;}
      .auth-err{margin-top:10px;font-size:13px;color:#f87171;background:rgba(248,113,113,.08);border:1px solid rgba(248,113,113,.2);border-radius:8px;padding:8px 12px;}
      .auth-cta{margin-top:16px;width:100%;background:linear-gradient(135deg,#7c5cfc,#5a3ee8);color:#fff;border:none;border-radius:10px;padding:12px;font-size:14px;font-weight:600;cursor:pointer;font-family:inherit;display:flex;align-items:center;justify-content:center;gap:8px;transition:filter .2s;box-shadow:0 4px 16px rgba(124,92,252,.4);}
      .auth-cta:hover:not(:disabled){filter:brightness(1.12);}
      .auth-cta:disabled{opacity:.6;cursor:not-allowed;}
      .auth-switch{margin-top:16px;text-align:center;font-size:13px;color:#6b7a99;}

      /* Sidebar */
      .s-tab{display:flex;align-items:center;gap:9px;width:100%;padding:9px 11px;border-radius:8px;background:none;border:none;cursor:pointer;color:#6b7a99;font-size:13.5px;font-weight:500;font-family:inherit;white-space:nowrap;transition:background .15s,color .15s;text-align:left;}
      .s-tab:hover{background:rgba(255,255,255,.05);color:#f0f4ff;}
      .s-on{background:rgba(124,92,252,.15)!important;color:#9b82fd!important;}
      .logout-btn{display:flex;align-items:center;gap:8px;width:100%;padding:8px 10px;border-radius:8px;background:none;border:none;cursor:pointer;color:#6b7a99;font-size:13px;font-family:inherit;transition:background .15s,color .15s;}
      .logout-btn:hover{background:rgba(248,113,113,.1);color:#f87171;}
      .icon-btn{width:32px;height:32px;border-radius:8px;background:none;border:none;cursor:pointer;color:#6b7a99;display:flex;align-items:center;justify-content:center;transition:background .15s,color .15s;}
      .icon-btn:hover{background:rgba(255,255,255,.07);color:#f0f4ff;}
      .ai-badge{margin-left:auto;background:rgba(124,92,252,.15);border:1px solid rgba(124,92,252,.3);color:#9b82fd;font-size:11px;font-weight:600;padding:3px 10px;border-radius:20px;letter-spacing:.04em;}

      /* Tools */
      .panel{max-width:740px;display:flex;flex-direction:column;gap:16px;}
      .panel-h{font-family:'Playfair Display',serif;font-size:1.5rem;background:linear-gradient(90deg,#f0f4ff,#9b82fd);-webkit-background-clip:text;-webkit-text-fill-color:transparent;background-clip:text;}
      .panel-p{font-size:13.5px;color:#6b7a99;line-height:1.55;}
      .sel-label{font-size:11px;font-weight:600;color:#6b7a99;text-transform:uppercase;letter-spacing:.05em;margin-bottom:5px;}
      .sel{background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.1);color:#f0f4ff;border-radius:9px;padding:10px 12px;font-size:13.5px;font-family:inherit;cursor:pointer;outline:none;}
      .sel:focus{border-color:#7c5cfc;}
      .sel option{background:#121929;}
      .big-ta{width:100%;background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.1);color:#f0f4ff;border-radius:12px;padding:12px 15px;font-size:14px;font-family:'DM Sans',sans-serif;resize:vertical;outline:none;transition:border-color .2s,box-shadow .2s;}
      .big-ta::placeholder{color:#4b5a72;}
      .big-ta:focus{border-color:#7c5cfc;box-shadow:0 0 0 3px rgba(124,92,252,.12);}

      /* Drop zone */
      .dropzone{border:1.5px dashed rgba(124,92,252,.4);border-radius:12px;padding:26px 20px;text-align:center;cursor:pointer;background:rgba(124,92,252,.04);transition:background .2s,border-color .2s;}
      .dropzone:hover{background:rgba(124,92,252,.08);border-color:rgba(124,92,252,.6);}
      .dz-over{background:rgba(124,92,252,.14)!important;border-color:#7c5cfc!important;}
      .dz-file{border-color:rgba(56,217,245,.5)!important;background:rgba(56,217,245,.05)!important;border-style:solid!important;}
      .or-row{display:flex;align-items:center;gap:12px;color:#4b5563;font-size:12px;}
      .or-row::before,.or-row::after{content:"";flex:1;height:1px;background:rgba(255,255,255,.07);}

      /* Chips */
      .chip{display:flex;flex-direction:column;align-items:center;gap:2px;padding:10px 14px;border-radius:9px;background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.09);cursor:pointer;transition:all .15s;min-width:82px;font-family:inherit;}
      .chip:hover{border-color:rgba(124,92,252,.4);background:rgba(124,92,252,.06);}
      .chip-on{border-color:#7c5cfc!important;background:rgba(124,92,252,.15)!important;box-shadow:0 0 0 1px rgba(124,92,252,.3);}

      /* CTA */
      .cta{background:linear-gradient(135deg,#7c5cfc,#5a3ee8);color:#fff;border:none;border-radius:10px;padding:12px 22px;font-size:14px;font-weight:600;cursor:pointer;font-family:inherit;display:flex;align-items:center;gap:8px;transition:filter .2s,transform .1s;box-shadow:0 4px 14px rgba(124,92,252,.35);}
      .cta:hover:not(:disabled){filter:brightness(1.12);}
      .cta:active:not(:disabled){transform:scale(.97);}
      .cta:disabled{opacity:.5;cursor:not-allowed;}

      /* Result */
      .result-card{background:#131c30;border:1px solid rgba(255,255,255,.1);border-radius:12px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,.3);}
      .rc-head{display:flex;align-items:center;justify-content:space-between;padding:11px 16px;border-bottom:1px solid rgba(255,255,255,.07);background:rgba(255,255,255,.02);}
      .rc-badge{font-size:11px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:#9b82fd;background:rgba(124,92,252,.15);padding:3px 10px;border-radius:20px;}
      .copy-btn{background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.1);color:#8896b3;border-radius:7px;padding:5px 12px;font-size:12px;font-weight:500;cursor:pointer;font-family:inherit;transition:background .15s,color .15s;}
      .copy-btn:hover{background:rgba(255,255,255,.1);color:#f0f4ff;}

      /* Markdown */
      .md p{font-size:13.5px;line-height:1.75;color:rgba(240,244,255,.82);margin-bottom:9px;}
      .md h1{font-family:'Playfair Display',serif;font-size:1.15rem;color:#f0f4ff;margin:14px 0 7px;}
      .md h2{font-size:15px;font-weight:600;color:#9b82fd;margin:12px 0 5px;}
      .md h3{font-size:13.5px;font-weight:600;color:#7eeaf9;margin:9px 0 4px;}
      .md ul{padding-left:18px;margin:7px 0;}
      .md li{font-size:13.5px;line-height:1.65;color:rgba(240,244,255,.78);margin-bottom:4px;}
      .md strong{font-weight:700;color:#f0f4ff;}
      .md em{color:#7eeaf9;font-style:italic;}

      /* Spin */
      .spin-ring{width:17px;height:17px;border-radius:50%;border:2px solid rgba(124,92,252,.2);border-top-color:#7c5cfc;animation:spin .7s linear infinite;flex-shrink:0;}
      @keyframes spin{to{transform:rotate(360deg);}}

      /* Chat */
      .chat-shell{display:flex;flex-direction:column;background:#131c30;border:1px solid rgba(255,255,255,.1);border-radius:14px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,.3);max-width:740px;height:calc(100vh - 120px);}
      .chat-feed{flex:1;overflow-y:auto;padding:18px 16px;display:flex;flex-direction:column;gap:14px;scrollbar-width:thin;scrollbar-color:rgba(255,255,255,.07) transparent;}
      .msg{display:flex;gap:10px;align-items:flex-start;max-width:88%;}
      .msg.user{align-self:flex-end;flex-direction:row-reverse;}
      .msg-av{width:28px;height:28px;border-radius:50%;flex-shrink:0;background:linear-gradient(135deg,#7c5cfc,#38d9f5);display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:700;color:#fff;margin-top:2px;}
      .msg.user .msg-av{background:linear-gradient(135deg,#2d3a58,#3a4a70);}
      .msg-bub{background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.08);border-radius:14px 14px 14px 4px;padding:11px 14px;font-size:13.5px;line-height:1.65;}
      .msg.user .msg-bub{background:rgba(124,92,252,.18);border-color:rgba(124,92,252,.25);border-radius:14px 14px 4px 14px;}
      .chat-bar{display:flex;gap:10px;padding:12px 14px;border-top:1px solid rgba(255,255,255,.07);background:rgba(255,255,255,.02);align-items:flex-end;}
      .chat-ta{flex:1;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.1);color:#f0f4ff;border-radius:10px;padding:10px 13px;font-size:13.5px;font-family:'DM Sans',sans-serif;resize:none;outline:none;max-height:90px;overflow-y:auto;transition:border-color .2s;}
      .chat-ta::placeholder{color:#4b5a72;}
      .chat-ta:focus{border-color:#7c5cfc;}
      .chat-send{width:38px;height:38px;border-radius:10px;flex-shrink:0;background:linear-gradient(135deg,#7c5cfc,#5a3ee8);border:none;cursor:pointer;color:#fff;display:flex;align-items:center;justify-content:center;transition:filter .2s;box-shadow:0 2px 10px rgba(124,92,252,.4);}
      .chat-send:hover:not(:disabled){filter:brightness(1.15);}
      .chat-send:disabled{opacity:.4;cursor:not-allowed;}

      /* Quiz */
      .qcard{background:#131c30;border:1px solid rgba(255,255,255,.09);border-radius:12px;padding:18px;}
      .q-pill{display:inline-block;font-size:11px;font-weight:700;letter-spacing:.07em;text-transform:uppercase;color:#9b82fd;background:rgba(124,92,252,.15);border-radius:20px;padding:2px 10px;margin-bottom:8px;}
      .opt{display:flex;align-items:center;gap:10px;text-align:left;padding:9px 13px;background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.08);border-radius:8px;font-size:13.5px;color:rgba(240,244,255,.8);cursor:pointer;font-family:inherit;transition:background .15s,border-color .15s;}
      .opt:hover{background:rgba(124,92,252,.1);border-color:rgba(124,92,252,.3);}
      .opt-sel{background:rgba(124,92,252,.18)!important;border-color:#7c5cfc!important;color:#f0f4ff!important;}
      .opt-ok{background:rgba(52,211,153,.12)!important;border-color:#34d399!important;color:#a7f3d0!important;}
      .opt-no{background:rgba(248,113,113,.1)!important;border-color:#f87171!important;color:#fca5a5!important;}
      .opt-lt{width:21px;height:21px;border-radius:50%;flex-shrink:0;background:rgba(255,255,255,.08);display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:700;color:#6b7a99;}
      .explanation{margin-top:11px;padding:9px 13px;font-size:13px;line-height:1.55;background:rgba(251,191,36,.06);border:1px solid rgba(251,191,36,.2);border-radius:8px;color:#fde68a;}
      .score-banner{display:flex;flex-direction:column;align-items:center;gap:4px;background:rgba(124,92,252,.12);border:1px solid rgba(124,92,252,.3);border-radius:12px;padding:16px 40px;text-align:center;}
    `}</style>
  );
}