/* Converted from src/utils/validators.js (ES module -> classic script). Logic unchanged. */
(function (BI) {
'use strict';
/**
 * Client-side validation for every form. Each validator returns an object of
 * { fieldName: 'message' }. An empty object means the form is valid.
 * React escapes all text, so user input is never rendered as raw HTML.
 */

const MAX_PHOTO_BYTES = 1024 * 1024; // 1 MB

function hasErrors(errors) {
  return Object.keys(errors).length > 0;
}

function isTextLength(value, min, max) {
  const len = String(value ?? '').trim().length;
  return len >= min && len <= max;
}

function isNumberInRange(value, min, max) {
  if (value === '' || value === null || value === undefined) return false;
  const n = Number(value);
  return Number.isFinite(n) && n >= min && n <= max;
}

/** True when the value is a YYYY-MM-DD date that is not in the future. */
function isPastOrToday(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(value ?? ''))) return false;
  const date = new Date(`${value}T00:00:00`);
  if (Number.isNaN(date.getTime())) return false;
  const today = new Date();
  today.setHours(23, 59, 59, 999);
  return date <= today;
}

function isValidCode(code) {
  return /^\d{8,14}$/.test(String(code ?? '').trim());
}

function validateExpedition(v) {
  const e = {};
  const year = Number(v.year);
  if (!Number.isInteger(year) || year < 1800 || year > new Date().getFullYear()) {
    e.year = 'Enter a whole year between 1800 and this year.';
  }
  if (!isTextLength(v.name, 3, 80)) e.name = 'Name must be 3 to 80 characters.';
  if (!isTextLength(v.leader, 2, 60)) e.leader = 'Leader must be 2 to 60 characters.';
  if (!isTextLength(v.vessel, 2, 60)) e.vessel = 'Vessel must be 2 to 60 characters.';
  if (!isNumberInRange(v.depthM, 0, 11000)) e.depthM = 'Depth must be a number from 0 to 11,000 m.';
  if (!isTextLength(v.findings, 5, 300)) e.findings = 'Findings must be 5 to 300 characters.';
  return e;
}

function validateSighting(v) {
  const e = {};
  if (!isTextLength(v.species, 3, 60)) e.species = 'Choose or type a species name (3 to 60 characters).';
  if (!isNumberInRange(v.lat, -90, 90)) e.lat = 'Latitude must be a number from -90 to 90.';
  if (!isNumberInRange(v.lon, -180, 180)) e.lon = 'Longitude must be a number from -180 to 180.';
  if (!isPastOrToday(v.date)) e.date = 'Pick a date that is today or earlier.';
  if (!isNumberInRange(v.depthM, 0, 11000)) e.depthM = 'Depth must be a number from 0 to 11,000 m.';
  if (!isTextLength(v.location, 3, 80)) e.location = 'Location must be 3 to 80 characters.';
  if (!isTextLength(v.notes, 0, 300)) e.notes = 'Notes can be at most 300 characters.';
  return e;
}

function validatePhotoFile(file) {
  if (!file) return {};
  if (!String(file.type).startsWith('image/')) return { photo: 'Only image files can be attached.' };
  if (file.size > MAX_PHOTO_BYTES) return { photo: 'Photo must be 1 MB or smaller.' };
  return {};
}

function validateCatch(v, zoneIds) {
  const e = {};
  if (!isPastOrToday(v.date)) e.date = 'Pick a date that is today or earlier.';
  if (!zoneIds.includes(v.zoneId)) e.zoneId = 'Choose a fishing zone.';
  if (!isTextLength(v.species, 2, 60)) e.species = 'Species must be 2 to 60 characters.';
  if (!isNumberInRange(v.kg, 0.1, 5000)) e.kg = 'Catch must be between 0.1 and 5,000 kg.';
  return e;
}

function validateReport(v) {
  const e = {};
  if (!isNumberInRange(v.severity, 1, 5)) e.severity = 'Severity must be a whole number from 1 to 5.';
  if (!isTextLength(v.location, 3, 80)) e.location = 'Location must be 3 to 80 characters.';
  if (!isTextLength(v.description, 10, 400)) e.description = 'Description must be 10 to 400 characters.';
  return e;
}

function validatePlanItem(text) {
  const e = {};
  if (!isTextLength(text, 3, 60)) e.text = 'Checklist item must be 3 to 60 characters.';
  return e;
}

BI.val = { MAX_PHOTO_BYTES, hasErrors, isTextLength, isNumberInRange, isPastOrToday, isValidCode, validateExpedition, validateSighting, validatePhotoFile, validateCatch, validateReport, validatePlanItem };
})((window.BI = window.BI || {}));
