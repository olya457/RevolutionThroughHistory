import {Platform} from 'react-native';
import type {AtlasStop} from '../types';

export function formatCoordinates(location: AtlasStop) {
  const {latitude, longitude} = location.coordinates;
  return `${latitude.toFixed(4)},  ${longitude.toFixed(4)}`;
}

export function mapsLabel() {
  return Platform.OS === 'ios' ? 'Open in Apple Maps' : 'Open in Maps';
}

export function mapUrl(location: AtlasStop) {
  const {latitude, longitude} = location.coordinates;
  const encodedTitle = encodeURIComponent(location.title);

  if (Platform.OS === 'ios') {
    return `http://maps.apple.com/?ll=${latitude},${longitude}&q=${encodedTitle}`;
  }

  return `geo:${latitude},${longitude}?q=${latitude},${longitude}(${encodedTitle})`;
}
