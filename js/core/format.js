/* Converted from src/utils/formatters.js (ES module -> classic script). Logic unchanged. */
(function (BI) {
'use strict';
/** Display helpers. All functions are pure, so they are easy to test. */

function formatNumber(value, maximumFractionDigits = 0) {
  if (!Number.isFinite(Number(value))) return '-';
  return Number(value).toLocaleString('en-US', { maximumFractionDigits });
}

/** Depth in metres or feet, depending on the user's unit preference. */
function formatDepth(depthM, units = 'metric') {
  if (units === 'imperial') return `${formatNumber(depthM * 3.28084)} ft`;
  return `${formatNumber(depthM)} m`;
}

/** Hydrostatic pressure in atmospheres, using the approximation P = 1 + depth / 10. */
function pressureAtm(depthM) {
  return 1 + depthM / 10;
}

function formatPressure(depthM) {
  return `${formatNumber(pressureAtm(depthM))} atm`;
}

function formatMillionKm2(km2) {
  return `${formatNumber(km2 / 1e6, 1)} million km²`;
}

function formatPercent(value, digits = 0) {
  return `${formatNumber(value, digits)}%`;
}

function formatDate(iso) {
  if (!iso) return '-';
  const d = new Date(String(iso).length === 10 ? `${iso}T00:00:00` : iso);
  if (Number.isNaN(d.getTime())) return String(iso);
  return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

/** Returns a short plain-text summary of a list, for example "Reef, Shelf and Estuary". */
function joinList(items) {
  if (items.length <= 1) return items.join('');
  return `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`;
}

BI.fmt = { formatNumber, formatDepth, pressureAtm, formatPressure, formatMillionKm2, formatPercent, formatDate, clamp, joinList };
})((window.BI = window.BI || {}));
