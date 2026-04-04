import { useState, useMemo, useRef, useEffect } from 'react'
import axios from 'axios'
import {
  User, MapPin, Smile, Clock, DollarSign, Zap, Calendar,
  ShieldCheck, AlertTriangle, BrainCircuit, Activity, HeartPulse,
  Monitor, Flame, LayoutDashboard, TrendingUp, BarChart3,
  Briefcase, Users, MessageSquare, Send, X, Bot, Sparkles,
  ChevronDown, Minimize2
} from 'lucide-react'
import {
  PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar,
  XAxis, YAxis, Tooltip, RadialBarChart, RadialBar
} from 'recharts'
import './App.css'

// ── Gauge ──────────────────────────────────────────────────────────
const Gauge = ({ value, color }) => {
  const data = [
    { name: 'Value', value },
    { name: 'Remaining', value: 100 - value }
  ]
  return (
    <div className="chart-container">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie data={data} cx="50%" cy="50%" innerRadius={55} outerRadius={75}
            startAngle={180} endAngle={0} paddingAngle={0} dataKey="value" stroke="none">
            <Cell fill={color} />
            <Cell fill="rgba(255,255,255,0.04)" />
          </Pie>
        </PieChart>
      </ResponsiveContainer>
      <div className="chart-label" style={{ color }}>{value}%</div>
    </div>
  )
}

// ── Chatbot ────────────────────────────────────────────────────────
const SYSTEM_PROMPT = `You are an expert HR AI assistant embedded in the AI Workforce Intelligence Platform. 
You help HR managers and team leads understand:
- Employee attrition risk and what drives it
- Burnout prevention strategies
- How to interpret prediction results from this platform
- General HR best practices, workforce analytics, and retention strategies

The platform has two prediction tools:
1. Attrition Analysis: predicts if an employee is likely to leave based on age, income, job satisfaction, work-life balance, overtime, distance from home, and years at company.
2. Burnout Risk: predicts burnout rate based on gender, company type, WFH availability, designation level, resource allocation, and mental fatigue score.

Be concise, practical, and empathetic. Use bullet points when listing strategies. Keep responses under 200 words unless asked for more detail.`

const QUICK_PROMPTS = [
  "What factors most drive attrition?",
  "How do I reduce burnout risk?",
  "Explain the prediction scores",
  "Best retention strategies for high performers",
]

const Chatbot = ({ predictionContext }) => {
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: "Hi! I'm your HR Intelligence Assistant 👋\n\nAsk me anything about workforce analytics, attrition, burnout prevention, or how to interpret your prediction results."
    }
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [apiKey, setApiKey] = useState('')
  const [showKeyInput, setShowKeyInput] = useState(false)
  const bottomRef = useRef(null)
  const inputRef = useRef(null)

  useEffect(() => {
    if (open) bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, open])

  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 300)
  }, [open])

  const sendMessage = async (text) => {
    const userText = text || input.trim()
    if (!userText) return

    const storedKey = apiKey || localStorage.getItem('anthropic_key')
    if (!storedKey) { setShowKeyInput(true); return }

    const newMessages = [...messages, { role: 'user', content: userText }]
    setMessages(newMessages)
    setInput('')
    setLoading(true)

    try {
      const response = await fetch('http://127.0.0.1:8002/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          api_key: storedKey,
          context: predictionContext
            ? `The user just ran a ${predictionContext.type} prediction. Result: ${predictionContext.prediction}, Probability: ${predictionContext.probability}. Recommendations: ${predictionContext.recommendations?.join(', ')}`
            : null,
          messages: newMessages.map(m => ({ role: m.role, content: m.content }))
        })
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.detail || 'API error')
      const reply = data.reply || 'Sorry, I could not generate a response.'
      setMessages(prev => [...prev, { role: 'assistant', content: reply }])
    } catch (err) {
      setMessages(prev => [...prev, { role: 'assistant', content: `⚠️ Error: ${err.message}. Please check your API key.` }])
    } finally {
      setLoading(false)
    }
  }

  const saveKey = (key) => {
    if (!key.trim()) return
    setApiKey(key.trim())
    localStorage.setItem('anthropic_key', key.trim())
    setShowKeyInput(false)
  }

  return (
    <>
      {/* Floating Button */}
      <button className={`chat-fab ${open ? 'fab-active' : ''}`} onClick={() => setOpen(o => !o)}>
        {open ? <X size={22} /> : <MessageSquare size={22} />}
        {!open && <span className="fab-label">HR Assistant</span>}
      </button>

      {/* Chat Window */}
      <div className={`chat-window ${open ? 'chat-open' : ''}`}>
        {/* Header */}
        <div className="chat-header">
          <div className="chat-header-info">
            <div className="chat-avatar"><Bot size={16} /></div>
            <div>
              <div className="chat-title">HR Intelligence Assistant</div>
              <div className="chat-status"><span className="status-dot" />AI Powered · Claude</div>
            </div>
          </div>
          <div className="chat-header-actions">
            <button className="icon-btn" onClick={() => setShowKeyInput(v => !v)} title="API Key">
              <Sparkles size={15} />
            </button>
            <button className="icon-btn" onClick={() => setOpen(false)} title="Close">
              <Minimize2 size={15} />
            </button>
          </div>
        </div>

        {/* API Key Banner */}
        {showKeyInput && (
          <div className="api-key-banner">
            <p>Enter your <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noreferrer">Google Gemini API key</a> to enable the chatbot:</p>
            <div className="key-input-row">
              <input
                type="password"
                placeholder="AIza..."
                defaultValue={apiKey}
                onKeyDown={e => e.key === 'Enter' && saveKey(e.target.value)}
                ref={r => r && (r.dataset.key = r.value)}
                id="api-key-field"
              />
              <button className="btn-save-key" onClick={() => saveKey(document.getElementById('api-key-field').value)}>
                Save
              </button>
            </div>
          </div>
        )}

        {/* Messages */}
        <div className="chat-messages">
          {messages.map((msg, i) => (
            <div key={i} className={`chat-msg ${msg.role}`}>
              {msg.role === 'assistant' && (
                <div className="msg-avatar"><Bot size={12} /></div>
              )}
              <div className="msg-bubble">
                {msg.content.split('\n').map((line, j) => (
                  <span key={j}>{line}{j < msg.content.split('\n').length - 1 && <br />}</span>
                ))}
              </div>
            </div>
          ))}
          {loading && (
            <div className="chat-msg assistant">
              <div className="msg-avatar"><Bot size={12} /></div>
              <div className="msg-bubble typing-indicator">
                <span /><span /><span />
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Quick prompts */}
        {messages.length <= 1 && (
          <div className="quick-prompts">
            {QUICK_PROMPTS.map((q, i) => (
              <button key={i} className="quick-chip" onClick={() => sendMessage(q)}>{q}</button>
            ))}
          </div>
        )}

        {/* Input */}
        <div className="chat-input-bar">
          <input
            ref={inputRef}
            type="text"
            placeholder="Ask about workforce analytics..."
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && !e.shiftKey && sendMessage()}
          />
          <button className="send-btn" onClick={() => sendMessage()} disabled={loading || !input.trim()}>
            <Send size={16} />
          </button>
        </div>
      </div>
    </>
  )
}

// ── Main App ───────────────────────────────────────────────────────
function App() {
  const [activeModel, setActiveModel] = useState('attrition')
  const [formData, setFormData] = useState({
    Age: 32, DistanceFromHome: 5, JobSatisfaction: 3, WorkLifeBalance: 3,
    MonthlyIncome: 5000, OverTime_Yes: 0, YearsAtCompany: 5,
    EnvironmentSatisfaction: 3, JobInvolvement: 3,
    Gender: 'Male', Company_Type: 'Service', WFH_Setup_Available: 'No',
    Designation: 2, Resource_Allocation: 5.0, Mental_Fatigue_Score: 4.5
  })
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const metrics = useMemo(() => {
    if (!result) return null
    const prob = parseFloat(result.probability.replace('%', ''))
    const healthIndex = Math.round(100 - prob)
    let productivity = 0
    if (result.type === 'Attrition') {
      productivity = Math.round((formData.JobSatisfaction / 4) * 50 + (formData.WorkLifeBalance / 4) * 50)
    } else {
      productivity = Math.round(100 - (formData.Mental_Fatigue_Score * 10))
    }
    return { riskLevel: prob, healthIndex, productivity }
  }, [result, formData])

  const handleChange = (e) => {
    const { name, value, type } = e.target
    setFormData({ ...formData, [name]: type === 'number' ? parseFloat(value) : value })
  }

  const runPrediction = async () => {
    setLoading(true); setError(null); setResult(null)
    try {
      if (activeModel === 'attrition') {
        const payload = {
          Age: formData.Age, DistanceFromHome: formData.DistanceFromHome,
          JobSatisfaction: formData.JobSatisfaction, WorkLifeBalance: formData.WorkLifeBalance,
          MonthlyIncome: formData.MonthlyIncome, OverTime_Yes: parseInt(formData.OverTime_Yes),
          YearsAtCompany: formData.YearsAtCompany, EnvironmentSatisfaction: formData.EnvironmentSatisfaction,
          JobInvolvement: formData.JobInvolvement
        }
        const res = await axios.post('http://127.0.0.1:8002/predict-attrition', payload)
        setResult({ type: 'Attrition', ...res.data })
      } else {
        const payload = {
          Gender: formData.Gender, Company_Type: formData.Company_Type,
          WFH_Setup_Available: formData.WFH_Setup_Available, Designation: parseInt(formData.Designation),
          Resource_Allocation: formData.Resource_Allocation, Mental_Fatigue_Score: formData.Mental_Fatigue_Score
        }
        const res = await axios.post('http://127.0.0.1:8002/predict-burnout', payload)
        setResult({ type: 'Burnout', ...res.data })
      }
    } catch {
      setError('Could not reach the backend API. Make sure the backend is running on port 8002.')
    } finally {
      setLoading(false)
    }
  }

  const isHigh = result?.prediction?.includes('High')

  return (
    <div className="app-wrapper">
      {/* Background mesh */}
      <div className="bg-mesh" />

      {/* Header */}
      <header className="app-header">
        <div className="header-inner">
          <div className="brand">
            <div className="brand-icon"><BrainCircuit size={22} /></div>
            <div>
              <h1>Workforce Intelligence</h1>
              <span className="brand-tag">AI-Powered HR Analytics</span>
            </div>
          </div>
          <nav className="tab-nav">
            <button className={`nav-tab ${activeModel === 'attrition' ? 'active' : ''}`}
              onClick={() => { setActiveModel('attrition'); setResult(null); setError(null) }}>
              <LayoutDashboard size={15} />
              Attrition Analysis
            </button>
            <button className={`nav-tab ${activeModel === 'burnout' ? 'active' : ''}`}
              onClick={() => { setActiveModel('burnout'); setResult(null); setError(null) }}>
              <Flame size={15} />
              Burnout Risk
            </button>
          </nav>
        </div>
      </header>

      <main className="main-content">
        {/* Form Panel */}
        <section className="panel form-panel">
          <div className="panel-header">
            <div className="panel-title">
              <User size={18} />
              <span>{activeModel === 'attrition' ? 'Employee Profile' : 'Burnout Assessment'}</span>
            </div>
            <span className="panel-badge">{activeModel === 'attrition' ? 'Attrition' : 'Burnout'} Model</span>
          </div>

          <div className="input-grid">
            {activeModel === 'attrition' ? (
              <>
                <Field icon={<Calendar size={14} />} label="Age" name="Age" type="number" value={formData.Age} onChange={handleChange} />
                <Field icon={<MapPin size={14} />} label="Distance From Home (km)" name="DistanceFromHome" type="number" value={formData.DistanceFromHome} onChange={handleChange} />
                <Field icon={<Smile size={14} />} label="Job Satisfaction (1–4)" name="JobSatisfaction" type="number" min="1" max="4" value={formData.JobSatisfaction} onChange={handleChange} />
                <Field icon={<Activity size={14} />} label="Work-Life Balance (1–4)" name="WorkLifeBalance" type="number" min="1" max="4" value={formData.WorkLifeBalance} onChange={handleChange} />
                <Field icon={<DollarSign size={14} />} label="Monthly Income ($)" name="MonthlyIncome" type="number" value={formData.MonthlyIncome} onChange={handleChange} />
                <Field icon={<Clock size={14} />} label="Years at Company" name="YearsAtCompany" type="number" value={formData.YearsAtCompany} onChange={handleChange} />
                <SelectField icon={<Zap size={14} />} label="Overtime" name="OverTime_Yes" value={formData.OverTime_Yes} onChange={handleChange}
                  options={[{ value: 0, label: 'No' }, { value: 1, label: 'Yes' }]} />
                <Field icon={<ShieldCheck size={14} />} label="Environment Satisfaction (1–4)" name="EnvironmentSatisfaction" type="number" min="1" max="4" value={formData.EnvironmentSatisfaction} onChange={handleChange} />
              </>
            ) : (
              <>
                <SelectField icon={<Users size={14} />} label="Gender" name="Gender" value={formData.Gender} onChange={handleChange}
                  options={[{ value: 'Male', label: 'Male' }, { value: 'Female', label: 'Female' }]} />
                <SelectField icon={<Briefcase size={14} />} label="Company Type" name="Company_Type" value={formData.Company_Type} onChange={handleChange}
                  options={[{ value: 'Service', label: 'Service' }, { value: 'Product', label: 'Product' }]} />
                <SelectField icon={<Monitor size={14} />} label="WFH Setup Available" name="WFH_Setup_Available" value={formData.WFH_Setup_Available} onChange={handleChange}
                  options={[{ value: 'No', label: 'No' }, { value: 'Yes', label: 'Yes' }]} />
                <Field icon={<Zap size={14} />} label="Designation Level (0–5)" name="Designation" type="number" min="0" max="5" value={formData.Designation} onChange={handleChange} />
                <Field icon={<BarChart3 size={14} />} label="Resource Allocation (1–10)" name="Resource_Allocation" type="number" step="0.1" min="1" max="10" value={formData.Resource_Allocation} onChange={handleChange} />
                <Field icon={<Activity size={14} />} label="Mental Fatigue Score (0–10)" name="Mental_Fatigue_Score" type="number" step="0.1" min="0" max="10" value={formData.Mental_Fatigue_Score} onChange={handleChange} />
              </>
            )}
          </div>

          <button className={`run-btn ${loading ? 'loading' : ''}`} onClick={runPrediction} disabled={loading}>
            {loading ? (
              <><span className="spinner" /> Analyzing...</>
            ) : (
              <><BrainCircuit size={17} /> Run {activeModel === 'attrition' ? 'Attrition' : 'Burnout'} Analysis</>
            )}
          </button>
        </section>

        {/* Result Panel */}
        <section className="panel result-panel">
          {error && (
            <div className="error-card">
              <AlertTriangle size={18} />
              <span>{error}</span>
            </div>
          )}

          {!result && !error && !loading && (
            <div className="idle-state">
              <div className="idle-icon"><BrainCircuit size={36} /></div>
              <h3>Ready to Analyze</h3>
              <p>Fill in the employee profile and run the prediction engine to see detailed risk insights.</p>
              <div className="idle-hints">
                <span>Attrition Model</span>
                <span>Burnout Risk Model</span>
                <span>AI Recommendations</span>
              </div>
            </div>
          )}

          {result && (
            <div className={`result-card ${isHigh ? 'high-risk' : 'low-risk'}`}>
              <div className="result-top">
                <div className="result-icon-wrap">
                  {isHigh
                    ? <AlertTriangle size={32} className="icon-high" />
                    : <ShieldCheck size={32} className="icon-low" />}
                </div>
                <div className="result-text">
                  <h3>{result.prediction}</h3>
                  <p className="result-type">{result.type} Prediction · Probability Score</p>
                </div>
                <div className={`prob-badge ${isHigh ? 'badge-high' : 'badge-low'}`}>
                  {result.probability}
                </div>
              </div>

              <div className="recs-box">
                <div className="recs-title"><HeartPulse size={14} /> Recommended Actions</div>
                <ul className="recs-list">
                  {result.recommendations.map((rec, i) => (
                    <li key={i}>{rec}</li>
                  ))}
                </ul>
              </div>

              {metrics && (
                <div className="mini-metrics">
                  <div className="mini-metric">
                    <Gauge value={metrics.riskLevel} color={isHigh ? '#f87171' : '#34d399'} />
                    <span className="mini-label">Risk Score</span>
                  </div>
                  <div className="mini-metric">
                    <div className="health-ring-wrap">
                      <ResponsiveContainer width={110} height={110}>
                        <RadialBarChart innerRadius="72%" outerRadius="100%"
                          data={[{ value: metrics.healthIndex, fill: '#60a5fa' }]}
                          startAngle={90} endAngle={90 - 3.6 * metrics.healthIndex}>
                          <RadialBar minAngle={15} background dataKey="value" />
                        </RadialBarChart>
                      </ResponsiveContainer>
                      <div className="ring-val">{metrics.healthIndex}</div>
                    </div>
                    <span className="mini-label">Health Index</span>
                  </div>
                  <div className="mini-metric">
                    <div className="perf-bar-wrap">
                      <ResponsiveContainer width={80} height={110}>
                        <BarChart data={[{ v: metrics.productivity }]}>
                          <YAxis domain={[0, 100]} hide />
                          <Bar dataKey="v" fill={metrics.productivity > 60 ? '#34d399' : '#f87171'} radius={[6, 6, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                    <span className="mini-label">Productivity {metrics.productivity}%</span>
                  </div>
                </div>
              )}
            </div>
          )}
        </section>
      </main>

      {/* Chatbot */}
      <Chatbot predictionContext={result} />
    </div>
  )
}

// ── Field helpers ──────────────────────────────────────────────────
const Field = ({ icon, label, name, type, min, max, step, value, onChange }) => (
  <div className="field">
    <label className="field-label">{icon}{label}</label>
    <input className="field-input" type={type} name={name} min={min} max={max} step={step} value={value} onChange={onChange} />
  </div>
)

const SelectField = ({ icon, label, name, value, onChange, options }) => (
  <div className="field">
    <label className="field-label">{icon}{label}</label>
    <div className="select-wrap">
      <select className="field-input" name={name} value={value} onChange={onChange}>
        {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
      <ChevronDown size={13} className="select-arrow" />
    </div>
  </div>
)

export default App



