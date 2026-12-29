import React, { useEffect, useState } from 'react';
import { FaCheckCircle, FaChevronLeft, FaChevronRight, FaTimes } from '../components/icons.js';
import { API_URL, ProductThumb, formatDate, readApiResponse } from '../components/shared.jsx';

export default function History() {
  const [predictions, setPredictions] = useState([]);
  const [error, setError] = useState('');
  const [selectedPrediction, setSelectedPrediction] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const pageSize = 8;

  useEffect(() => {
    fetch(`${API_URL}/api/predictions?limit=${pageSize}&page=${currentPage}`)
      .then(async (response) => {
        const data = await readApiResponse(response);
        if (!response.ok) throw new Error(data.message || 'Unable to load history.');
        setPredictions(data.predictions);
        setTotalPages(Math.max(1, data.totalPages));
      })
      .catch((requestError) => setError(requestError.message));
  }, [currentPage]);

  let pageNumbers;
  if (totalPages <= 5) pageNumbers = Array.from({ length: totalPages }, (_, index) => index + 1);
  else if (currentPage <= 3) pageNumbers = [1, 2, 3, 'right-ellipsis', totalPages];
  else if (currentPage >= totalPages - 2) pageNumbers = [1, 'left-ellipsis', totalPages - 2, totalPages - 1, totalPages];
  else pageNumbers = [1, 'left-ellipsis', currentPage, 'right-ellipsis', totalPages];

  return (
    <main className="historyPage">
      <h1>Prediction History</h1>
      <section className="tableCard">
        <table>
          <thead>
            <tr>
              <th>Food Item</th>
              <th>Risk Score</th>
              <th>Risk Level</th>
              <th>Date</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {predictions.map((prediction) => (
              <tr key={prediction._id}>
                <td><ProductThumb category={prediction.foodCategory} /></td>
                <td>{Math.round(prediction.riskScore)}%</td>
                <td className={prediction.riskLevel.toLowerCase()}>{prediction.riskLevel}</td>
                <td>{formatDate(prediction.createdAt)}</td>
                <td><button className="viewButton" onClick={() => setSelectedPrediction(prediction)}>View</button></td>
              </tr>
            ))}
            {!predictions.length && !error && <tr><td colSpan="5">No saved predictions yet.</td></tr>}
          </tbody>
        </table>
      </section>
      {error && <p className="formError">{error}</p>}
      <div className="pagination">
        <button onClick={() => setCurrentPage((page) => Math.max(1, page - 1))} disabled={currentPage === 1} aria-label="Previous page"><FaChevronLeft /></button>
        {pageNumbers.map((page) => String(page).includes('ellipsis')
          ? <span key={page}>...</span>
          : <button key={page} className={currentPage === page ? 'current' : ''} onClick={() => setCurrentPage(page)}>{page}</button>)}
        <button onClick={() => setCurrentPage((page) => Math.min(totalPages, page + 1))} disabled={currentPage === totalPages} aria-label="Next page"><FaChevronRight /></button>
      </div>
      {selectedPrediction && <PredictionDetails prediction={selectedPrediction} onClose={() => setSelectedPrediction(null)} />}
    </main>
  );
}

function PredictionDetails({ prediction, onClose }) {
  const tone = prediction.riskLevel.toLowerCase();
  const details = [
    ['Food Category', prediction.foodCategory],
    ['Food Item', prediction.foodItem || '-'],
    ['Purchase Date', formatDate(prediction.purchaseDate)],
    ['Expiry Date', formatDate(prediction.expiryDate)],
    ['Storage Condition', prediction.storageCondition],
    ['Storage Temperature', `${prediction.storageTemperature} °C`],
    ['Humidity', prediction.humidity ? `${prediction.humidity}%` : '-'],
    ['Packaging Type', prediction.packagingType],
    ['Package Opened', prediction.packageOpened || '-'],
    ['Handling Score', `${prediction.handlingScore}/10`],
    ['Transportation Time', `${prediction.transportationTime} hours`],
    ['Spoilage Sensitivity', prediction.spoilageSensitivity],
    ['Previous Temperature Abuse', prediction.previousTemperatureAbuse],
    ['Visible Spoilage Signs', prediction.visibleSpoilageSigns || 'None']
  ];

  return <div className="detailsOverlay" role="dialog" aria-modal="true" aria-label="Prediction details" onMouseDown={onClose}>
    <section className="detailsModal" onMouseDown={(event) => event.stopPropagation()}>
      <button className="closeDetails" onClick={onClose} aria-label="Close prediction details"><FaTimes /></button>
      <div className="detailsTitle"><ProductThumb category={prediction.foodCategory} /><span><small>Prediction details</small><h2>{prediction.foodCategory}</h2></span></div>
      <div className={`detailsRisk ${tone}`}><span>Risk assessment</span><strong>{Math.round(prediction.riskScore)}%</strong><b>{prediction.riskLevel} Risk</b></div>
      <div className="detailsGrid">{details.map(([label, value]) => <p key={label}><span>{label}</span><b>{value}</b></p>)}</div>
      <section className="detailsRecommendations"><h3>Recommendations</h3>{prediction.recommendations?.length ? prediction.recommendations.map(item => <p key={item}><FaCheckCircle /> {item}</p>) : <p><FaCheckCircle /> Follow safe storage practices and check the expiry date.</p>}</section>
      <footer>Predicted on {formatDate(prediction.createdAt)}</footer>
    </section>
  </div>;
}
