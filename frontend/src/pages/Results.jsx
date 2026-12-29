import React, { useEffect, useState } from 'react';
import { FaExclamationTriangle, FaLeaf } from '../components/icons.js';
import { formatDate, SummaryRow } from '../components/shared.jsx';

export default function Results({ form, result, setPage }) {
  const resultTone = result.riskLevel.toLowerCase();

  return (
    <main className="resultPage">
      <h1>Prediction Result</h1>
      <section className="resultGrid">
        <article className={`riskCard ${resultTone}`}>
          <FaExclamationTriangle />
          <h2>{result.riskLevel} Risk</h2>
          <p>The food is likely to spoil soon.<br />Take necessary action to avoid consumption or waste.</p>
          <span>Risk Score</span>
          <strong>{result.riskScore}%</strong>
          <div className="progress"><i style={{ width: `${result.riskScore}%` }} /></div>
        </article>
        <article className="summaryCard">
          <h2>Input Summary</h2>
          <SummaryRow label="Food Category" value={form.foodCategory} />
          <SummaryRow label="Food Item" value={form.foodItem || '-'} />
          <SummaryRow label="Expiry Date" value={formatDate(form.expiryDate)} />
          <SummaryRow label="Storage Temperature" value={`${form.storageTemperature} C`} />
          <SummaryRow label="Storage Condition" value={form.storageCondition} />
          <SummaryRow label="Handling Score" value={`${form.handlingScore}/10`} />
          <SummaryRow label="Transportation Time" value={`${form.transportationTime} hours`} />
          <SummaryRow label="Previous Temperature Abuse" value={form.previousTemperatureAbuse} />
        </article>
      </section>
      <section className="recommendations">
        <h2>Recommendations</h2>
        {result.recommendations.map((item) => (
          <article key={item}><FaLeaf /><span>{item}</span></article>
        ))}
      </section>
      <button className="primary centerButton" onClick={() => setPage('home')}>Back to Home</button>
    </main>
  );
}
