import { useMemo, useState } from 'react'
import { getSectorCategoryOptions, SECTOR_OPTIONS } from '../data/formOptions'
import { locations } from '../data/locations'
import {
  INITIAL_FORM_DATA,
  resetMunicipalityOnCazaChange,
  resetCazaOnGovernorateChange,
} from '../utils/formState'
import {
  isFormComplete,
  isValidNumberInput,
  sanitizeNumericInput,
} from '../utils/formValidation'
import { getGeographicZone } from '../utils/geographicZoneEngine'
import { getSectorZoneOverride } from '../utils/zoneOverrideEngine'
import { evaluateEligibility, formatCurrency } from '../utils/eligibilityEngine'

const FORM_DISCLAIMER =
  'This tool is indicative only. Final eligibility remains subject to IDAL assessment and formal approval.'

function getUniqueSortedValues(values) {
  return [...new Set(values.filter(Boolean))].sort((firstValue, secondValue) =>
    firstValue.localeCompare(secondValue),
  )
}

function formatSummaryCurrency(value) {
  return isValidNumberInput(value) ? formatCurrency(Number(value)) : 'Not entered'
}

function formatSummaryJobs(value) {
  return isValidNumberInput(value)
    ? `${Number(value).toLocaleString('en-US')} jobs`
    : 'Not entered'
}

function SummaryItem({ label, value }) {
  return (
    <div className="summary-item">
      <span>{label}</span>
      <strong>{value || 'Not selected'}</strong>
    </div>
  )
}

function GuidancePanel() {
  return (
    <aside className="info-card info-card-secondary">
      <span className="section-kicker">What this tool checks</span>
      <h2>Indicative pathway screening</h2>
      <p>
        The calculator checks the project sector, category where applicable,
        selected location, investment value, and expected job creation against
        the configured IPZ and PDC minimum thresholds.
      </p>
      <ul className="clean-list">
        <li>Investment Project by Zone eligibility.</li>
        <li>Package Deal Contract eligibility.</li>
        <li>Whether both, one, or neither pathway may apply.</li>
      </ul>
    </aside>
  )
}

function getProgressState({
  formData,
  showProjectCategoryField,
  canShowInvestment,
  canShowJobs,
}) {
  const totalSteps = 4
  if (!formData.sector) {
    return { currentStep: 1, totalSteps }
  }

  if (showProjectCategoryField && !formData.projectCategory) {
    return { currentStep: 1, totalSteps }
  }

  if (!canShowInvestment) {
    return { currentStep: 2, totalSteps }
  }

  if (!canShowJobs) {
    return { currentStep: 3, totalSteps }
  }

  if (!isValidNumberInput(formData.jobsCreated)) {
    return { currentStep: 4, totalSteps }
  }

  return { currentStep: totalSteps, totalSteps }
}

function FormProgress({ currentStep, totalSteps }) {
  const remainingSteps = Math.max(totalSteps - currentStep, 0)
  const progressPercent = Math.round((currentStep / totalSteps) * 100)

  return (
    <div className="form-progress" aria-label="Form progress">
      <div className="form-progress-copy">
        <span>Form progress</span>
        <strong>Question {currentStep} of {totalSteps}</strong>
        <span>
          {remainingSteps === 0
            ? 'Ready for review'
            : `${remainingSteps} ${remainingSteps === 1 ? 'question' : 'questions'} remaining`}
        </span>
      </div>
      <div className="progress-track" aria-hidden="true">
        <span style={{ width: `${progressPercent}%` }} />
      </div>
    </div>
  )
}

function CurrentSummary({ formData, projectCategoryOptions }) {
  const categoryLabel =
    projectCategoryOptions.find((category) => category.id === formData.projectCategory)
      ?.label ?? ''
  const location = [formData.governorate, formData.caza, formData.municipalityName]
    .filter(Boolean)
    .join(' / ')

  return (
    <aside className="info-card summary-panel" aria-live="polite">
      <span className="section-kicker">Your current summary</span>
      <h2>Project snapshot</h2>
      <div className="summary-list">
        <SummaryItem label="Sector" value={formData.sector} />
        {projectCategoryOptions.length > 0 ? (
          <SummaryItem label="Project type" value={categoryLabel} />
        ) : null}
        <SummaryItem label="Location" value={location} />
        <SummaryItem
          label="Investment value"
          value={formatSummaryCurrency(formData.investmentValue)}
        />
        <SummaryItem
          label="Jobs created"
          value={formatSummaryJobs(formData.jobsCreated)}
        />
      </div>
    </aside>
  )
}

function StepBlock({ step, activeStep, title, helper, children }) {
  const isActive = step === activeStep

  return (
    <section className={isActive ? 'form-step form-step-active' : 'form-step'}>
      <div className="form-step-heading">
        <div>
          <h2>{title}</h2>
          {helper ? <p>{helper}</p> : null}
        </div>
      </div>
      {children}
    </section>
  )
}

function EligibilityFormPage({ initialFormData, onSubmit }) {
  const [formData, setFormData] = useState(initialFormData ?? INITIAL_FORM_DATA)

  const governorateOptions = useMemo(
    () =>
      getUniqueSortedValues(
        locations.map((location) => location.governorateDisplayEn),
      ),
    [],
  )
  const cazaOptions = useMemo(() => {
    return getUniqueSortedValues(
      locations
        .filter(
          (location) => location.governorateDisplayEn === formData.governorate,
        )
        .map((location) => location.cazaDisplayEn),
    )
  }, [formData.governorate])
  const municipalityOptions = useMemo(() => {
    return [...locations]
      .filter(
        (location) =>
          location.governorateDisplayEn === formData.governorate &&
          location.cazaDisplayEn === formData.caza,
      )
      .sort((firstLocation, secondLocation) =>
        firstLocation.nameEn.localeCompare(secondLocation.nameEn),
      )
  }, [formData.caza, formData.governorate])
  const projectCategoryOptions = useMemo(
    () => getSectorCategoryOptions(formData.sector),
    [formData.sector],
  )
  const showProjectCategoryField = projectCategoryOptions.length > 0
  const canShowLocation =
    Boolean(formData.sector) &&
    (!showProjectCategoryField || Boolean(formData.projectCategory))
  const canShowInvestment = canShowLocation && Boolean(formData.finalIpzZone)
  const canShowJobs =
    canShowInvestment && isValidNumberInput(formData.investmentValue)
  const canSubmit = isFormComplete(formData)
  const progressState = getProgressState({
    formData,
    showProjectCategoryField,
    canShowInvestment,
    canShowJobs,
  })

  function updateField(field, value) {
    setFormData((currentFormData) => ({
      ...currentFormData,
      [field]: value,
    }))
  }

  function handleSectorChange(event) {
    const sector = event.target.value

    setFormData((currentFormData) => {
      const finalIpzZoneResult = currentFormData.geographicZoneResult
        ? getSectorZoneOverride({
            sector,
            geographicZoneResult: currentFormData.geographicZoneResult,
          })
        : null

      return {
        ...currentFormData,
        sector,
        projectCategory: null,
        finalIpzZoneResult,
        finalIpzZone: finalIpzZoneResult?.finalZone ?? '',
      }
    })
  }

  function handleProjectCategoryChange(event) {
    updateField('projectCategory', event.target.value || null)
  }

  function handleGovernorateChange(event) {
    const newGovernorate = event.target.value
    setFormData((currentFormData) =>
      resetCazaOnGovernorateChange(currentFormData, newGovernorate),
    )
  }

  function handleCazaChange(event) {
    const newCaza = event.target.value

    setFormData((currentFormData) =>
      resetMunicipalityOnCazaChange(currentFormData, newCaza),
    )
  }

  function handleMunicipalityChange(event) {
    const municipalityId = event.target.value
    const selectedMunicipality =
      municipalityOptions.find((municipality) => municipality.id === municipalityId) ??
      null
    const geographicZoneResult = selectedMunicipality
      ? getGeographicZone(selectedMunicipality)
      : null

    setFormData((currentFormData) => {
      const finalIpzZoneResult = geographicZoneResult
        ? getSectorZoneOverride({
            sector: currentFormData.sector,
            geographicZoneResult,
          })
        : null

      return {
        ...currentFormData,
        municipalityId,
        municipalityName: selectedMunicipality?.nameEn ?? '',
        municipality: selectedMunicipality,
        geographicZoneResult,
        finalIpzZoneResult,
        finalIpzZone: finalIpzZoneResult?.finalZone ?? '',
        zone: geographicZoneResult?.zone ? `Zone ${geographicZoneResult.zone}` : '',
      }
    })
  }

  function handleNumericChange(field, value) {
    updateField(field, sanitizeNumericInput(value))
  }

  function handleSubmit(event) {
    event.preventDefault()

    if (!canSubmit) {
      return
    }

    const input = {
      ...formData,
      selectedGovernorate: formData.governorate,
      selectedCaza: formData.caza,
      selectedMunicipalityId: formData.municipalityId,
      selectedMunicipalityName: formData.municipalityName,
      selectedMunicipality: formData.municipality,
      finalIpzZone: formData.finalIpzZoneResult?.finalZone ?? formData.finalIpzZone,
    }

    onSubmit(evaluateEligibility(input))
  }

  return (
    <main className="page">
      <div className="page-container form-layout">
        <section className="form-card" aria-labelledby="form-title">
          <div className="card-heading">
            <span className="section-kicker">Eligibility form</span>
            <h1 id="form-title">Check your potential IDAL incentive pathway</h1>
            <p>
              Enter basic project information to receive an indicative view of
              whether IPZ, PDC, both, or neither may apply.
            </p>
            <p className="inline-disclaimer">{FORM_DISCLAIMER}</p>
          </div>

          <form className="progressive-form" onSubmit={handleSubmit}>
            <FormProgress {...progressState} />

            <StepBlock
              activeStep={progressState.currentStep}
              step={1}
              title="Select the project activity"
              helper="Choose the closest official IDAL sector. If a project type is required, select the closest category next."
            >
              <div className="field-row sector-row">
                <div className="form-field">
                  <label htmlFor="sector">Sector</label>
                  <select
                    id="sector"
                    value={formData.sector}
                    onChange={handleSectorChange}
                  >
                    <option value="">Select sector</option>
                    {SECTOR_OPTIONS.map((sector) => (
                      <option value={sector} key={sector}>
                        {sector}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-field">
                  <label htmlFor="projectCategory">Project type</label>
                  <select
                    id="projectCategory"
                    value={formData.projectCategory ?? ''}
                    onChange={handleProjectCategoryChange}
                    disabled={!showProjectCategoryField}
                  >
                    <option value="">
                      {formData.sector
                        ? showProjectCategoryField
                          ? 'Select project category'
                          : 'No project type required'
                        : 'Select sector first'}
                    </option>
                    {projectCategoryOptions.map((category) => (
                      <option value={category.id} key={category.id}>
                        {category.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </StepBlock>

            {canShowLocation ? (
              <StepBlock
                activeStep={progressState.currentStep}
                step={2}
                title="Select the project location"
                helper="Select the governorate, caza, and municipality where the project is located."
              >
                <div className="field-row location-row">
                  <div className="form-field">
                    <label htmlFor="governorate">Governorate</label>
                    <select
                      id="governorate"
                      value={formData.governorate}
                      onChange={handleGovernorateChange}
                    >
                      <option value="">Select governorate</option>
                      {governorateOptions.map((governorate) => (
                        <option value={governorate} key={governorate}>
                          {governorate}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="form-field">
                    <label htmlFor="caza">Caza / District</label>
                    <select
                      id="caza"
                      value={formData.caza}
                      onChange={handleCazaChange}
                      disabled={!formData.governorate}
                    >
                      <option value="">Select caza / district</option>
                      {cazaOptions.map((caza) => (
                        <option value={caza} key={caza}>
                          {caza}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="form-field">
                    <label htmlFor="municipality">Municipality</label>
                    <select
                      id="municipality"
                      value={formData.municipalityId}
                      onChange={handleMunicipalityChange}
                      disabled={!formData.caza}
                    >
                      <option value="">Select municipality</option>
                      {municipalityOptions.map((municipality) => (
                        <option value={municipality.id} key={municipality.id}>
                          {municipality.nameEn}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

              </StepBlock>
            ) : null}

            {canShowInvestment ? (
              <StepBlock
                activeStep={progressState.currentStep}
                step={3}
                title="Enter estimated investment value"
                helper="Enter the estimated capital investment value. Do not include working capital."
              >
                <div className="form-field">
                  <label htmlFor="investmentValue">
                    Estimated total investment value
                  </label>
                  <div className="input-with-prefix">
                    <span>USD</span>
                    <input
                      id="investmentValue"
                      inputMode="numeric"
                      pattern="[0-9]*"
                      type="text"
                      value={formData.investmentValue}
                      onChange={(event) =>
                        handleNumericChange('investmentValue', event.target.value)
                      }
                      placeholder="500000"
                    />
                  </div>
                </div>
              </StepBlock>
            ) : null}

            {canShowJobs ? (
              <StepBlock
                activeStep={progressState.currentStep}
                step={4}
                title="Enter expected jobs created"
                helper="Enter the estimated number of direct jobs expected to be created by the project."
              >
                <div className="form-field">
                  <label htmlFor="jobsCreated">Expected jobs created</label>
                  <input
                    id="jobsCreated"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    type="text"
                    value={formData.jobsCreated}
                    onChange={(event) =>
                      handleNumericChange('jobsCreated', event.target.value)
                    }
                    placeholder="25"
                  />
                </div>
              </StepBlock>
            ) : null}

            <button
              className="button button-primary form-submit"
              type="submit"
              disabled={!canSubmit}
            >
              Check eligibility
            </button>
          </form>
        </section>

        <div className="form-sidebar">
          <GuidancePanel />
          <CurrentSummary
            formData={formData}
            projectCategoryOptions={projectCategoryOptions}
          />
        </div>
      </div>
    </main>
  )
}

export default EligibilityFormPage
