module.exports = {
  roots: ['<rootDir>/src', '<rootDir>/tests'],
  testEnvironment: 'node',
  // ts-jest 29: options go in the transform entry (globals['ts-jest'] is deprecated)
  transform: {
    // tsconfig.json plus what jest needs (ts-jest merges these over the file)
    '^.+\\.tsx?$': [
      'ts-jest',
      { tsconfig: { module: 'commonjs', target: 'es2020' } },
    ],
  },
  // Keep the jest 27 snapshot format so the committed snapshots still match
  // (jest 29 changed the defaults of escapeString and printBasicPrototype)
  snapshotFormat: {
    escapeString: true,
    printBasicPrototype: true,
  },
  // src imports use .js extensions (needed for ESM output); map them back to the .ts files
  moduleNameMapper: { '^(\\.{1,2}/.*)\\.js$': '$1' },
  testRegex: '(test|spec)\\.(jsx?|tsx?)$',
  moduleFileExtensions: ['js', 'json', 'jsx', 'node', 'ts', 'tsx'],
  collectCoverage: true,
  coverageDirectory: '<rootDir>/reports/jest',
  coverageReporters: ['lcov', 'text-summary', 'html'],
  collectCoverageFrom: ['src/**/*.{ts,tsx}'],
  cacheDirectory: '<rootDir>/node_modules/.cache/jest',
};
