/* SHINY jewellery brand palette — approved warm ivory / dusty rose / champagne gold. */
const primary = {
  50: '#FBF4F2',
  100: '#F3E9E5',
  200: '#E9D6D1',
  300: '#DDC0B9',
  400: '#CDA49B',
  500: '#B98278',
  600: '#A06C63',
  700: '#805C52',
  800: '#62453D',
  900: '#46302A',
  950: '#2E1F1B',
};

const secondary = {
  50: '#FAF6EC',
  100: '#F3EAD3',
  200: '#E8D7AC',
  300: '#D9C083',
  400: '#C9AA70',
  500: '#B89A63',
  600: '#9C8050',
  700: '#7C653F',
  800: '#5B4A2F',
  900: '#3B301F',
  950: '#241D13',
};

const warm = {
  0: '#FFFFFF',
  50: '#FAF8F5',
  100: '#F4F1EC',
  150: '#EFEBE5',
  200: '#E8E2DC',
  300: '#D8D1C9',
  400: '#B8B0A9',
  500: '#77716C',
  600: '#5C5651',
  700: '#443F3B',
  800: '#292624',
  900: '#1C1A18',
  950: '#121110',
};

const blush = {
  DEFAULT: '#F3E9E5',
  soft: '#F8F1EE',
  strong: '#E5CFC8',
};

const cream = {
  DEFAULT: '#FAF8F5',
  soft: '#FFFFFF',
};

const colors = {
  primary: {
    ...primary,
    lighter: primary[100],
    light: primary[300],
    main: primary[500],
    dark: primary[700],
    darker: primary[900],
  },
  secondary: {
    ...secondary,
    lighter: secondary[100],
    light: secondary[300],
    main: secondary[500],
    dark: secondary[700],
    darker: secondary[900],
  },
  warm,
  blush,
  cream,
};

module.exports = { colors };
