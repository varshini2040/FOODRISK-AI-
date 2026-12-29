import React, { useEffect, useState } from 'react';
import { FaBrain, FaBullseye, FaCalendarAlt, FaChartBar, FaCheckCircle, FaLeaf, FaGlobe, FaHeart, FaMicrochip, FaRegUserCircle, FaShieldAlt, BsBoxSeamFill } from '../components/icons.js';

export default function About() {
  const benefits = [
    [FaShieldAlt, 'AI Powered', 'Advanced ML models'],
    [FaLeaf, 'Reduce Waste', 'Save food, save future'],
    [FaRegUserCircle, 'Safe for All', 'Healthier choices']
  ];
  const steps = [
    [FaCalendarAlt, '1. Input Details', 'Enter food, storage, and handling information.'],
    [FaBrain, '2. AI Analysis', 'Our machine learning model analyzes the data.'],
    [FaChartBar, '3. Risk Prediction', 'Get instant risk level and recommendations.'],
    [FaShieldAlt, '4. Take Action', 'Follow tips to keep food safe and reduce waste.']
  ];
  const reasons = [
    [BsBoxSeamFill, '1.3 Billion tons of food is wasted every year worldwide.'],
    [FaHeart, 'Spoiled food can cause health risks and illnesses.'],
    [FaLeaf, 'Better storage and handling helps save money and resources.'],
    [FaRegUserCircle, 'Together, we can build a safer, healthier, and sustainable future.']
  ];

  return (
    <main className="aboutPage">
      <section className="aboutHero">
        <div className="aboutIntro">
          <span className="eyebrow">ABOUT FOODRISK AI</span>
          <h1>Smart Technology for<br />Safer <em>Food</em></h1>
          <p>FoodRisk AI uses machine learning to predict the risk of food spoilage and expiry based on storage conditions, handling, and environment factors. Our mission is to reduce food waste and promote food safety for everyone.</p>
          <div className="aboutBenefits">
            {benefits.map(([Icon, title, text]) => <article key={title}><i><Icon /></i><span><b>{title}</b><small>{text}</small></span></article>)}
          </div>
        </div>
        <div className="aboutVisual">
          <div className="produceImage" />
          <div className="phoneMockup"><b>‹ <span>Risk Prediction</span> ›</b><div className="riskGauge"><strong>25%</strong></div><h4>Low Risk</h4><small>The food is in good condition.</small>{['Properly Stored', 'Good Temperature', 'Low Spoilage Risk'].map(item => <p key={item}>✓ <span>{item}</span></p>)}<button>Details →</button></div>
          <i className="secureBadge"><FaCheckCircle /></i>
        </div>
      </section>
      <section className="aboutCards">
        <article className="missionCard"><header><i><FaBullseye /></i><h2>Our Mission</h2></header><p>To leverage artificial intelligence to predict food expiry risk accurately and help individuals and businesses make informed decisions, ensuring food safety and reducing waste.</p><div className="targetArt"><FaBullseye /></div></article>
        <article className="worksCard"><header><i><FaMicrochip /></i><h2>How It Works</h2></header>{steps.map(([Icon, title, text]) => <div className="timeline" key={title}><i><Icon /></i><p><b>{title}</b><span>{text}</span></p></div>)}</article>
        <article className="mattersCard"><header><i><FaGlobe /></i><h2>Why It Matters</h2></header>{reasons.map(([Icon, text]) => <div className="timeline" key={text}><i><Icon /></i><p>{text}</p></div>)}</article>
      </section>
      <section className="futureBanner"><FaGlobe /><FaCheckCircle /><div><h2>Better Food, Better Health, Better Future.</h2><p>FoodRisk AI – Your smart companion for food safety.</p></div><span>♧</span></section>
    </main>
  );
}
