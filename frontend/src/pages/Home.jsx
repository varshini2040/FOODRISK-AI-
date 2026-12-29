import React, { useEffect, useState } from 'react';
import { FaBrain, FaCheckCircle, FaChevronRight } from '../components/icons.js';

export default function Home({ setPage }) {
  return (
    <main className="hero">
      <section className="heroContent">
        <div>
          <h1>Food Expiry Risk Prediction</h1>
          <h2>Using Machine Learning</h2>
          <p>Predict the risk of food spoilage and take preventive actions to reduce food waste and ensure safety.</p>
          <div className="heroActions">
            <button className="primary" onClick={() => setPage('predict')}>Predict Now <FaChevronRight /></button>
            <button className="outline" onClick={() => setPage('about')}>Learn More</button>
          </div>
        </div>
        <aside className="smartCard">
          <FaBrain className="brainIcon" />
          <h3>Smart Prediction</h3>
          <p>Our ML model analyzes multiple factors to predict food expiry risk.</p>
          {['High Accuracy', 'Real-time Prediction', 'Reduce Food Waste', 'Ensure Food Safety'].map((item) => (
            <span key={item}><FaCheckCircle /> {item}</span>
          ))}
        </aside>
      </section>
    </main>
  );
}
