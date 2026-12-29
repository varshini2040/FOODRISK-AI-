import React, { useEffect, useState } from 'react';

import { API_URL, ProductThumb, formatDate, readApiResponse } from '../components/shared.jsx';

export default function Dashboard({ setPage }) {
  const [dashboard, setDashboard] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    fetch(`${API_URL}/api/predictions/stats/dashboard`)
      .then(async (response) => {
        const data = await readApiResponse(response);
        if (!response.ok) throw new Error(data.message || 'Unable to load dashboard.');
        setDashboard(data.stats);
      })
      .catch((requestError) => setError(requestError.message));
  }, []);

  if (error) return <main className="dashboardPage"><h1>Dashboard Overview</h1><p className="formError">{error}</p></main>;
  if (!dashboard) return <main className="dashboardPage"><h1>Dashboard Overview</h1><p>Loading predictions...</p></main>;

  const { totalPredictions: total, highRisk: high, mediumRisk: medium, lowRisk: low, recentPredictions } = dashboard;
  const percent = (value) => total ? ((value / total) * 100).toFixed(1) : '0.0';
  const donutStyle = { background: total ? `conic-gradient(#df2119 0 ${percent(high)}%, #ff9400 ${percent(high)}% ${Number(percent(high)) + Number(percent(medium))}%, #0c8433 ${Number(percent(high)) + Number(percent(medium))}% 100%)` : '#e4e9e4' };

  return (
    <main className="dashboardPage">
      <h1>Dashboard Overview</h1>
      <section className="statsGrid">
        <Stat label="Total Predictions" value={total} />
        <Stat label="High Risk" value={high} percent={`${percent(high)}%`} tone="high" />
        <Stat label="Medium Risk" value={medium} percent={`${percent(medium)}%`} tone="medium" />
        <Stat label="Low Risk" value={low} percent={`${percent(low)}%`} tone="low" />
      </section>
      <section className="dashboardGrid">
        <article className="chartCard">
          <h2>Risk Distribution</h2>
          <div className="chartWrap">
            <div className="donut" style={donutStyle} />
            <div className="legend">
              <p><i className="highBg" /> High Risk ({percent(high)}%)</p>
              <p><i className="mediumBg" /> Medium Risk ({percent(medium)}%)</p>
              <p><i className="lowBg" /> Low Risk ({percent(low)}%)</p>
            </div>
          </div>
        </article>
        <article className="recentCard">
          <h2>Recent Predictions</h2>
          {recentPredictions.length ? recentPredictions.map((prediction) => (
            <p key={prediction._id}><ProductThumb category={prediction.foodCategory} /><b>{Math.round(prediction.riskScore)}%</b><em className={prediction.riskLevel.toLowerCase()}>{prediction.riskLevel}</em><time>{formatDate(prediction.createdAt)}</time></p>
          )) : <p>No predictions yet. Use Predict Risk to add the first food item.</p>}
        </article>
      </section>
      <button className="primary centerButton" onClick={() => setPage('history')}>View Full History</button>
    </main>
  );
}

function Stat({ label, value, percent, tone }) {
  return (
    <article className="statCard">
      <span>{label}</span>
      <strong>{value}</strong>
      {percent && <b className={tone}>{percent}</b>}
    </article>
  );
}
