import React, { useState } from 'react';
import Navbar from './components/Navbar.jsx';
import Home from './pages/Home.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Prediction from './pages/Prediction.jsx';
import Results from './pages/Results.jsx';
import History from './pages/History.jsx';
import About from './pages/About.jsx';
import { API_URL, initialForm, readApiResponse } from './components/shared.jsx';
import './styles/App.css';

export default function App() {
  const [page, setPage] = useState('home');
  const [form, setForm] = useState(initialForm);
  const [result, setResult] = useState({ foodCategory: 'Dairy Products', riskScore: 82, riskLevel: 'High', recommendations: ['Consume soon', 'Store in colder temperature', 'Check for signs of spoilage', 'Avoid temperature fluctuations'] });
  const [isPredicting, setIsPredicting] = useState(false);
  const [predictionError, setPredictionError] = useState('');

  async function predictRisk(event) {
    event.preventDefault(); setIsPredicting(true); setPredictionError('');
    try {
      const response = await fetch(`${API_URL}/api/predictions`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
      const data = await readApiResponse(response);
      if (!response.ok) throw new Error(data.message || 'Unable to save prediction.');
      setResult({ foodCategory: form.foodCategory, riskScore: data.result.riskScore, riskLevel: data.result.riskLevel, recommendations: data.result.recommendations });
      setPage('result');
    } catch (error) { setPredictionError(error.message || 'Backend service is not available.'); }
    finally { setIsPredicting(false); }
  }

  return <div className="app">
    <Navbar page={page} setPage={setPage} />
    {page === 'home' && <Home setPage={setPage} />}
    {page === 'predict' && <Prediction form={form} setForm={setForm} predictRisk={predictRisk} isPredicting={isPredicting} predictionError={predictionError} />}
    {page === 'result' && <Results form={form} result={result} setPage={setPage} />}
    {page === 'dashboard' && <Dashboard setPage={setPage} />}
    {page === 'history' && <History />}
    {page === 'about' && <About />}
  </div>;
}
