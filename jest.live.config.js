const base = require('./jest.config')

/** @type {import("jest").Config} **/
module.exports = {
  ...base,
  testPathIgnorePatterns: ['/node_modules/'],
  testMatch: ['<rootDir>/src/live/**/*.live.test.ts'],
  // The suite is one serial run. Each turn aborts on its own after 3 minutes.
  testTimeout: 2 * 60 * 60 * 1000,
}
