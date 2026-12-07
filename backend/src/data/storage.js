/**
 * Storage helper – read from and write to data.json.
 * All components use this module for persistence.
 */

const fs = require('fs');
const path = require('path');

const DATA_PATH = path.join(__dirname, '..', '..', 'data', 'data.json');

/**
 * Read the full data object from data.json.
 * @returns {Promise<Object>} Parsed JSON data
 */
function readData() {
  return new Promise((resolve, reject) => {
    fs.readFile(DATA_PATH, 'utf8', (err, raw) => {
      if (err) return reject(err);
      try {
        const data = JSON.parse(raw);
        resolve(data);
      } catch (e) {
        reject(e);
      }
    });
  });
}

/**
 * Write the full data object to data.json.
 * @param {Object} data - Full data object (all arrays)
 * @returns {Promise<void>}
 */
function writeData(data) {
  return new Promise((resolve, reject) => {
    const json = JSON.stringify(data, null, 2);
    fs.writeFile(DATA_PATH, json, 'utf8', (err) => {
      if (err) return reject(err);
      resolve();
    });
  });
}

/**
 * Get the next ID for a given array by finding max existing ID + 1.
 * @param {Array} arr - Array of objects with *ID property
 * @param {string} idKey - e.g. 'PantryItemID', 'ReminderID'
 * @returns {number}
 */
function getNextId(arr, idKey) {
  if (!arr || arr.length === 0) return 1;
  const max = Math.max(...arr.map((o) => Number(o[idKey]) || 0));
  return max + 1;
}

module.exports = {
  readData,
  writeData,
  getNextId,
  DATA_PATH,
};
