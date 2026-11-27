import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet'
import L from 'leaflet'

const markerIcon = new L.Icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
})

export default function MapView({ points, center, onSelect }) {
  return (
    <div className="map-wrap">
      <MapContainer center={center} zoom={13} scrollWheelZoom className="map">
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {points.filter(p => Number.isFinite(Number(p.latitude)) && Number.isFinite(Number(p.longitude))).map(point => (
          <Marker
            key={point.id}
            position={[Number(point.latitude), Number(point.longitude)]}
            icon={markerIcon}
            eventHandlers={{ click: () => onSelect?.(point) }}
          >
            <Popup>
              <strong>{point.nome_ponto}</strong><br />
              Dificuldade: {point.dificuldade || 'Leve'}
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  )
}
