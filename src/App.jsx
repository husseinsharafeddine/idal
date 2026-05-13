import { useState } from 'react'
import Footer from './components/Footer'
import Header from './components/Header'
import PageShell from './components/PageShell'
import EligibilityFormPage from './pages/EligibilityFormPage'
import ResultsPage from './pages/ResultsPage'
import './App.css'

const screens = {
  form: 'form',
  results: 'results',
}

function App() {
  const [screen, setScreen] = useState(screens.form)
  const [eligibilityResult, setEligibilityResult] = useState(null)
  const [savedFormData, setSavedFormData] = useState(null)

  function handleFormSubmit(result) {
    setEligibilityResult(result)
    setSavedFormData(result.input)
    setScreen(screens.results)
  }

  function handleStartOver() {
    setEligibilityResult(null)
    setSavedFormData(null)
    setScreen(screens.form)
  }

  const page = {
    [screens.form]: (
      <EligibilityFormPage
        initialFormData={savedFormData}
        onSubmit={handleFormSubmit}
      />
    ),
    [screens.results]: (
      <ResultsPage
        eligibilityResult={eligibilityResult}
        onBack={() => setScreen(screens.form)}
        onStartOver={handleStartOver}
      />
    ),
  }[screen]

  return (
    <PageShell>
      <Header />
      {page}
      <Footer />
    </PageShell>
  )
}

export default App
