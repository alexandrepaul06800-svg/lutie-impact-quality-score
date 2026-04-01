import { useState, useMemo, useEffect, useRef } from "react"
import Lottie from "lottie-react"
import "./index.css"
import "./App.css"

function LottieBtn({ href, label }) {
  const [animData, setAnimData] = useState(null)
  const lottieRef = useRef(null)

  useEffect(() => {
    fetch("/lottie-btn.json")
      .then((r) => r.json())
      .then(setAnimData)
      .catch(() => {})
  }, [])

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="btn btn--primary lottie-btn"
      onMouseEnter={() => lottieRef.current?.play()}
      onMouseLeave={() => lottieRef.current?.stop()}
    >
      {animData && (
        <Lottie
          lottieRef={lottieRef}
          animationData={animData}
          autoplay={false}
          loop={true}
          style={{ width: 24, height: 24 }}
        />
      )}
      {label}
    </a>
  )
}

const QS_MULT = {
  1: 4.0, 2: 2.5, 3: 1.67, 4: 1.25, 5: 1.0,
  6: 0.83, 7: 0.71, 8: 0.63, 9: 0.56, 10: 0.50,
}

function getQsLabel(qs) {
  if (qs <= 3) return "Faible"
  if (qs <= 6) return "Moyen"
  if (qs <= 8) return "Bon"
  return "Excellent"
}

function getQsColor(qs) {
  if (qs <= 3) return "#e74c3c"
  if (qs <= 6) return "#e67e22"
  if (qs <= 8) return "#f39c12"
  return "#10b981"
}

function fmt(n, decimals = 0) {
  if (n === null || n === undefined || isNaN(n) || !isFinite(n)) return "—"
  return Number(n).toLocaleString("fr-FR", { maximumFractionDigits: decimals }) + " €"
}

function fmtNum(n, decimals = 0) {
  if (n === null || n === undefined || isNaN(n) || !isFinite(n)) return "—"
  return Number(n).toLocaleString("fr-FR", { maximumFractionDigits: decimals })
}

const COMPONENTS = [
  { id: "annonce", emoji: "📝", label: "Pertinence de l'annonce" },
  { id: "page", emoji: "🖥️", label: "Expérience de la page" },
  { id: "ctr", emoji: "👆", label: "Taux de clic attendu" },
]

const COMPONENT_OPTIONS = [
  { value: "bon", label: "Bon" },
  { value: "moyen", label: "Moyen" },
  { value: "ameliorer", label: "À améliorer" },
]

const COMPONENT_PRIORITY = { ameliorer: 0, moyen: 1, bon: 2 }

export default function App() {
  const [budget, setBudget] = useState("")
  const [cpc, setCpc] = useState("")
  const [qsActuel, setQsActuel] = useState(5)
  const [qsCible, setQsCible] = useState(8)
  const [cpa, setCpa] = useState("")
  const [compScores, setCompScores] = useState({ annonce: null, page: null, ctr: null })

  const qsA = Number(qsActuel)
  const qsC = Number(qsCible)
  const errorQs = qsC <= qsA
  const maxQs = qsA === 10

  const calc = useMemo(() => {
    const b = Number(budget)
    const c = Number(cpc)
    const cpaVal = Number(cpa)

    if (!b || !c || c <= 0) return null

    const ratio = QS_MULT[qsC] / QS_MULT[qsA]
    const CPC_cible = c * ratio
    const clicks_actuels = b / c
    const economie_par_click = c - CPC_cible
    const economie_mensuelle = economie_par_click * clicks_actuels
    const clicks_supplementaires = b / CPC_cible - clicks_actuels

    let conversions_supp = null
    if (cpaVal > 0) {
      const taux_conv = c / cpaVal
      conversions_supp = clicks_supplementaires * taux_conv
    }

    return {
      CPC_actuel: c,
      CPC_cible,
      ratio,
      clicks_actuels,
      economie_par_click,
      economie_mensuelle,
      clicks_supplementaires,
      conversions_supp,
    }
  }, [budget, cpc, cpa, qsA, qsC])

  const hasResults = calc !== null && !errorQs && !maxQs

  // Find the worst component to focus on (kept for backward compat with isFocus highlight)
  const focusComponent = useMemo(() => {
    const answered = COMPONENTS.filter((c) => compScores[c.id] !== null)
    if (answered.length === 0) return null
    return answered.sort(
      (a, b) => COMPONENT_PRIORITY[compScores[a.id]] - COMPONENT_PRIORITY[compScores[b.id]]
    )[0]
  }, [compScores])

  // All components needing improvement, sorted by priority
  const focusComponents = useMemo(() => {
    return COMPONENTS
      .filter(c => compScores[c.id] === "ameliorer" || compScores[c.id] === "moyen")
      .sort((a, b) => COMPONENT_PRIORITY[compScores[a.id]] - COMPONENT_PRIORITY[compScores[b.id]])
  }, [compScores])

  const setComp = (id, val) => setCompScores((prev) => ({ ...prev, [id]: val }))

  return (
    <div className="tool-wrapper">
      <div className="grain-overlay" />
      <div className="tool-container">

        {/* Header */}
        <header className="tool-header">
          <a href="https://lutie.webflow.io" target="_blank" rel="noopener noreferrer">
            <img
              src="https://cdn.prod.website-files.com/68b6be52d4cf251987cb0b82/68b7ba9e3b082f85f53e7e3e_lutie-logo.svg"
              alt="Lutie"
              height="32"
            />
          </a>
        </header>

        {/* Hero */}
        <div className="hero-section">
          <h1 className="hero-title">
            Ton Quality Score de 5 —{" "}
            <span className="highlight">il te coûte combien chaque mois ?</span>
          </h1>
          <p className="hero-subtitle">
            Entre ton budget et ton QS actuel. On calcule les euros que tu brûles en surplus à cause d'un mauvais score.
          </p>
        </div>

        {/* Main layout */}
        <div className="qs-layout">

          {/* Inputs */}
          <div className="card inputs-card">
            <h3 className="card-section-title">Tes paramètres</h3>

            <div className="input-group">
              <label className="input-label">Budget Search mensuel</label>
              <div className="input-with-unit">
                <input
                  type="number"
                  min="0"
                  value={budget}
                  onChange={(e) => setBudget(e.target.value)}
                  placeholder="ex: 5000"
                />
                <span className="unit">€</span>
              </div>
            </div>

            <div className="input-group">
              <label className="input-label">CPC moyen actuel</label>
              <div className="input-with-unit">
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={cpc}
                  onChange={(e) => setCpc(e.target.value)}
                  placeholder="ex: 1.50"
                />
                <span className="unit">€</span>
              </div>
            </div>

            <div className="input-group">
              <label className="input-label">
                QS actuel —{" "}
                <strong style={{ color: getQsColor(qsA) }}>
                  {qsA}/10 ({getQsLabel(qsA)})
                </strong>
              </label>
              <input
                type="range"
                min="1"
                max="10"
                step="1"
                value={qsActuel}
                onChange={(e) => setQsActuel(Number(e.target.value))}
              />
              <div className="slider-bounds">
                <span>1 — Faible</span>
                <span>10 — Excellent</span>
              </div>
              {maxQs && (
                <p className="warning-msg">Ton QS est déjà au maximum !</p>
              )}
            </div>

            <div className="input-group">
              <label className="input-label">
                QS cible —{" "}
                <strong style={{ color: getQsColor(qsC) }}>
                  {qsC}/10 ({getQsLabel(qsC)})
                </strong>
              </label>
              <input
                type="range"
                min="1"
                max="10"
                step="1"
                value={qsCible}
                onChange={(e) => setQsCible(Number(e.target.value))}
              />
              <div className="slider-bounds">
                <span>1 — Faible</span>
                <span>10 — Excellent</span>
              </div>
              {errorQs && !maxQs && (
                <p className="error-msg">Le QS cible doit être supérieur au QS actuel.</p>
              )}
            </div>

            <div className="input-group mb-0">
              <label className="input-label">
                CPA actuel <span className="input-optional">(optionnel)</span>
              </label>
              <div className="input-with-unit">
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={cpa}
                  onChange={(e) => setCpa(e.target.value)}
                  placeholder="ex: 45"
                />
                <span className="unit">€</span>
              </div>
              <span className="input-hint">Pour estimer les conversions supplémentaires</span>
            </div>
          </div>

          {/* Results */}
          <div className="results-col">
            {hasResults ? (
              <>
                {/* AHA MOMENT */}
                <div className="card card--highlight aha-card">
                  <p className="aha-eyebrow">Économie mensuelle estimée</p>
                  <div className="metric-big aha-number">
                    {fmt(calc.economie_mensuelle)}
                  </div>
                  <p className="aha-desc">
                    En passant de QS {qsA} à QS {qsC}, tu économises{" "}
                    <strong>{fmt(calc.economie_mensuelle)}/mois</strong>{" "}
                    à budget égal.
                  </p>
                </div>

                {/* CPC comparison */}
                <div className="card cpc-card">
                  <h4 className="card-mini-title">Comparaison CPC</h4>
                  <div className="cpc-compare">
                    <div className="cpc-item cpc-item--before">
                      <span className="cpc-tag">Actuel (QS {qsA})</span>
                      <span className="cpc-value cpc-value--bad">{fmt(calc.CPC_actuel, 2)}</span>
                    </div>
                    <div className="cpc-arrow">→</div>
                    <div className="cpc-item cpc-item--after">
                      <span className="cpc-tag">Avec QS {qsC}</span>
                      <span className="cpc-value cpc-value--good">{fmt(calc.CPC_cible, 2)}</span>
                    </div>
                  </div>
                </div>

                {/* Metrics grid */}
                <div className="grid-2">
                  <div className="card metric-card">
                    <p className="metric-label">Clics supplémentaires</p>
                    <p className="metric-value">+{fmtNum(calc.clicks_supplementaires)}</p>
                    <p className="metric-sub">clics/mois à budget égal</p>
                  </div>
                  <div className="card metric-card">
                    <p className="metric-label">Économie par clic</p>
                    <p className="metric-value">{fmt(calc.economie_par_click, 2)}</p>
                    <p className="metric-sub">sur {fmtNum(calc.clicks_actuels)} clics/mois</p>
                  </div>
                </div>

                {/* Conversions supplémentaires si CPA renseigné */}
                {calc.conversions_supp !== null && (
                  <div className="card card--alert conversions-card">
                    <p className="metric-label">Conversions supplémentaires estimées</p>
                    <p className="metric-big">+{fmtNum(calc.conversions_supp, 1)}</p>
                    <p className="metric-sub">conversions/mois supplémentaires</p>
                  </div>
                )}

                {/* QS Components */}
                <div className="card">
                  <h4 className="card-mini-title">Sur quoi travailler ton QS ?</h4>
                  <p className="comp-intro">Évalue tes 3 composantes Quality Score pour identifier la priorité.</p>
                  <div className="components-list">
                    {COMPONENTS.map((comp) => {
                      const selected = compScores[comp.id]
                      const isFocus = focusComponent?.id === comp.id && selected === "ameliorer"
                      const isMoyen = focusComponent?.id === comp.id && selected === "moyen" && !COMPONENTS.some(c => compScores[c.id] === "ameliorer")
                      const isHighlighted = isFocus || isMoyen
                      return (
                        <div
                          key={comp.id}
                          className={`comp-card ${isHighlighted ? "comp-card--focus" : ""}`}
                        >
                          <div className="comp-header">
                            <span className="comp-emoji">{comp.emoji}</span>
                            <span className="comp-label">{comp.label}</span>
                            {isHighlighted && (
                              <span className="comp-focus-badge">Priorité #1</span>
                            )}
                          </div>
                          <div className="comp-options">
                            {COMPONENT_OPTIONS.map((opt) => (
                              <button
                                key={opt.value}
                                className={`comp-btn comp-btn--${opt.value} ${selected === opt.value ? "selected" : ""}`}
                                onClick={() => setComp(comp.id, opt.value)}
                              >
                                {opt.label}
                              </button>
                            ))}
                          </div>
                        </div>
                      )
                    })}
                  </div>

                  {focusComponents.length > 0 && focusComponents.map((comp, i) => (
                    <div key={comp.id} className="focus-advice">
                      <strong>#{i + 1} — {comp.emoji} {comp.label}</strong>
                      <p>
                        {comp.id === "annonce" && "Retravaille tes titres et descriptions pour coller davantage aux mots-clés ciblés."}
                        {comp.id === "page" && "Améliore la correspondance entre ta page de destination et tes annonces (message match, vitesse, pertinence)."}
                        {comp.id === "ctr" && "Optimise tes titres d'annonces pour augmenter le taux de clic — teste différentes accroches."}
                      </p>
                    </div>
                  ))}
                </div>

                {/* CTA */}
                <div className="cta-section">
                  <p className="cta-question">
                    Le QS se joue sur les annonces ET sur les pages. C'est exactement ce qu'on optimise.
                  </p>
                  <LottieBtn
                    href="https://lutie.webflow.io/contact"
                    label="Améliorer mon Quality Score →"
                  />
                </div>
              </>
            ) : (
              <div className="card card--neutral empty-state">
                <div className="empty-icon">⚡</div>
                <p>Entre ton budget et ton CPC pour voir ton potentiel d'économies.</p>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <footer className="tool-footer">
          <a href="https://lutie.webflow.io" target="_blank" rel="noopener noreferrer">Lutie</a>
          {" "}— Agence Google Ads &amp; Meta Ads
        </footer>
      </div>
    </div>
  )
}
