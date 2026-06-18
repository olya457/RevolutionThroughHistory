import React, {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {
  Image,
  Platform,
  Pressable,
  Share,
  StyleSheet,
  Text,
  UIManager,
  View,
  StatusBar,
  type LayoutChangeEvent,
} from 'react-native';
import {FadeInView, PulseDot} from '../components/AnimatedView';
import {FilterChips} from '../components/Controls';
import {IconButton} from '../components/IconButton';
import {PrimaryButton} from '../components/PrimaryButton';
import {atlasStops, atlasStopsById} from '../data/atlasStops';
import {hasFavorite, hasVisited} from '../storage/appStorage';
import {colors, radii, spacing} from '../theme';
import type {FavoriteState, JourneyState, AtlasStop} from '../types';
import {formatCoordinates} from '../utils/format';

type Props = {
  favorites: FavoriteState;
  journey: JourneyState;
  focusedLocationId?: string | null;
  onOpenLocation: (location: AtlasStop) => void;
  onToggleFavorite: (id: string) => void;
  onToggleVisited: (id: string) => void;
};

type Region = {
  latitude: number;
  longitude: number;
  latitudeDelta: number;
  longitudeDelta: number;
};

type MapRef = {
  animateToRegion?: (region: Region, duration?: number) => void;
};

type NativeMapComponents = {
  MapView: React.ComponentType<any>;
  Marker: React.ComponentType<any>;
  ProviderGoogle?: string;
};

type MapFilter = 'all' | 'saved' | 'visited';

const tileSize = 256;
const fallbackZoom = 4;
const fallbackTileBounds = {
  minX: 7,
  maxX: 10,
  minY: 3,
  maxY: 8,
};
const fallbackTileWidth =
  (fallbackTileBounds.maxX - fallbackTileBounds.minX + 1) * tileSize;
const fallbackTileHeight =
  (fallbackTileBounds.maxY - fallbackTileBounds.minY + 1) * tileSize;
const fallbackTiles = Array.from(
  {length: fallbackTileBounds.maxX - fallbackTileBounds.minX + 1},
  (_, xIndex) =>
    Array.from(
      {length: fallbackTileBounds.maxY - fallbackTileBounds.minY + 1},
      (_tile, yIndex) => ({
        x: fallbackTileBounds.minX + xIndex,
        y: fallbackTileBounds.minY + yIndex,
      }),
    ),
).flat();
const initialRegion: Region = {
  latitude: 50.6,
  longitude: 16.4,
  latitudeDelta: 21,
  longitudeDelta: 38,
};
const minRegionDelta = {
  latitudeDelta: 1.2,
  longitudeDelta: 1.8,
};
const maxRegionDelta = {
  latitudeDelta: 25,
  longitudeDelta: 45,
};

let cachedNativeMaps: NativeMapComponents | null | undefined;

function hasNativeViewConfig(name: string) {
  try {
    return Boolean(UIManager.getViewManagerConfig?.(name));
  } catch {
    return false;
  }
}

function getNativeMaps() {
  if (cachedNativeMaps !== undefined) {
    return cachedNativeMaps;
  }

  try {
    const maps = require('react-native-maps');

    if (
      maps.default &&
      maps.Marker &&
      hasNativeViewConfig('AIRMap') &&
      hasNativeViewConfig('AIRMapMarker')
    ) {
      cachedNativeMaps = {
        MapView: maps.default,
        Marker: maps.Marker,
        ProviderGoogle: maps.PROVIDER_GOOGLE,
      };
    } else {
      cachedNativeMaps = null;
    }
  } catch {
    cachedNativeMaps = null;
  }

  return cachedNativeMaps;
}

function longitudeToTileX(longitude: number) {
  return ((longitude + 180) / 360) * 2 ** fallbackZoom;
}

function latitudeToTileY(latitude: number) {
  const radians = (latitude * Math.PI) / 180;

  return (
    ((1 - Math.log(Math.tan(radians) + 1 / Math.cos(radians)) / Math.PI) / 2) *
    2 ** fallbackZoom
  );
}

type MapLayout = {
  width: number;
  height: number;
};

type TileFrame = {
  left: number;
  top: number;
  width: number;
  height: number;
  scale: number;
};

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function getZoomedRegion(region: Region, multiplier: number): Region {
  return {
    ...region,
    latitudeDelta: clamp(
      region.latitudeDelta * multiplier,
      minRegionDelta.latitudeDelta,
      maxRegionDelta.latitudeDelta,
    ),
    longitudeDelta: clamp(
      region.longitudeDelta * multiplier,
      minRegionDelta.longitudeDelta,
      maxRegionDelta.longitudeDelta,
    ),
  };
}

function getTileFrame(layout: MapLayout, region: Region): TileFrame {
  const tileAspect = fallbackTileWidth / fallbackTileHeight;
  const layoutAspect = layout.width / layout.height;
  const baseWidth =
    layoutAspect > tileAspect ? layout.width : layout.height * tileAspect;
  const baseScale = baseWidth / fallbackTileWidth;
  const zoomScale = initialRegion.longitudeDelta / region.longitudeDelta;
  const scale = baseScale * zoomScale;
  const centerX =
    (longitudeToTileX(region.longitude) - fallbackTileBounds.minX) * tileSize;
  const centerY =
    (latitudeToTileY(region.latitude) - fallbackTileBounds.minY) * tileSize;

  return {
    width: fallbackTileWidth * scale,
    height: fallbackTileHeight * scale,
    left: layout.width / 2 - centerX * scale,
    top: layout.height / 2 - centerY * scale,
    scale,
  };
}

function markerPosition(location: AtlasStop, frame: TileFrame) {
  const x =
    (longitudeToTileX(location.coordinates.longitude) -
      fallbackTileBounds.minX) *
    tileSize *
    frame.scale;
  const y =
    (latitudeToTileY(location.coordinates.latitude) - fallbackTileBounds.minY) *
    tileSize *
    frame.scale;

  return {
    left: frame.left + x,
    top: frame.top + y,
  };
}

function tileUri(x: number, y: number) {
  return `https://tile.openstreetmap.org/${fallbackZoom}/${x}/${y}.png`;
}

function tilePosition(tile: {x: number; y: number}, frame: TileFrame) {
  return {
    left: frame.left + (tile.x - fallbackTileBounds.minX) * tileSize * frame.scale,
    top: frame.top + (tile.y - fallbackTileBounds.minY) * tileSize * frame.scale,
    width: tileSize * frame.scale,
    height: tileSize * frame.scale,
  };
}

function MapPin({active, visited}: {active?: boolean; visited?: boolean}) {
  return (
    <View style={[styles.pinWrap, active && styles.pinWrapActive]}>
      <View
        style={[
          styles.pinHead,
          visited && styles.pinHeadVisited,
          active && styles.pinHeadActive,
        ]}>
        {visited ? <PulseDot /> : <View style={styles.pinDot} />}
      </View>
      <View style={[styles.pinPoint, visited && styles.pinPointVisited]} />
    </View>
  );
}

export function MapScreen({
  favorites,
  journey,
  focusedLocationId,
  onOpenLocation,
  onToggleFavorite,
  onToggleVisited,
}: Props) {
  const NativeMaps = getNativeMaps();
  const mapRef = useRef<MapRef | null>(null);
  const [selected, setSelected] = useState<AtlasStop | null>(null);
  const [filter, setFilter] = useState<MapFilter>('all');
  const [currentRegion, setCurrentRegion] = useState<Region>(initialRegion);
  const [mapLayout, setMapLayout] = useState<MapLayout | null>(null);
  const visibleLocations = useMemo(
    () =>
      atlasStops.filter(location => {
        if (filter === 'saved') {
          return hasFavorite(favorites, 'location', location.id);
        }

        if (filter === 'visited') {
          return hasVisited(journey, location.id);
        }

        return true;
      }),
    [favorites, filter, journey],
  );
  const tileFrame = useMemo(
    () => (mapLayout ? getTileFrame(mapLayout, currentRegion) : null),
    [currentRegion, mapLayout],
  );

  const moveToRegion = useCallback((region: Region) => {
    setCurrentRegion(region);
    mapRef.current?.animateToRegion?.(region, 350);
  }, []);

  const chooseLocation = useCallback(
    (location: AtlasStop) => {
      setSelected(location);
      moveToRegion({
        ...location.coordinates,
        latitudeDelta: 3.8,
        longitudeDelta: 4.8,
      });
    },
    [moveToRegion],
  );

  const zoomIn = useCallback(() => {
    moveToRegion(getZoomedRegion(currentRegion, 0.58));
  }, [currentRegion, moveToRegion]);

  const zoomOut = useCallback(() => {
    moveToRegion(getZoomedRegion(currentRegion, 1.72));
  }, [currentRegion, moveToRegion]);

  const resetMap = useCallback(() => {
    moveToRegion(initialRegion);
  }, [moveToRegion]);

  const handleMapLayout = useCallback((event: LayoutChangeEvent) => {
    const {width, height} = event.nativeEvent.layout;

    setMapLayout(current => {
      if (current?.width === width && current.height === height) {
        return current;
      }

      return {width, height};
    });
  }, []);

  useEffect(() => {
    if (!focusedLocationId) {
      return;
    }

    const location = atlasStopsById[focusedLocationId];

    if (location) {
      setFilter('all');
      chooseLocation(location);
    }
  }, [chooseLocation, focusedLocationId]);

  useEffect(() => {
    if (
      selected &&
      !visibleLocations.some(location => location.id === selected.id)
    ) {
      setSelected(null);
    }
  }, [selected, visibleLocations]);

  return (
    <View style={styles.root}>
      <StatusBar
        translucent
        backgroundColor="transparent"
        barStyle="light-content"
      />
      <View style={styles.mapShell} onLayout={handleMapLayout}>
        {NativeMaps ? (
          <NativeMaps.MapView
            ref={mapRef}
            style={styles.map}
            initialRegion={initialRegion}
            loadingEnabled
            loadingBackgroundColor={colors.panel}
            loadingIndicatorColor={colors.borderActive}
            mapType="standard"
            provider={
              Platform.OS === 'android' ? NativeMaps.ProviderGoogle : undefined
            }
            showsCompass={false}
            showsUserLocation={false}
            toolbarEnabled={false}
            onRegionChangeComplete={(region: Region) =>
              setCurrentRegion(region)
            }>
            {visibleLocations.map(location => (
              <NativeMaps.Marker
                key={location.id}
                coordinate={location.coordinates}
                onPress={() => chooseLocation(location)}>
                <MapPin
                  active={selected?.id === location.id}
                  visited={hasVisited(journey, location.id)}
                />
              </NativeMaps.Marker>
            ))}
          </NativeMaps.MapView>
        ) : (
          <View style={styles.staticMap}>
            {tileFrame
              ? fallbackTiles.map(tile => (
                  <Image
                    key={`${tile.x}:${tile.y}`}
                    source={{uri: tileUri(tile.x, tile.y)}}
                    resizeMode="stretch"
                    style={[styles.mapTile, tilePosition(tile, tileFrame)]}
                  />
                ))
              : null}
            {tileFrame
              ? visibleLocations.map(location => {
                  const marker = markerPosition(location, tileFrame);

                  return (
                    <Pressable
                      key={location.id}
                      hitSlop={12}
                      onPress={() => chooseLocation(location)}
                      style={[styles.staticMarker, marker]}>
                      <MapPin
                        active={selected?.id === location.id}
                        visited={hasVisited(journey, location.id)}
                      />
                    </Pressable>
                  );
                })
              : null}
            <Text style={styles.mapAttribution}>OpenStreetMap</Text>
          </View>
        )}
      </View>
      <View pointerEvents="none" style={styles.headerOverlay}>
        <Text style={styles.screenTitle}>Live Map</Text>
        <Text style={styles.screenSubtitle}>
          {visibleLocations.length} visible route stops
        </Text>
      </View>
      <View style={styles.filterOverlay}>
        <FilterChips
          value={filter}
          onChange={setFilter}
          options={[
            {label: 'All', value: 'all'},
            {label: 'Saved', value: 'saved'},
            {label: 'Visited', value: 'visited'},
          ]}
          style={styles.filterChips}
        />
      </View>
      <View style={styles.controls}>
        <IconButton
          icon="＋"
          label="Zoom in"
          onPress={zoomIn}
          style={styles.controlButton}
        />
        <IconButton
          icon="−"
          label="Zoom out"
          onPress={zoomOut}
          style={styles.controlButton}
        />
        <IconButton
          icon="◎"
          label="Reset map"
          onPress={resetMap}
          style={styles.controlButton}
        />
      </View>
      {selected ? (
        <FadeInView style={styles.panel} distance={20}>
          <IconButton
            icon="✕"
            label="Close selected location"
            onPress={() => setSelected(null)}
            style={styles.close}
          />
          <View style={styles.imageFrame}>
            <Image
              source={selected.image}
              resizeMode="stretch"
              style={styles.image}
            />
          </View>
          <View style={styles.panelBody}>
            <View style={styles.row}>
              <View style={styles.textColumn}>
                <Text style={styles.title}>{selected.title}</Text>
                <Text style={styles.meta}>
                  {selected.city}, {selected.country} · {selected.era}
                </Text>
                <Text style={styles.coords}>{formatCoordinates(selected)}</Text>
              </View>
              <View style={styles.actions}>
                <IconButton
                  icon="🔗"
                  label="Share location"
                  onPress={() =>
                    Share.share({
                      title: selected.title,
                      message: `${selected.title}\n${formatCoordinates(
                        selected,
                      )}\n${selected.summary}`,
                    })
                  }
                />
                <IconButton
                  icon={
                    hasFavorite(favorites, 'location', selected.id)
                      ? '💜'
                      : '🤍'
                  }
                  label="Favorite location"
                  active={hasFavorite(favorites, 'location', selected.id)}
                  onPress={() => onToggleFavorite(selected.id)}
                />
              </View>
            </View>
            <Text style={styles.summary}>{selected.summary}</Text>
            <Text style={styles.routeHint}>{selected.routeHint}</Text>
            <View style={styles.panelButtons}>
              <PrimaryButton
                title="View"
                variant="soft"
                onPress={() => onOpenLocation(selected)}
                style={styles.panelButton}
              />
              <Pressable
                onPress={() => onToggleVisited(selected.id)}
                style={({pressed}) => [
                  styles.visitedButton,
                  hasVisited(journey, selected.id) && styles.visitedButtonOn,
                  pressed && styles.pressed,
                ]}>
                {hasVisited(journey, selected.id) ? <PulseDot /> : null}
                <Text
                  style={[
                    styles.visitedButtonText,
                    hasVisited(journey, selected.id) &&
                      styles.visitedButtonTextOn,
                  ]}>
                  {hasVisited(journey, selected.id) ? 'Visited' : 'Visit'}
                </Text>
              </Pressable>
            </View>
          </View>
        </FadeInView>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background,
  },
  mapShell: {
    ...StyleSheet.absoluteFillObject,
    overflow: 'hidden',
    backgroundColor: colors.panel,
  },
  map: {
    ...StyleSheet.absoluteFillObject,
  },
  staticMap: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#d6dfd8',
    overflow: 'hidden',
  },
  mapTile: {
    position: 'absolute',
  },
  mapAttribution: {
    position: 'absolute',
    right: 8,
    bottom: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    overflow: 'hidden',
    color: '#263335',
    backgroundColor: 'rgba(255, 255, 255, 0.72)',
    fontSize: 10,
    fontWeight: '700',
  },
  headerOverlay: {
    position: 'absolute',
    left: spacing.pageX,
    right: spacing.pageX,
    top: Platform.OS === 'android' ? 40 : 64,
  },
  screenTitle: {
    color: colors.text,
    fontSize: 42,
    lineHeight: 48,
    fontWeight: '800',
    textShadowColor: 'rgba(0, 0, 0, 0.48)',
    textShadowOffset: {width: 0, height: 2},
    textShadowRadius: 8,
  },
  screenSubtitle: {
    color: colors.text,
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '800',
    textShadowColor: 'rgba(0, 0, 0, 0.48)',
    textShadowOffset: {width: 0, height: 1},
    textShadowRadius: 5,
  },
  filterOverlay: {
    position: 'absolute',
    left: spacing.pageX,
    right: 86,
    top: Platform.OS === 'android' ? 104 : 128,
  },
  filterChips: {
    paddingVertical: 0,
  },
  controls: {
    position: 'absolute',
    right: spacing.pageX,
    top: Platform.OS === 'android' ? 108 : 132,
    gap: 10,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: 'rgba(247, 244, 234, 0.18)',
    backgroundColor: 'rgba(23, 29, 32, 0.88)',
    padding: 6,
    shadowColor: colors.shadow,
    shadowOffset: {width: 0, height: 10},
    shadowOpacity: 0.24,
    shadowRadius: 16,
    elevation: 12,
  },
  controlButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(42, 52, 55, 0.92)',
    borderWidth: 1,
    borderColor: 'rgba(47, 184, 165, 0.42)',
  },
  pinWrap: {
    width: 38,
    height: 48,
    alignItems: 'center',
    justifyContent: 'flex-start',
  },
  pinWrapActive: {
    transform: [{scale: 1.14}],
  },
  pinHead: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primaryStrong,
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.76)',
    shadowColor: colors.shadow,
    shadowOffset: {width: 0, height: 6},
    shadowOpacity: 0.24,
    shadowRadius: 8,
    elevation: 6,
  },
  pinHeadActive: {
    backgroundColor: colors.primaryStrong,
  },
  pinHeadVisited: {
    backgroundColor: colors.primary,
  },
  pinDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.background,
  },
  pinPoint: {
    width: 0,
    height: 0,
    marginTop: -2,
    borderLeftWidth: 6,
    borderRightWidth: 6,
    borderTopWidth: 12,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderTopColor: colors.primaryStrong,
  },
  pinPointVisited: {
    borderTopColor: colors.primary,
  },
  staticMarker: {
    position: 'absolute',
    width: 38,
    height: 48,
    marginLeft: -19,
    marginTop: -45,
    alignItems: 'center',
    justifyContent: 'center',
  },
  panel: {
    position: 'absolute',
    left: spacing.pageX,
    right: spacing.pageX,
    bottom: 94 + spacing.navBottom,
    borderRadius: radii.md,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: 'rgba(32, 40, 43, 0.96)',
  },
  close: {
    position: 'absolute',
    right: 8,
    top: 8,
    zIndex: 2,
    backgroundColor: 'rgba(16, 19, 22, 0.82)',
  },
  imageFrame: {
    width: '100%',
    aspectRatio: 2.3,
    overflow: 'hidden',
    backgroundColor: colors.panel,
  },
  image: {
    ...StyleSheet.absoluteFillObject,
    width: undefined,
    height: undefined,
  },
  panelBody: {
    padding: 14,
    gap: 10,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 8,
  },
  textColumn: {
    flex: 1,
    minWidth: 0,
  },
  title: {
    color: colors.text,
    fontSize: 18,
    lineHeight: 23,
    fontWeight: '700',
  },
  meta: {
    color: colors.primary,
    fontSize: 12,
    lineHeight: 17,
    fontWeight: '800',
  },
  coords: {
    color: colors.textDim,
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '700',
    marginTop: 2,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  summary: {
    color: colors.textMuted,
    fontSize: 14,
    lineHeight: 21,
  },
  routeHint: {
    color: colors.text,
    fontSize: 13,
    lineHeight: 20,
  },
  panelButtons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
  },
  panelButton: {
    flex: 1,
  },
  visitedButton: {
    minHeight: 44,
    borderRadius: radii.sm,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.panel,
    paddingHorizontal: 13,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  visitedButtonOn: {
    borderColor: colors.primary,
    backgroundColor: 'rgba(47, 184, 165, 0.16)',
  },
  visitedButtonText: {
    color: colors.textMuted,
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '800',
  },
  visitedButtonTextOn: {
    color: colors.text,
  },
  pressed: {
    opacity: 0.72,
  },
});
