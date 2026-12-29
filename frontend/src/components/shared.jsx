import { FaAppleAlt } from './icons.js';

export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
export const initialForm = {
  foodCategory: '', foodItem: '', purchaseDate: '2026-08-06', expiryDate: '2026-08-20',
  storageTemperature: 4, storageCondition: 'Refrigerated', packagingType: 'Sealed', handlingScore: 9,
  transportationTime: 1, spoilageSensitivity: 'Low', previousTemperatureAbuse: 'No', humidity: 60,
  packageOpened: 'No', visibleSpoilageSigns: 'None'
};
export const foodOptions = {
  Fruits: ['Apple', 'Banana', 'Orange', 'Grapes'], Vegetables: ['Tomato', 'Carrot', 'Spinach', 'Broccoli'],
  'Dairy Products': ['Milk', 'Curd', 'Cheese', 'Butter'], 'Meat & Poultry': ['Chicken', 'Mutton', 'Beef'],
  Seafood: ['Fish', 'Prawns', 'Crab'], 'Bakery Products': ['Bread', 'Cake', 'Bun'],
  'Cooked Food': ['Rice', 'Curry', 'Cooked Meal'], Eggs: ['Fresh Eggs'], Beverages: ['Juice', 'Soft Drink'],
  'Canned / Packaged Food': ['Canned Beans', 'Packaged Food'], 'Ready-to-Eat Food': ['Salad', 'Sandwich', 'Prepared Meal'],
  'Frozen Food': ['Frozen Vegetables', 'Frozen Meat', 'Ice Cream']
};
export async function readApiResponse(response) {
  const contentType = response.headers.get('content-type') || '';
  if (!contentType.includes('application/json')) throw new Error('API response was not received. Please start the backend server on port 5000.');
  return response.json();
}
export function formatDate(value) {
  if (!value) return '-';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '-' : new Intl.DateTimeFormat('en-GB').format(date);
}
const productImages = {
  'Dairy Products': 'https://images.unsplash.com/photo-1550583724-b2692b85b150?auto=format&fit=crop&w=96&q=80',
  Vegetables: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=96&q=80',
  Fruits: 'https://images.unsplash.com/photo-1610832958506-aa56368176cf?auto=format&fit=crop&w=96&q=80',
  'Meat & Poultry': 'https://images.unsplash.com/photo-1607623814075-e51df1bdc82f?auto=format&fit=crop&w=96&q=80',
  'Bakery Products': 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=96&q=80',
  Seafood: 'https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=96&q=80',
  'Cooked Food': 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=96&q=80',
  Eggs: 'https://images.unsplash.com/photo-1582722872445-44dc5f7e3c8f?auto=format&fit=crop&w=96&q=80',
  Beverages: 'https://images.unsplash.com/photo-1544145945-f90425340c7e?auto=format&fit=crop&w=96&q=80',
  'Canned / Packaged Food': 'https://images.unsplash.com/photo-1536304993881-ff6e9eefa2a6?auto=format&fit=crop&w=96&q=80',
  'Ready-to-Eat Food': 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=96&q=80',
  'Frozen Food': 'https://images.unsplash.com/photo-1488900128323-21503983a07e?auto=format&fit=crop&w=96&q=80'
};
export function ProductThumb({ category }) { return <span className="productThumb"><img src={productImages[category] || productImages.Fruits} alt="" /><span>{category}</span></span>; }
export function SummaryRow({ label, value }) { return <p><span>{label}</span><b>{value}</b></p>; }
