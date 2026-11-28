// Bundle the cases the way a webpack app (targeting Node) would consume image-q,
// then run the bundle with node:test.
const path = require('node:path');

module.exports = {
  name: 'main',
  entry: './src/webpack-entry.js',
  target: 'node',
  output: {
    path: path.resolve(__dirname, 'dist/webpack'),
    filename: 'main.js',
    libraryTarget: 'commonjs',
  },
  mode: 'development',
  devtool: false,
};
