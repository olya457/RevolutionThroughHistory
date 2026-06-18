import {Platform} from 'react-native';

const appColors = {
  background: '#321a80ff',
  backgroundAlt: '#15100f',
  panel: '#171d20',
  panelSoft: '#20282b',
  panelStrong: '#2a3437',
  border: '#344246',
  borderActive: '#f2b84b',
  primary: '#2fb8a5',
  primaryStrong: '#f2b84b',
  text: '#f7f4ea',
  textMuted: '#aeb9b8',
  textDim: '#778482',
  green: '#55c77a',
  red: '#d96262',
  shadow: '#000000',
};

const appSpacing = {
  pageX: 20,
  navBottom: Platform.OS === 'android' ? 30 : 20,
  androidTop: Platform.OS === 'android' ? 30 : 22,
};

const appRadii = {
  sm: 8,
  md: 12,
  lg: 18,
};

export const colors = appColors;
export const spacing = appSpacing;
export const radii = appRadii;

export default {
  colors: appColors,
  spacing: appSpacing,
  radii: appRadii,
};
