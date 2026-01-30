import 'mapbox-gl/dist/mapbox-gl.css';
import Map, { Marker } from 'react-map-gl';
import { Badge } from '@/components/ui/badge';

const token = import.meta.env.VITE_MAPBOX_TOKEN;

export const MapSection = ({ geo }: { geo: string[] }) => {
  if (!token) {
    return (
      <div className="relative overflow-hidden rounded-2xl border border-border bg-panel/60">
        <div className="absolute inset-0 opacity-70 [background-image:radial-gradient(circle_at_1px_1px,rgba(148,163,184,0.18)_1px,transparent_0)] [background-size:22px_22px]" />
        <div className="absolute inset-0 bg-gradient-to-br from-accent/10 via-transparent to-accent2/10" />
        <div className="relative flex h-64 flex-col justify-between p-5">
          <div>
            <p className="text-sm font-semibold text-text">Geo coverage</p>
            <p className="mt-1 text-xs text-subtext">
              Mapbox is not configured. Set <span className="font-semibold">MAPBOX_TOKEN</span> in{' '}
              <span className="font-semibold">infra/.env</span> to enable the interactive map.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {geo.slice(0, 6).map((region) => (
              <Badge key={region} variant="accent">
                {region}
              </Badge>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-border">
      <Map
        mapboxAccessToken={token}
        initialViewState={{ longitude: -98.35, latitude: 39.5, zoom: 2.8 }}
        mapStyle="mapbox://styles/mapbox/dark-v11"
        style={{ width: '100%', height: 260 }}
      >
        <Marker longitude={-73.98} latitude={40.75}>
          <Badge variant="accent">NYC</Badge>
        </Marker>
      </Map>
    </div>
  );
};
