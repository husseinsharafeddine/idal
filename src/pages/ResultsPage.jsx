import { useState } from 'react'
import ZoneMap from '../components/ZoneMap'
import { getSectorCategoryOptions } from '../data/formOptions'
import { formatCurrency } from '../utils/eligibilityEngine'

const DISCLAIMER =
  "This result is indicative and based only on the information entered. Final eligibility and incentive granting remain subject to IDAL's assessment, required documentation, applicable legal criteria, and formal approvals."

const PDC_INCENTIVE_GROUPS = [
  {
    category: 'Tax incentives',
    items: [
      'Corporate income tax exemption for up to 10 years.',
      'Project dividend tax exemption for up to 10 years.',
    ],
  },
  {
    category: 'Permit and labor facilitation',
    items: [
      'Work permits of all categories, subject to applicable labor conditions.',
      'Up to 50% reduction on work and residence permit fees.',
    ],
  },
  {
    category: 'Land and construction fee incentives',
    items: [
      'Up to 50% reduction on construction permit fees.',
      'Land registration-related fee exemptions, subject to applicable implementation conditions.',
    ],
  },
  {
    category: 'Corporate/legal facilitation',
    items: [
      'Board composition exemption for eligible joint-stock companies.',
    ],
  },
]

const IPZ_INCENTIVE_GROUPS_BY_ZONE = {
  A: [
    {
      category: 'Tax incentives',
      items: [
        'Two-year corporate income tax exemption if Beirut Stock Exchange listing conditions are met.',
      ],
    },
    {
      category: 'Permit and labor facilitation',
      items: [
        'Work permits for all categories, subject to applicable labor conditions.',
      ],
    },
  ],
  B: [
    {
      category: 'Tax incentives',
      items: [
        '50% reduction on corporate income tax and taxes on project dividends for five years.',
        'Two-year corporate income tax exemption if Beirut Stock Exchange listing conditions are met.',
      ],
    },
    {
      category: 'Permit and labor facilitation',
      items: [
        'Work permits for all categories, subject to applicable labor conditions.',
      ],
    },
  ],
  C: [
    {
      category: 'Tax incentives',
      items: [
        'Full corporate income tax and project dividend tax exemption for ten years.',
        'Two-year corporate income tax exemption if Beirut Stock Exchange listing conditions are met.',
      ],
    },
    {
      category: 'Permit and labor facilitation',
      items: [
        'Work permits for all categories, subject to applicable labor conditions.',
      ],
    },
  ],
}

const BOTH_VIEWS = {
  compare: 'Compare',
  pdc: 'PDC',
  ipz: 'IPZ',
}

function formatJobs(value) {
  if (value === undefined) {
    return 'Unavailable'
  }

  if (value === null) {
    return 'Not applicable'
  }

  return `${Number(value).toLocaleString('en-US')} jobs`
}

function formatMet(value) {
  return value ? 'Met' : 'Not met'
}

function formatInputCurrency(value) {
  return value === undefined ? 'Not provided' : formatCurrency(value)
}

function formatRequiredCurrency(value) {
  return value === undefined ? 'Unavailable' : formatCurrency(value)
}

function formatInputJobs(value) {
  return value === undefined ? 'Not provided' : formatJobs(value)
}

function formatProjectSummaryCurrency(value) {
  return value === undefined || value === null || value === ''
    ? 'Not provided'
    : formatCurrency(value)
}

function getProjectCategoryLabel(input) {
  if (!input?.projectCategory || !input?.sector) {
    return null
  }

  return (
    getSectorCategoryOptions(input.sector).find(
      (category) => category.id === input.projectCategory,
    )?.label ?? input.projectCategory
  )
}

function getResultZone(result) {
  return result?.ipz?.zone ?? result?.input?.finalIpzZone ?? null
}

function ProjectSummaryChips({ result }) {
  const input = result.input ?? {}
  const zone = getResultZone(result)
  const categoryLabel = getProjectCategoryLabel(input)
  const location = [
    input.selectedMunicipalityName ?? input.municipalityName,
    input.selectedCaza ?? input.caza,
    input.selectedGovernorate ?? input.governorate,
  ]
    .filter(Boolean)
    .join(', ')

  return (
    <div className="summary-chips" aria-label="Project summary">
      <span>Sector: {input.sector || 'Not provided'}</span>
      {categoryLabel ? <span>Project type: {categoryLabel}</span> : null}
      {location ? <span>Location: {location}</span> : null}
      {zone ? <span>Zone: {`Zone ${zone}`}</span> : null}
      <span>Investment: {formatProjectSummaryCurrency(input.investmentValue)}</span>
      <span>
        Jobs: {input.jobsCreated ? Number(input.jobsCreated).toLocaleString('en-US') : 'Not provided'}
      </span>
    </div>
  )
}

function ResultBanner({ title, children, result }) {
  return (
    <div className="result-banner">
      <div>
        <span className="section-kicker">Indicative result</span>
        <h1>{title}</h1>
        <p>{children}</p>
      </div>
      {result ? <ProjectSummaryChips result={result} /> : null}
    </div>
  )
}

function DisclaimerBox() {
  return <p className="disclaimer disclaimer-wide">{DISCLAIMER}</p>
}

function IncentiveItem({ children }) {
  return <li>{children}</li>
}

function IncentiveGroup({ group }) {
  return (
    <article className="incentive-group">
      <h3>{group.category}</h3>
      <ul className="incentive-list">
        {group.items.map((item) => (
          <IncentiveItem key={item}>{item}</IncentiveItem>
        ))}
      </ul>
    </article>
  )
}

function IncentivePackage({ title, groups, zone }) {
  return (
    <section className="result-section" aria-label={title}>
      <div className="incentive-package-heading">
        <h2>Potential incentive package</h2>
        <h2>{title}</h2>
        {zone ? <strong>Indicative zone: Zone {zone}</strong> : null}
      </div>
      <div className="incentive-group-grid">
        {groups.map((group) => (
          <IncentiveGroup group={group} key={group.category} />
        ))}
      </div>
    </section>
  )
}

function PdcIncentives() {
  return (
    <IncentivePackage
      groups={PDC_INCENTIVE_GROUPS}
      title="Package Deal Contract incentives"
    />
  )
}

function IpzIncentives({ zone }) {
  return (
    <IncentivePackage
      groups={IPZ_INCENTIVE_GROUPS_BY_ZONE[zone] ?? []}
      title={`Investment Project by Zone incentives${zone ? ` - Zone ${zone}` : ''}`}
      zone={zone}
    />
  )
}

function ThresholdRow({ requirement, required, userInput }) {
  return (
    <div className="threshold-row">
      <span>{requirement}</span>
      <span>{required}</span>
      <span>{userInput}</span>
    </div>
  )
}

function ThresholdExplanation({ result, title, rows }) {
  return (
    <section className="threshold-summary" aria-label={title}>
      <div className="section-heading">
        <span className="section-kicker">Eligibility basis</span>
        <h2>{title}</h2>
      </div>
      <div className="threshold-table">
        <div className="threshold-row threshold-row-header">
          <span>Requirement</span>
          <span>Required</span>
          <span>Your input</span>
        </div>
        {rows.map((row) => (
          <ThresholdRow {...row} key={row.requirement} />
        ))}
      </div>
      {result.requiresDetailedAssessment ? (
        <p className="empty-summary">{result.detailedAssessmentReason}</p>
      ) : null}
      {result.reason ? <p className="empty-summary">Reason: {result.reason}</p> : null}
    </section>
  )
}

function PdcThresholdExplanation({ result }) {
  const rows = [
    {
      requirement: 'Sector',
      required: 'Sector-specific PDC threshold',
      userInput: result.sector ?? 'Not provided',
      status: 'Informational',
    },
    {
      requirement: 'Investment value',
      required: formatRequiredCurrency(result.requiredInvestment),
      userInput: formatInputCurrency(result.userInvestment),
      status: formatMet(result.investmentMet),
    },
    {
      requirement: 'Jobs created',
      required: formatJobs(result.requiredJobs),
      userInput: formatInputJobs(result.userJobs),
      status: formatMet(result.jobsMet),
    },
  ]

  return (
    <ThresholdExplanation
      result={result}
      rows={rows}
      title="PDC eligibility basis"
    />
  )
}

function IpzThresholdExplanation({ result }) {
  const rows = [
    {
      requirement: 'Sector',
      required: 'Sector and zone-specific IPZ threshold',
      userInput: result.sector ?? 'Not provided',
      status: 'Informational',
    },
    {
      requirement: 'Indicative zone',
      required: 'Zone-based threshold',
      userInput: result.zone ? `Zone ${result.zone}` : 'Not provided',
      status: 'Informational',
    },
    {
      requirement: 'Investment value',
      required: formatRequiredCurrency(result.requiredInvestment),
      userInput: formatInputCurrency(result.userInvestment),
      status: formatMet(result.investmentMet),
    },
  ]

  if (result.requiredJobs !== null || result.jobsMet === false) {
    rows.push({
      requirement: 'Jobs created',
      required: formatJobs(result.requiredJobs),
      userInput: formatInputJobs(result.userJobs),
      status: formatMet(result.jobsMet),
    })
  }

  return (
    <ThresholdExplanation
      result={result}
      rows={rows}
      title="IPZ eligibility basis"
    />
  )
}

function SchemeToggle({ activeView, onChange }) {
  return (
    <div className="scheme-toggle" aria-label="Select result view">
      {Object.entries(BOTH_VIEWS).map(([view, label]) => (
        <button
          className={activeView === view ? 'active' : ''}
          key={view}
          type="button"
          onClick={() => onChange(view)}
        >
          {label}
        </button>
      ))}
    </div>
  )
}

function ComparisonCard({ title, subtitle, groups, zone }) {
  const isPdc = title.includes('PDC')
  const basis = isPdc
    ? ['Sector', 'Investment value', 'Jobs created']
    : ['Sector', 'Investment value', 'Geographic zone']
  const bestSuitedFor = isPdc
    ? 'Large-scale or high-employment projects seeking a broader package.'
    : 'Projects whose location and zone support make IPZ incentives relevant.'
  const userNote = isPdc
    ? 'Your project meets the PDC basis entered in this tool.'
    : `Your selected location appears to fall under Zone ${zone ?? '-'}.`

  return (
    <article className="comparison-card">
      <div className="comparison-card-header">
        <h2>{title}</h2>
        <p>{subtitle}</p>
        <strong>Best suited for: {bestSuitedFor}</strong>
      </div>
      <div className="comparison-block comparison-incentives">
        <h3>Potential incentives</h3>
        <div className="comparison-incentive-groups">
          {groups.map((group) => (
            <div className="comparison-incentive-group" key={group.category}>
              <strong>{group.category}</strong>
              <ul>
                {group.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
      <div className="comparison-block">
        <h3>Assessment basis</h3>
        <ul>
          {basis.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </div>
      <p className="comparison-note">{userNote}</p>
    </article>
  )
}

function PdcContent({ result }) {
  return (
    <>
      <PdcIncentives />
      <PdcThresholdExplanation result={result.pdc} />
    </>
  )
}

function IpzContent({ result, input }) {
  const zone = result.ipz.zone

  return (
    <>
      <IpzIncentives zone={zone} />
      <div className="ipz-report-grid">
        <ZoneMap
          zone={zone}
          governorate={input?.selectedGovernorate ?? input?.governorate}
          caza={input?.selectedCaza ?? input?.caza}
          municipality={input?.selectedMunicipality ?? input?.municipality}
          municipalityName={
            input?.selectedMunicipalityName ?? input?.municipalityName
          }
        />
        <IpzThresholdExplanation result={result.ipz} />
      </div>
    </>
  )
}

function CompareContent({ result }) {
  const zone = result.ipz.zone

  return (
    <>
      <section className="comparison-intro" aria-label="Pathway comparison">
        <span className="section-kicker">Pathway comparison</span>
        <h2>Compare applicable pathways</h2>
        <p>
          Both pathways may apply based on the information entered. The
          comparison below summarizes how each pathway is assessed and what type
          of support it provides.
        </p>
      </section>
      <section className="comparison-grid" aria-label="Incentive comparison">
        <ComparisonCard
          title="Package Deal Contract (PDC)"
          subtitle="Based on sector, investment value, and jobs created."
          groups={PDC_INCENTIVE_GROUPS}
        />
        <ComparisonCard
          title="Investment Project by Zone (IPZ)"
          subtitle="Based on sector, investment value, and geographic zone."
          zone={zone}
          groups={IPZ_INCENTIVE_GROUPS_BY_ZONE[zone] ?? []}
        />
      </section>
      <section className="result-section interpret-section">
        <span className="section-kicker">How to interpret this result</span>
        <h2>Use this as an indicative pathway comparison</h2>
        <p>
          The comparison is intended to help frame the incentive discussion. It
          does not replace IDAL's assessment, documentation review, or formal
          approval process.
        </p>
      </section>
    </>
  )
}

function NeitherContent({ result }) {
  return (
    <>
      <section className="thresholds-checked" aria-label="Thresholds checked">
        <h2>Thresholds checked</h2>
        <div className="result-detail-grid threshold-comparison">
          <IpzThresholdExplanation result={result.ipz} />
          <PdcThresholdExplanation result={result.pdc} />
        </div>
      </section>
      <section className="result-section">
        <div className="section-heading">
          <span className="section-kicker">What to review</span>
          <h2>Suggested next steps</h2>
        </div>
        <div className="next-step-grid">
          <article>Review investment value.</article>
          <article>Review expected job creation.</article>
          <article>Confirm project sector.</article>
          <article>Confirm location and zone with IDAL.</article>
        </div>
      </section>
    </>
  )
}

function ResultsPage({ eligibilityResult, onBack, onStartOver }) {
  const [activeBothView, setActiveBothView] = useState(BOTH_VIEWS.compare.toLowerCase())
  const classification = eligibilityResult?.classification
  const input = eligibilityResult?.input

  if (!eligibilityResult) {
    return (
      <main className="page">
        <section className="results-panel" aria-label="Eligibility result">
          <p className="empty-summary">
            No submitted eligibility result is available yet. Return to the form
            to enter project details.
          </p>
        </section>
        <ResultActions onBack={onBack} onStartOver={onStartOver} />
      </main>
    )
  }

  return (
    <main className="page">
      <div className="page-container results-layout">
        <div className="results-toolbar">
          <div>
            <span className="section-kicker">Advisory output</span>
            <h1 id="results-title">Indicative eligibility result</h1>
          </div>
          <ResultActions onBack={onBack} onStartOver={onStartOver} />
        </div>

      <section className="results-panel" aria-label="Eligibility result" aria-labelledby="results-title">
        {classification === 'PDC_ONLY' ? (
          <>
            <ResultBanner
              result={eligibilityResult}
              title="Your project appears eligible for the Package Deal Contract."
            >
              Based on your sector, investment value, and expected job creation,
              your project appears aligned with the PDC pathway.
            </ResultBanner>
            <PdcContent result={eligibilityResult} />
          </>
        ) : null}

        {classification === 'IPZ_ONLY' ? (
          <>
            <ResultBanner
              result={eligibilityResult}
              title="Your project appears eligible for the Investment Project by Zone scheme."
            >
              Based on your sector, investment value, and selected location,
              your project appears aligned with the IPZ pathway.
            </ResultBanner>
            <IpzContent
              result={eligibilityResult}
              input={input}
            />
          </>
        ) : null}

        {classification === 'BOTH' ? (
          <>
            <ResultBanner
              result={eligibilityResult}
              title="Your project appears eligible for both IDAL incentive pathways."
            >
              Based on the information entered, your project may qualify for both
              the Investment Project by Zone scheme and the Package Deal
              Contract.
            </ResultBanner>
            <SchemeToggle
              activeView={activeBothView}
              onChange={setActiveBothView}
            />
            {activeBothView === 'pdc' ? (
              <PdcContent result={eligibilityResult} />
            ) : null}
            {activeBothView === 'ipz' ? (
              <IpzContent
                result={eligibilityResult}
                input={input}
              />
            ) : null}
            {activeBothView === 'compare' ? (
              <CompareContent result={eligibilityResult} />
            ) : null}
          </>
        ) : null}

        {classification === 'NEITHER' ? (
          <>
            <ResultBanner
              result={eligibilityResult}
              title="Your project does not appear to meet the minimum eligibility thresholds."
            >
              Based on the information entered, the project currently falls
              below the minimum requirements for IPZ and PDC.
            </ResultBanner>
            <NeitherContent result={eligibilityResult} />
          </>
        ) : null}
      </section>

      <DisclaimerBox />
      </div>
    </main>
  )
}

function ResultActions({ onBack, onStartOver }) {
  return (
    <div className="page-actions">
      <button className="button button-secondary" type="button" onClick={onBack}>
        Edit inputs
      </button>
      <button className="button button-text" type="button" onClick={onStartOver}>
        Start over
      </button>
    </div>
  )
}

export default ResultsPage
