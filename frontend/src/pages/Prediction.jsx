import React, { useEffect, useState } from 'react';
import { FaBrain, FaAppleAlt, FaBox, FaCalendarAlt, FaLeaf, FaEye, FaInfoCircle, FaShieldAlt, FaSnowflake, FaThermometerHalf, BsBoxSeamFill, BsDropletFill, BsTruck } from '../components/icons.js';
import { API_URL, foodOptions, readApiResponse } from '../components/shared.jsx';

export default function Prediction({ form, setForm, predictRisk, isPredicting, predictionError }) {
  function update(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  function updateCategory(category) {
    setForm((current) => ({ ...current, foodCategory: category, foodItem: foodOptions[category]?.[0] || '' }));
  }

  const daysBetween = (from, to) => {
    const start = new Date(`${from}T00:00:00`);
    const end = new Date(`${to}T00:00:00`);
    return Number.isNaN(start) || Number.isNaN(end) ? 0 : Math.max(0, Math.ceil((end - start) / 86400000));
  };
  const today = new Date().toISOString().slice(0, 10);
  const daysSincePurchase = daysBetween(form.purchaseDate, today);
  const daysUntilExpiry = daysBetween(today, form.expiryDate);

  return (
    <main className="predictPage">
      <section className="formPanel">
        <h1>Predict Food Expiry Risk</h1>
        <p>Enter food and storage details to predict the risk of spoilage or expiry.</p>
        <form className="predictGrid" onSubmit={predictRisk}>
          <Field label="Food Category" icon={FaAppleAlt}>
            <select value={form.foodCategory} onChange={(event) => updateCategory(event.target.value)} required>
              <option value="" disabled>Select food category</option>
              <option>Fruits</option>
              <option>Vegetables</option>
              <option>Dairy Products</option>
              <option>Meat &amp; Poultry</option>
              <option>Seafood</option>
              <option>Cooked Food</option>
              <option>Eggs</option>
              <option>Beverages</option>
              <option>Bakery Products</option>
              <option>Canned / Packaged Food</option>
              <option>Ready-to-Eat Food</option>
              <option>Frozen Food</option>
            </select>
          </Field>
          {form.foodCategory && <Field label={`${form.foodCategory} Item`} icon={FaAppleAlt}>
            <select value={form.foodItem} onChange={(event) => update('foodItem', event.target.value)} required>
              {foodOptions[form.foodCategory].map((item) => <option key={item}>{item}</option>)}
            </select>
          </Field>}
          <Field label="Storage Condition" icon={FaSnowflake}>
            <select value={form.storageCondition} onChange={(event) => update('storageCondition', event.target.value)}>
              <option>Refrigerated</option>
              <option>Frozen</option>
              <option>Room Temperature</option>
              <option>Warm</option>
            </select>
          </Field>
          <Field label="Purchase Date" icon={FaCalendarAlt}>
            <input type="date" value={form.purchaseDate} onChange={(event) => update('purchaseDate', event.target.value)} />
          </Field>
          <Field label="Expiry Date" icon={FaCalendarAlt}>
            <input type="date" value={form.expiryDate} onChange={(event) => update('expiryDate', event.target.value)} />
          </Field>
          <ReadOnlyField label="Days Since Purchase" value={`${daysSincePurchase} day${daysSincePurchase === 1 ? '' : 's'}`} />
          <ReadOnlyField label="Days Until Expiry" value={`${daysUntilExpiry} day${daysUntilExpiry === 1 ? '' : 's'}`} />
          <Field label="Storage Temperature (°C)" icon={FaThermometerHalf}>
            <input type="number" value={form.storageTemperature} onChange={(event) => update('storageTemperature', event.target.value)} />
          </Field>
          <Field label="Humidity (%)" icon={BsDropletFill}>
            <input type="number" min="0" max="100" value={form.humidity} onChange={(event) => update('humidity', event.target.value)} />
          </Field>
          <Field label="Spoilage Sensitivity" icon={FaShieldAlt}>
            <select value={form.spoilageSensitivity} onChange={(event) => update('spoilageSensitivity', event.target.value)}>
              <option>Low</option><option>Medium</option><option>High</option>
            </select>
          </Field>
          <Field label="Packaging Type" icon={FaBox}>
            <select value={form.packagingType} onChange={(event) => update('packagingType', event.target.value)}>
              <option>Sealed</option>
              <option>Opened</option>
              <option>Vacuum Packed</option>
              <option>Loose</option>
            </select>
          </Field>
          <Field label="Package Opened?" icon={BsBoxSeamFill}>
            <select value={form.packageOpened} onChange={(event) => update('packageOpened', event.target.value)}><option>No</option><option>Yes</option></select>
          </Field>
          <Field label="Handling Score (1-10)">
            <div className="rangeRow">
              <input type="range" min="1" max="10" value={form.handlingScore} onChange={(event) => update('handlingScore', event.target.value)} />
              <b>{form.handlingScore}</b>
            </div>
          </Field>
          <Field label="Transportation Time (hours)" icon={BsTruck}>
            <input type="number" value={form.transportationTime} onChange={(event) => update('transportationTime', event.target.value)} />
          </Field>
          <Field label="Previous Temperature Abuse" icon={FaThermometerHalf}>
            <select value={form.previousTemperatureAbuse} onChange={(event) => update('previousTemperatureAbuse', event.target.value)}>
              <option>No</option>
              <option>Yes</option>
            </select>
          </Field>
          <Field label="Visible Spoilage Signs" icon={FaEye}>
            <select value={form.visibleSpoilageSigns} onChange={(event) => update('visibleSpoilageSigns', event.target.value)}><option>None</option><option>Discoloration</option><option>Bad Odor</option><option>Mold</option></select>
          </Field>
          {predictionError && <p className="formError">{predictionError}</p>}
          <button className="primary submit" type="submit" disabled={isPredicting}><FaBrain /> {isPredicting ? 'Saving prediction...' : 'Predict Risk'}</button>
        </form>
      </section>
      <Tips />
    </main>
  );
}

function Field({ label, className = '', children }) {
  return (
    <label className={`field ${className}`}>
      <span>{label}</span>
      {children}
    </label>
  );
}

function ReadOnlyField({ label, value }) {
  return <label className="field"><span>{label}</span><div className="readOnlyControl">{value}</div></label>;
}

function Tips() {
  const tips = [
    [FaThermometerHalf, 'Store food in the recommended temperature.'],
    [FaCalendarAlt, 'Always check expiry dates regularly.'],
    [BsBoxSeamFill, 'Keep food properly sealed to maintain freshness.'],
    [BsDropletFill, 'Maintain ideal humidity levels.'],
    [BsTruck, 'Minimize transportation time.'],
    [FaShieldAlt, 'Handle food with care to reduce spoilage.'],
    [FaLeaf, 'Reduce food waste by planning purchases.']
  ];

  return (
    <aside className="tips">
      <h2>Tips for Better Food Safety</h2>
      {tips.map(([Icon, text]) => (
        <p key={text}><Icon /> <span>{text}</span></p>
      ))}
      <div className="tipNote"><FaInfoCircle /><span>Accurate information helps in better risk prediction.</span></div>
    </aside>
  );
}
