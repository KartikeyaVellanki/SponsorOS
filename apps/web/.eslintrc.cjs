module.exports = {
  root: true,
  parser: '@typescript-eslint/parser',
  plugins: ['@typescript-eslint', 'react', 'react-hooks', 'react-refresh'],
  extends: [
    'eslint:recommended',
    'plugin:react/recommended',
    'plugin:react-hooks/recommended',
    'plugin:@typescript-eslint/recommended',
    'prettier',
  ],
  env: { browser: true, es2021: true },
  settings: { react: { version: 'detect' } },
  rules: {
    // React 17+ JSX transform
    'react/react-in-jsx-scope': 'off',
    'react/jsx-uses-react': 'off',
    // We rely on TS types instead of runtime prop-types.
    'react/prop-types': 'off',
  },
  ignorePatterns: ['dist', 'node_modules'],
};
