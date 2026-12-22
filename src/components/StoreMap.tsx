import { useEffect, useState } from 'react';
import { APIProvider, AdvancedMarker, Map as GoogleMap, Pin } from '@vis.gl/react-google-maps';
import { MapPin, ExternalLink } from 'lucide-react';
import { useStore } from '../lib/storeContext';

export function StoreMap() {
  const { settings } = useStore();
  const [quotaReached, setQuotaReached] = useState(false);
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined;

  const lat = Number.isFinite(settings.latitude) ? settings.latitude : 34.0837;
  const lng = Number.isFinite(settings.longitude) ? settings.longitude : -118.3749;
  const center = { lat, lng };
  const directionsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(settings.address)}`;

  useEffect(() => {
    const onQuota = () => setQuotaReached(true);
    window.addEventListener('gmp-quota-exceeded', onQuota);
    return () => window.removeEventListener('gmp-quota-exceeded', onQuota);
  }, []);

  if (!apiKey || quotaReached) {
    return (
      <div className="w-full h-[380px] rounded-2xl border border-[#E7D2D9] bg-[#F7ECF0] flex flex-col items-center justify-center p-8 text-center">
        <MapPin className="w-8 h-8 text-[#54162B] mb-3" />
        <h3 className="font-serif text-xl text-[#2C131C]">{settings.brandName} Boutique</h3>
        <p className="mt-2 text-sm text-[#694955] max-w-sm">{settings.address}</p>
        <p className="mt-1 text-xs text-[#8A6170]">{settings.openingHours}</p>
        <a
          href={directionsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#54162B] text-white text-xs font-medium hover:bg-[#6D1F3A] transition-colors"
        >
          Open in Google Maps
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>
    );
  }

  return (
    <div className="w-full h-[380px] rounded-2xl overflow-hidden border border-[#E7D2D9] relative bg-[#F7ECF0]">
      <APIProvider apiKey={apiKey} language="en" region="US">
        <GoogleMap
          mapId="DEMO_MAP_ID"
          internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
          defaultCenter={center}
          center={center}
          defaultZoom={15}
          gestureHandling="cooperative"
          className="w-full h-full"
        >
          <AdvancedMarker position={center} title={settings.brandName}>
            <Pin background="#54162B" borderColor="#FDF9F7" glyphColor="#FDF9F7" />
          </AdvancedMarker>
        </GoogleMap>
      </APIProvider>
      <a
        href={directionsUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="absolute bottom-4 left-4 glass-surface px-4 py-2 rounded-full text-xs font-medium text-[#54162B] border border-[#E7D2D9] shadow-sm inline-flex items-center gap-1.5 hover:bg-white transition-colors"
      >
        <MapPin className="w-3.5 h-3.5" />
        Get Directions
      </a>
    </div>
  );
}
