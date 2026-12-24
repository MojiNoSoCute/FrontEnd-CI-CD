import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  ChevronLeft,
  ChevronDown,
  Bus,
  Maximize2,
  Layers,
  Volume2,
  VolumeX,
  LogIn,
  Plus,
  Minus,
  Crosshair,
  MapPin,
  CheckCircle2,
  X,
  Users,
  Info,
} from 'lucide-react';

// ============================================================================
// DATA: 16 Campus Tram Stops around NPRU (Nakhon Pathom Rajabhat University)
// ============================================================================
const STOPS_DATA = [
  { id: 1, name: 'ประตูหน้ามหาวิทยาลัย (ฝั่งถนนมาลัยแมน)', short: 'ประตูหน้า ม.', lat: 13.8392, lng: 100.0222 },
  { id: 2, name: 'อาคารเฉลิมพระเกียรติ 50 พรรษา', short: 'อาคาร 50 พรรษา', lat: 13.8396, lng: 100.0235 },
  { id: 3, name: 'คณะครุศาสตร์ (ตึก 15)', short: 'คณะครุศาสตร์', lat: 13.8389, lng: 100.0241 },
  { id: 4, name: 'ศูนย์ภาษาฯ · ปิ่นเกลียว (LI)', short: 'ศูนย์ภาษาฯ · ปิ่นเกลียว (LI)', lat: 13.8382, lng: 100.0246 },
  { id: 5, name: 'สำนักวิทยบริการและเทคโนโลยีสารสนเทศ', short: 'ห้องสมุดกลาง', lat: 13.8391, lng: 100.0261 },
  { id: 6, name: 'อาคารสิริวรปัญญา (ศูนย์ประชุม)', short: 'อาคารสิริวรปัญญา', lat: 13.8377, lng: 100.0252 },
  { id: 7, name: 'คณะมนุษยศาสตร์และสังคมศาสตร์', short: 'คณะมนุษยศาสตร์ฯ', lat: 13.8371, lng: 100.0273 },
  { id: 8, name: 'อาคารเรียนรวม 1 (ตึก A)', short: 'อาคารเรียนรวม 1', lat: 13.8381, lng: 100.0267 },
  { id: 9, name: 'คณะวิทยาศาสตร์และเทคโนโลยี', short: 'คณะวิทยาศาสตร์ฯ', lat: 13.8364, lng: 100.0282 },
  { id: 10, name: 'หอพักนักศึกษาใน (อาคาร A/B)', short: 'หอพักนักศึกษา', lat: 13.8355, lng: 100.0275 },
  { id: 11, name: 'โรงอาหารกลาง (Canteen)', short: 'โรงอาหารกลาง', lat: 13.8361, lng: 100.0259 },
  { id: 12, name: 'อาคารปิ่นเกลียว (สำนักงานอธิการบดี)', short: 'สนง.อธิการบดี', lat: 13.8373, lng: 100.0255 },
  { id: 13, name: 'สนามกีฬากลางมหาวิทยาลัย', short: 'สนามกีฬากลาง', lat: 13.8365, lng: 100.0249 },
  { id: 14, name: 'คณะวิทยาการจัดการ', short: 'คณะวิทยาการจัดการ', lat: 13.8363, lng: 100.0244 },
  { id: 15, name: 'คณะพยาบาลศาสตร์', short: 'คณะพยาบาลศาสตร์', lat: 13.8369, lng: 100.0235 },
  { id: 16, name: 'ลานจอดรถฝั่งตะวันตก (ประตู 2)', short: 'ลานจอดรถประตู 2', lat: 13.8378, lng: 100.0228 },
];

const LOOP_ROUTE_COORDS = [
  [13.8392, 100.0222],
  [13.8396, 100.0235],
  [13.8391, 100.0261],
  [13.8381, 100.0267],
  [13.8371, 100.0273],
  [13.8364, 100.0282],
  [13.8355, 100.0275],
  [13.8361, 100.0259],
  [13.8365, 100.0249],
  [13.8363, 100.0244],
  [13.8369, 100.0235],
  [13.8378, 100.0228],
  [13.8392, 100.0222],
];

const INITIAL_TRAMS = [
  {
    id: 'T1',
    name: 'T1',
    direction: 'วิ่งวนขวา (ตามเข็ม)',
    driver: 'สมชาย ใจดี',
    color: '#2563EB',
    status: 'ว่าง',
    occupied: 12,
    capacity: 15,
    eta: '4-4 นาที',
    routeIndex: 7.4,
    clockwise: true,
    nearStop: 12,
  },
  {
    id: 'T2',
    name: 'T2',
    direction: 'วิ่งวนซ้าย (ทวนเข็ม)',
    driver: 'วิทยา รุ่งเรือง',
    color: '#EA580C',
    status: 'ว่าง',
    occupied: 6,
    capacity: 15,
    eta: '4-8 นาที',
    routeIndex: 9.2,
    clockwise: false,
    nearStop: 14,
  },
  {
    id: 'T3',
    name: 'T3',
    direction: 'วิ่งวนขวา (ตามเข็ม)',
    driver: 'ประเสริฐ มั่นคง',
    color: '#16A34A',
    status: 'ว่าง',
    occupied: 9,
    capacity: 15,
    eta: '6-9 นาที',
    routeIndex: 4.1,
    clockwise: true,
    nearStop: 7,
  },
  {
    id: 'T4',
    name: 'T4',
    direction: 'กำลังเข้าจอด',
    driver: 'สุริยา พัฒนา',
    color: '#9333EA',
    status: 'กำลังเข้าจอด',
    occupied: 11,
    capacity: 15,
    eta: '1-2 นาที',
    routeIndex: 1.6,
    clockwise: true,
    nearStop: 4,
  },
];

function getLatLngAtRouteIndex(routeIndex) {
  const len = LOOP_ROUTE_COORDS.length - 1;
  const wrapped = ((routeIndex % len) + len) % len;
  const i = Math.floor(wrapped);
  const t = wrapped - i;
  const p1 = LOOP_ROUTE_COORDS[i];
  const p2 = LOOP_ROUTE_COORDS[i + 1];
  return [p1[0] + (p2[0] - p1[0]) * t, p1[1] + (p2[1] - p1[1]) * t];
}

export default function App() {
  const [panelOpen, setPanelOpen] = useState(true);
  const [activeTab, setActiveTab] = useState('call'); // 'call' | 'trams' | 'stops'
  const [searchQuery, setSearchQuery] = useState('');
  const [stopListSearch, setStopListSearch] = useState('');
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [mapStyle, setMapStyle] = useState('street'); // 'street' | 'light'
  const [userMode, setUserMode] = useState('ผู้โดยสาร');
  const [showModeMenu, setShowModeMenu] = useState(false);
  const [activeFilter, setActiveFilter] = useState('all'); // 'all' | 'campus' | 'near'

  const [pickupStopId, setPickupStopId] = useState(4);
  const [destStopId, setDestStopId] = useState(null);
  const [selectingMode, setSelectingMode] = useState(null); // null | 'pickup' | 'dest'
  const [showPickupDropdown, setShowPickupDropdown] = useState(false);
  const [showDestDropdown, setShowDestDropdown] = useState(false);
  const [showGpsModal, setShowGpsModal] = useState(false);
  const [toast, setToast] = useState(null);

  const [trams, setTrams] = useState(INITIAL_TRAMS);
  const [leafletReady, setLeafletReady] = useState(false);

  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const tileLayerRef = useRef(null);
  const tramMarkersRef = useRef({});
  const stopMarkersRef = useRef({});
  const toastTimerRef = useRef(null);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => {
      setToast(null);
    }, 3500);
  };

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!document.getElementById('noto-sans-thai-font')) {
      const link = document.createElement('link');
      link.id = 'noto-sans-thai-font';
      link.rel = 'stylesheet';
      link.href = 'https://fonts.googleapis.com/css2?family=Noto+Sans+Thai:wght@300;400;500;600;700&display=swap';
      document.head.appendChild(link);
    }

    if (!document.getElementById('leaflet-css')) {
      const css = document.createElement('link');
      css.id = 'leaflet-css';
      css.rel = 'stylesheet';
      css.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
      document.head.appendChild(css);
    }

    if (window.L) {
      setLeafletReady(true);
    } else if (!document.getElementById('leaflet-js')) {
      const script = document.createElement('script');
      script.id = 'leaflet-js';
      script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
      script.async = true;
      script.onload = () => setLeafletReady(true);
      document.head.appendChild(script);
    }
  }, []);

  useEffect(() => {
    if (!leafletReady || !mapContainerRef.current || mapInstanceRef.current) return;
    const L = window.L;

    const map = L.map(mapContainerRef.current, {
      center: [13.8374, 100.0252],
      zoom: 16,
      zoomControl: false,
      attributionControl: true,
    });

    const tileUrl =
      mapStyle === 'street'
        ? 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png'
        : 'https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png';

    tileLayerRef.current = L.tileLayer(tileUrl, {
      maxZoom: 19,
      attribution: '&copy; OpenStreetMap contributors',
    }).addTo(map);

    L.polyline(LOOP_ROUTE_COORDS, {
      color: '#93C5FD',
      weight: 9,
      opacity: 0.45,
      lineJoin: 'round',
    }).addTo(map);

    L.polyline(LOOP_ROUTE_COORDS, {
      color: '#2563EB',
      weight: 4.5,
      opacity: 0.95,
      lineJoin: 'round',
    }).addTo(map);

    mapInstanceRef.current = map;

    return () => {
      map.remove();
      mapInstanceRef.current = null;
      tramMarkersRef.current = {};
      stopMarkersRef.current = {};
    };
  }, [leafletReady]);

  useEffect(() => {
    if (!mapInstanceRef.current || !tileLayerRef.current) return;
    const url =
      mapStyle === 'street'
        ? 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png'
        : 'https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png';
    tileLayerRef.current.setUrl(url);
  }, [mapStyle]);

  const handleStopClickFromMap = (stopId) => {
    const stop = STOPS_DATA.find((s) => s.id === stopId);
    if (!stop) return;

    if (selectingMode === 'dest') {
      setDestStopId(stopId);
      setSelectingMode(null);
      showToast(`เลือกจุดหมายปลายทาง: จุดที่ ${stopId} ${stop.short}`, 'success');
    } else {
      setPickupStopId(stopId);
      setSelectingMode(null);
      setPanelOpen(true);
      showToast(`เลือกจุดขึ้นรถ: จุดที่ ${stopId} ${stop.short}`, 'success');
    }
  };

  useEffect(() => {
    if (!mapInstanceRef.current || !window.L) return;
    const L = window.L;
    const map = mapInstanceRef.current;

    STOPS_DATA.forEach((stop) => {
      const isPickup = stop.id === pickupStopId;
      const isDest = stop.id === destStopId;

      const bg = isPickup ? '#2563EB' : isDest ? '#EA580C' : '#FFFFFF';
      const color = isPickup || isDest ? '#FFFFFF' : '#1E3A8A';
      const border = isPickup ? '#1D4ED8' : isDest ? '#C2410C' : '#2563EB';
      const scale = isPickup || isDest ? 'transform: scale(1.22); z-index: 50;' : '';

      const html = `
        <div style="
          width: 26px; height: 26px;
          border-radius: 9999px;
          background: ${bg};
          color: ${color};
          border: 2.5px solid ${border};
          display: flex; align-items: center; justify-content: center;
          font-size: 11px; font-weight: 700;
          box-shadow: 0 2px 8px rgba(0,0,0,0.22);
          font-family: 'Noto Sans Thai', sans-serif;
          transition: all 0.2s ease;
          ${scale}
        ">
          ${stop.id}
        </div>
      `;

      const icon = L.divIcon({
        className: 'custom-stop-marker',
        html,
        iconSize: [26, 26],
        iconAnchor: [13, 13],
      });

      if (stopMarkersRef.current[stop.id]) {
        stopMarkersRef.current[stop.id].setIcon(icon);
      } else {
        const marker = L.marker([stop.lat, stop.lng], { icon, zIndexOffset: 100 }).addTo(map);
        marker.bindTooltip(
          `<div style="font-family:'Noto Sans Thai',sans-serif;font-weight:600;font-size:12px;">จุดที่ ${stop.id}: ${stop.short}</div>`,
          { direction: 'top', offset: [0, -14] }
        );
        marker.on('click', () => handleStopClickFromMap(stop.id));
        stopMarkersRef.current[stop.id] = marker;
      }
    });
  }, [leafletReady, pickupStopId, destStopId, selectingMode]);

  useEffect(() => {
    const interval = setInterval(() => {
      setTrams((prev) =>
        prev.map((t) => {
          const speed = t.id === 'T4' ? 0.015 : 0.032;
          const nextIdx = t.clockwise ? t.routeIndex + speed : t.routeIndex - speed;
          return { ...t, routeIndex: nextIdx };
        })
      );
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (!mapInstanceRef.current || !window.L) return;
    const L = window.L;
    const map = mapInstanceRef.current;

    trams.forEach((tram) => {
      const [lat, lng] = getLatLngAtRouteIndex(tram.routeIndex);

      const html = `
        <div style="display:flex;flex-direction:column;align-items:center;cursor:pointer;">
          <div style="position:relative;display:flex;align-items:center;justify-content:center;">
            <div style="
              width: 38px; height: 38px;
              border-radius: 9999px;
              background: ${tram.color};
              border: 3px solid #FFFFFF;
              box-shadow: 0 4px 14px rgba(0,0,0,0.3);
              display: flex; align-items: center; justify-content: center;
              color: #FFFFFF;
            ">
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M8 6v6"/><path d="M15 6v6"/><path d="M2 12h19.6"/><path d="M18 18h3s.5-1.7.8-2.8c.1-.4.2-.8.2-1.2 0-.4-.1-.8-.2-1.2l-1.4-5C20.1 6.8 19.1 6 18 6H4a2 2 0 0 0-2 2v10h3"/><circle cx="7" cy="18" r="2"/><path d="M9 18h5"/><circle cx="16" cy="18" r="2"/>
              </svg>
            </div>
            <span style="
              position:absolute;top:-4px;right:-6px;
              background:#16A34A;color:#fff;
              border:2px solid #fff;border-radius:9999px;
              font-size:10px;font-weight:700;padding:0px 4px;line-height:14px;
              font-family:'Noto Sans Thai',sans-serif;
            ">${tram.nearStop}</span>
          </div>
          <div style="
            margin-top:2px;
            background:#FFFFFF;
            color:${tram.color};
            font-size:10px;font-weight:800;
            padding:1px 6px;border-radius:9999px;
            box-shadow:0 2px 6px rgba(0,0,0,0.18);
            font-family:'Noto Sans Thai',sans-serif;
          ">${tram.name}</div>
        </div>
      `;

      const icon = L.divIcon({
        className: 'custom-tram-marker',
        html,
        iconSize: [44, 54],
        iconAnchor: [22, 27],
      });

      if (tramMarkersRef.current[tram.id]) {
        tramMarkersRef.current[tram.id].setLatLng([lat, lng]);
        tramMarkersRef.current[tram.id].setIcon(icon);
      } else {
        const marker = L.marker([lat, lng], { icon, zIndexOffset: 500 }).addTo(map);
        marker.on('click', () => {
          map.flyTo([lat, lng], 17, { duration: 0.7 });
          showToast(`กำลังติดตามรถราง ${tram.name} (${tram.direction})`, 'info');
        });
        tramMarkersRef.current[tram.id] = marker;
      }
    });
  }, [trams, leafletReady]);

  const focusStop = (stopId) => {
    const stop = STOPS_DATA.find((s) => s.id === stopId);
    if (stop && mapInstanceRef.current) {
      mapInstanceRef.current.flyTo([stop.lat, stop.lng], 17, { duration: 0.7 });
    }
  };

  const handleZoomIn = () => mapInstanceRef.current?.zoomIn();
  const handleZoomOut = () => mapInstanceRef.current?.zoomOut();
  const handleFocusCampus = () => {
    mapInstanceRef.current?.flyTo([13.8374, 100.0252], 16, { duration: 0.7 });
    setActiveFilter('campus');
  };
  const handleFocusNearestTram = () => {
    const t4 = trams.find((t) => t.id === 'T4');
    if (t4 && mapInstanceRef.current) {
      const [lat, lng] = getLatLngAtRouteIndex(t4.routeIndex);
      mapInstanceRef.current.flyTo([lat, lng], 17, { duration: 0.7 });
      showToast('โฟกัสรถราง T4 ที่ใกล้จุดขึ้นรถที่สุด', 'info');
    }
  };

  const pickupStop = useMemo(
    () => STOPS_DATA.find((s) => s.id === pickupStopId) || STOPS_DATA[3],
    [pickupStopId]
  );
  const destStop = useMemo(
    () => STOPS_DATA.find((s) => s.id === destStopId) || null,
    [destStopId]
  );

  const filteredStops = useMemo(() => {
    const q = (stopListSearch || searchQuery).trim().toLowerCase();
    if (!q) return STOPS_DATA;
    return STOPS_DATA.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.short.toLowerCase().includes(q) ||
        String(s.id).includes(q)
    );
  }, [stopListSearch, searchQuery]);

  const handleCallTram = () => {
    const destText = destStop ? ` ไปยังจุดที่ ${destStop.id} (${destStop.short})` : '';
    showToast(
      `เรียกรถรางมาที่จุดที่ ${pickupStop.id} (${pickupStop.short})${destText} สำเร็จ! รถ T4 กำลังเข้าจอด`,
      'success'
    );
  };

  return (
    <div
      className="relative w-full h-screen overflow-hidden bg-slate-100 select-none"
      style={{ fontFamily: "'Noto Sans Thai', sans-serif" }}
    >
      <div ref={mapContainerRef} className="absolute inset-0 z-0 w-full h-full" />

      {!leafletReady && (
        <div className="absolute inset-0 z-0 flex items-center justify-center bg-slate-100 text-slate-500 text-sm">
          กำลังโหลดแผนที่มหาวิทยาลัยราชภัฏนครปฐม...
        </div>
      )}

      {/* Top-left Search & Filter Chips */}
      <div className="absolute top-4 left-4 z-20 flex flex-col gap-2.5 w-[calc(100vw-2rem)] sm:w-[360px] pointer-events-none">
        <div className="pointer-events-auto flex items-center gap-2 bg-white/95 backdrop-blur-md rounded-full px-4 py-2.5 shadow-lg border border-slate-200/70 transition-all">
          <div className="flex items-center justify-center w-6 h-6 rounded-full bg-gradient-to-tr from-blue-600 via-purple-500 to-orange-400 shrink-0">
            <MapPin className="w-3.5 h-3.5 text-white" />
          </div>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              if (e.target.value.trim()) {
                setPanelOpen(true);
                setActiveTab('stops');
              }
            }}
            placeholder="NPRU Smart Tram · ค้นหาจุดจอด"
            className="w-full bg-transparent text-sm text-slate-700 placeholder:text-slate-400 focus:outline-none"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="p-1 rounded-full hover:bg-slate-100 text-slate-400"
              title="ล้างคำค้นหา"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
          <button
            onClick={() => setPanelOpen((v) => !v)}
            className="p-1 rounded-full hover:bg-slate-100 text-slate-500 transition-transform"
            title={panelOpen ? 'ซ่อนแผงควบคุม' : 'แสดงแผงควบคุม'}
          >
            <ChevronLeft
              className={`w-4 h-4 transition-transform duration-200 ${
                panelOpen ? 'rotate-0' : 'rotate-180'
              }`}
            />
          </button>
        </div>

        <div className="pointer-events-auto flex items-center gap-2 flex-wrap">
          <button
            onClick={() => {
              setActiveFilter('all');
              setPanelOpen(true);
              setActiveTab('trams');
            }}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium shadow-sm border transition-all ${
              activeFilter === 'all'
                ? 'bg-white text-slate-800 border-blue-200 ring-1 ring-blue-100'
                : 'bg-white/95 text-slate-600 border-slate-200 hover:bg-slate-50'
            }`}
          >
            <Bus className="w-3.5 h-3.5 text-slate-600" />
            <span>รถทั้งหมด (4)</span>
          </button>

          <button
            onClick={handleFocusCampus}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium shadow-sm border transition-all ${
              activeFilter === 'campus'
                ? 'bg-white text-blue-700 border-blue-300 ring-1 ring-blue-100'
                : 'bg-white/95 text-slate-600 border-slate-200 hover:bg-slate-50'
            }`}
          >
            <Maximize2 className="w-3.5 h-3.5 text-blue-600" />
            <span>ดูทั้ง ม.</span>
          </button>

          <button
            onClick={() => {
              setActiveFilter('near');
              focusStop(pickupStopId);
              showToast('แสดงจุดจอดที่ใกล้คุณ 4 แห่ง', 'info');
            }}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium shadow-sm border transition-all ${
              activeFilter === 'near'
                ? 'bg-white text-blue-700 border-blue-300 ring-1 ring-blue-100'
                : 'bg-white/95 text-slate-600 border-slate-200 hover:bg-slate-50'
            }`}
          >
            <Crosshair className="w-3.5 h-3.5 text-blue-500" />
            <span>ใกล้ฉัน · 4</span>
          </button>
        </div>
      </div>

      {/* Top-right Toolbar */}
      <div className="hidden md:flex absolute top-4 right-4 z-20 items-center gap-2">
        <button
          onClick={() => setMapStyle((s) => (s === 'street' ? 'light' : 'street'))}
          className="flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white/95 backdrop-blur-md text-xs font-medium text-slate-700 shadow-md border border-slate-200/80 hover:bg-slate-50 transition-all"
        >
          <Layers className="w-3.5 h-3.5 text-slate-600" />
          <span>{mapStyle === 'street' ? 'แผนที่ถนน' : 'แผนที่โทนสว่าง'}</span>
        </button>

        <button
          onClick={() => {
            setSoundEnabled((v) => !v);
            showToast(soundEnabled ? 'ปิดเสียงแจ้งเตือนแล้ว' : 'เปิดเสียงแจ้งเตือนแล้ว', 'info');
          }}
          className={`flex items-center gap-1.5 px-3.5 py-2 rounded-full backdrop-blur-md text-xs font-medium shadow-md border transition-all ${
            soundEnabled
              ? 'bg-white/95 text-blue-600 border-blue-100 hover:bg-blue-50'
              : 'bg-white/95 text-slate-500 border-slate-200 hover:bg-slate-50'
          }`}
        >
          {soundEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
          <span>{soundEnabled ? 'เสียงเปิด' : 'เสียงปิด'}</span>
        </button>

        <button
          onClick={() => showToast('ฟีเจอร์เข้าสู่ระบบ Google (Demo Mode)', 'info')}
          className="flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white/95 backdrop-blur-md text-xs font-medium text-blue-600 shadow-md border border-slate-200/80 hover:bg-blue-50 transition-all"
        >
          <LogIn className="w-3.5 h-3.5" />
          <span>เข้าสู่ระบบ Google</span>
        </button>

        <div className="relative">
          <button
            onClick={() => setShowModeMenu((v) => !v)}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white/95 backdrop-blur-md text-xs font-medium text-slate-700 shadow-md border border-slate-200/80 hover:bg-slate-50 transition-all"
          >
            <span>โหมด: {userMode}</span>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
          </button>

          {showModeMenu && (
            <div className="absolute right-0 mt-1.5 w-40 bg-white rounded-xl shadow-xl border border-slate-100 py-1 z-30">
              {['ผู้โดยสาร', 'คนขับรถราง', 'ผู้ดูแลระบบ'].map((mode) => (
                <button
                  key={mode}
                  onClick={() => {
                    setUserMode(mode);
                    setShowModeMenu(false);
                    showToast(`เปลี่ยนเป็นโหมด: ${mode}`, 'info');
                  }}
                  className={`w-full text-left px-3.5 py-2 text-xs hover:bg-slate-50 transition-colors ${
                    userMode === mode ? 'text-blue-600 font-semibold bg-blue-50/50' : 'text-slate-700'
                  }`}
                >
                  {mode}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Left Control Panel */}
      {panelOpen && (
        <div className="absolute top-[112px] left-4 bottom-4 z-20 w-[calc(100vw-2rem)] sm:w-[360px] flex flex-col bg-white rounded-2xl shadow-2xl border border-slate-200/80 overflow-hidden transition-all">
          <div className="grid grid-cols-3 border-b border-slate-100 bg-white shrink-0">
            {[
              { id: 'call', label: 'เรียกรถราง' },
              { id: 'trams', label: 'รถวิ่งอยู่ (4)' },
              { id: 'stops', label: 'จุดจอด (16)' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`py-3 text-xs font-semibold transition-all relative ${
                  activeTab === tab.id ? 'text-blue-600' : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                {tab.label}
                {activeTab === tab.id && (
                  <span className="absolute bottom-0 left-0 right-0 h-[2.5px] bg-blue-600 rounded-t-full" />
                )}
              </button>
            ))}
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-3.5">
            {activeTab === 'call' && (
              <>
                <div className="space-y-3 relative">
                  <div className="absolute left-[11px] top-[28px] bottom-[34px] w-[1.5px] border-l-2 border-dotted border-slate-300 pointer-events-none" />

                  {/* Pickup Stop */}
                  <div className="relative">
                    <div className="flex items-start gap-2.5">
                      <div className="mt-1 w-6 h-6 flex items-center justify-center shrink-0">
                        <div className="w-3.5 h-3.5 rounded-full border-[3.5px] border-blue-600 bg-white shadow-sm" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between text-[11px] mb-1">
                          <span className="text-slate-500 flex items-center gap-1">
                            <MapPin className="w-3 h-3 text-blue-500" />
                            จุดขึ้นรถ (แตะเลือกได้)
                          </span>
                          <span className="text-orange-600 font-medium">ไม่อนุญาต GPS</span>
                        </div>
                        <button
                          onClick={() => {
                            setShowPickupDropdown((v) => !v);
                            setShowDestDropdown(false);
                          }}
                          className="w-full flex items-center justify-between gap-2 text-left py-1.5 px-2 rounded-lg hover:bg-slate-50 transition-colors"
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <span className="w-5 h-5 rounded-full bg-blue-50 text-blue-600 text-[11px] font-bold flex items-center justify-center shrink-0 border border-blue-100">
                              {pickupStop.id}
                            </span>
                            <span className="text-sm font-semibold text-slate-800 truncate">
                              {pickupStop.short}
                            </span>
                          </div>
                          <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
                        </button>
                      </div>
                    </div>

                    {showPickupDropdown && (
                      <div className="absolute left-8 right-0 mt-1 max-h-48 overflow-y-auto bg-white rounded-xl shadow-xl border border-slate-200 z-30 py-1">
                        {STOPS_DATA.map((stop) => (
                          <button
                            key={stop.id}
                            onClick={() => {
                              setPickupStopId(stop.id);
                              setShowPickupDropdown(false);
                              focusStop(stop.id);
                            }}
                            className={`w-full flex items-center gap-2 px-3 py-2 text-left text-xs hover:bg-blue-50 transition-colors ${
                              stop.id === pickupStopId ? 'bg-blue-50/70 text-blue-700 font-semibold' : 'text-slate-700'
                            }`}
                          >
                            <span className="w-5 h-5 rounded-full bg-slate-100 text-slate-700 text-[10px] font-bold flex items-center justify-center shrink-0">
                              {stop.id}
                            </span>
                            <span className="truncate">{stop.short}</span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Destination Stop */}
                  <div className="relative pt-1">
                    <div className="flex items-start gap-2.5">
                      <div className="mt-1 w-6 h-6 flex items-center justify-center shrink-0">
                        <MapPin className="w-4 h-4 text-rose-500 fill-rose-100" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <button
                          onClick={() => {
                            setShowDestDropdown((v) => !v);
                            setShowPickupDropdown(false);
                          }}
                          className="w-full flex items-center justify-between gap-2 text-left py-2 px-2.5 rounded-xl border border-slate-200 bg-slate-50/60 hover:bg-slate-50 transition-colors"
                        >
                          <span className="text-xs text-slate-600 truncate">
                            {destStop ? `ปลายทาง: ${destStop.id}. ${destStop.short}` : 'เลือกจุดหมายปลายทาง'}
                          </span>
                          <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
                        </button>
                        <div className="flex items-center justify-between mt-1.5 px-1">
                          <span className="text-[11px] text-slate-400">แตะจุดจอดบนแผนที่ หรือกดเลือกตรงนี้</span>
                          <button
                            onClick={() => {
                              setSelectingMode('dest');
                              showToast('แตะจุดจอดบนแผนที่เพื่อเลือกปลายทาง', 'info');
                            }}
                            className={`text-[11px] font-medium ${
                              selectingMode === 'dest' ? 'text-orange-600' : 'text-blue-600 hover:underline'
                            }`}
                          >
                            {selectingMode === 'dest' ? 'กำลังเลือก...' : 'เลือกบนแผนที่'}
                          </button>
                        </div>
                      </div>
                    </div>

                    {showDestDropdown && (
                      <div className="absolute left-8 right-0 mt-1 max-h-48 overflow-y-auto bg-white rounded-xl shadow-xl border border-slate-200 z-30 py-1">
                        <button
                          onClick={() => {
                            setDestStopId(null);
                            setShowDestDropdown(false);
                          }}
                          className="w-full text-left px-3 py-2 text-xs text-slate-400 hover:bg-slate-50"
                        >
                          ไม่ระบุปลายทาง
                        </button>
                        {STOPS_DATA.map((stop) => (
                          <button
                            key={stop.id}
                            onClick={() => {
                              setDestStopId(stop.id);
                              setShowDestDropdown(false);
                              focusStop(stop.id);
                            }}
                            className={`w-full flex items-center gap-2 px-3 py-2 text-left text-xs hover:bg-orange-50 transition-colors ${
                              stop.id === destStopId ? 'bg-orange-50/70 text-orange-700 font-semibold' : 'text-slate-700'
                            }`}
                          >
                            <span className="w-5 h-5 rounded-full bg-slate-100 text-slate-700 text-[10px] font-bold flex items-center justify-center shrink-0">
                              {stop.id}
                            </span>
                            <span className="truncate">{stop.short}</span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between bg-slate-50 border border-slate-200/70 rounded-xl px-3 py-2 text-xs">
                  <span className="text-slate-500">รถใกล้จุดขึ้นรถ {pickupStop.id} ที่สุด</span>
                  <span className="font-semibold text-purple-700 bg-purple-50 px-2 py-0.5 rounded-md border border-purple-100">
                    T4 · กำลังเข้าจอด
                  </span>
                </div>

                <div className="flex items-center justify-between gap-2 bg-amber-50 border border-amber-200/80 rounded-xl px-3 py-2 text-[11px] text-amber-900">
                  <span className="truncate">ยังไม่อนุญาต GPS · เลือกจุดขึ้นรถเองและเรียกรถ...</span>
                  <button
                    onClick={() => setShowGpsModal(true)}
                    className="shrink-0 px-2 py-1 rounded-md bg-white border border-amber-300 font-semibold text-amber-800 hover:bg-amber-100 transition-colors"
                  >
                    วิธีเปิด GPS
                  </button>
                </div>

                <button
                  onClick={handleCallTram}
                  className="w-full py-3 rounded-xl bg-green-600 hover:bg-blue-700 active:scale-[0.99] text-white text-sm font-semibold shadow-md shadow-blue-600/20 flex items-center justify-center gap-2 transition-all"
                >
                  <Bus className="w-4 h-4" />
                  <span>มารับที่นี้ {pickupStop.id}</span>
                </button>

                <div className="pt-1 space-y-2.5">
                  <div className="text-xs font-semibold text-slate-600">ภาพรวมสายหลัก (วน 1 รอบ ~12 น.)</div>
                  {trams.map((tram) => {
                    const freeSeats = Math.max(0, tram.capacity - tram.occupied);
                    return (
                      <div
                        key={tram.id}
                        onClick={() => {
                          const [lat, lng] = getLatLngAtRouteIndex(tram.routeIndex);
                          mapInstanceRef.current?.flyTo([lat, lng], 17, { duration: 0.7 });
                        }}
                        className="p-3 rounded-xl border border-slate-200/80 bg-white hover:border-blue-300 hover:shadow-sm cursor-pointer transition-all space-y-2"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-2.5 min-w-0">
                            <div
                              className="w-8 h-8 rounded-lg flex items-center justify-center text-white shrink-0"
                              style={{ backgroundColor: tram.color }}
                            >
                              <Bus className="w-4 h-4" />
                            </div>
                            <div className="min-w-0">
                              <div className="text-xs font-bold text-slate-800 truncate">
                                {tram.name} · {tram.direction}
                              </div>
                              <div className="text-[11px] text-slate-500">{tram.driver}</div>
                            </div>
                          </div>
                          <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full shrink-0">
                            <CheckCircle2 className="w-3 h-3" />
                            {tram.status}
                          </span>
                        </div>

                        <div className="flex items-center justify-between gap-2 text-[11px]">
                          <div className="flex items-center gap-2 flex-1 min-w-0">
                            <div className="w-16 h-1.5 rounded-full bg-slate-100 overflow-hidden shrink-0">
                              <div
                                className="h-full rounded-full bg-emerald-500"
                                style={{ width: `${(tram.occupied / tram.capacity) * 100}%` }}
                              />
                            </div>
                            <span className="text-slate-600 flex items-center gap-1 truncate">
                              <Users className="w-3 h-3 text-slate-400" />
                              {tram.occupied}/{tram.capacity} · ว่าง {freeSeats}
                            </span>
                          </div>
                          <span className="font-semibold shrink-0" style={{ color: tram.color }}>
                            {tram.eta}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </>
            )}

            {activeTab === 'trams' && (
              <div className="space-y-2.5">
                {trams.map((tram) => {
                  const stop = STOPS_DATA.find((s) => s.id === tram.nearStop);
                  return (
                    <button
                      key={tram.id}
                      onClick={() => {
                        const [lat, lng] = getLatLngAtRouteIndex(tram.routeIndex);
                        mapInstanceRef.current?.flyTo([lat, lng], 17, { duration: 0.7 });
                      }}
                      className="w-full text-left p-3 rounded-xl border border-slate-200/80 hover:border-blue-300 transition-all space-y-1.5"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-bold text-slate-800">{tram.name}</span>
                        <span className="text-xs font-semibold" style={{ color: tram.color }}>
                          {tram.eta}
                        </span>
                      </div>
                      <div className="text-xs text-slate-600">{tram.direction}</div>
                      <div className="text-[11px] text-slate-400">
                        ใกล้จุดที่ {tram.nearStop}: {stop?.short} · คนขับ: {tram.driver}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}

            {activeTab === 'stops' && (
              <div className="space-y-2.5">
                <input
                  type="text"
                  value={stopListSearch}
                  onChange={(e) => setStopListSearch(e.target.value)}
                  placeholder="กรองรายชื่อจุดจอด..."
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:border-blue-500"
                />
                {filteredStops.map((stop) => (
                  <button
                    key={stop.id}
                    onClick={() => {
                      setPickupStopId(stop.id);
                      focusStop(stop.id);
                      setActiveTab('call');
                    }}
                    className="w-full flex items-center gap-2.5 p-2.5 rounded-xl border border-slate-100 hover:bg-blue-50/60 text-left transition-colors"
                  >
                    <span className="w-6 h-6 rounded-full bg-blue-600 text-white text-xs font-bold flex items-center justify-center shrink-0">
                      {stop.id}
                    </span>
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-slate-800 truncate">{stop.short}</div>
                      <div className="text-[11px] text-slate-400 truncate">{stop.name}</div>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Bottom-right Map Controls */}
      <div className="absolute bottom-6 right-4 z-20 flex flex-col gap-2">
        <button
          onClick={handleFocusNearestTram}
          className="w-10 h-10 rounded-xl bg-white shadow-lg border border-slate-200/80 flex items-center justify-center text-slate-700 hover:bg-slate-50"
          title="รถรางใกล้สุด"
        >
          <Bus className="w-4 h-4 text-blue-600" />
        </button>
        <button
          onClick={handleFocusCampus}
          className="w-10 h-10 rounded-xl bg-white shadow-lg border border-slate-200/80 flex items-center justify-center text-slate-700 hover:bg-slate-50"
          title="ดูภาพรวมทั้งมหาวิทยาลัย"
        >
          <Maximize2 className="w-4 h-4" />
        </button>
        <button
          onClick={() => focusStop(pickupStopId)}
          className="w-10 h-10 rounded-xl bg-white shadow-lg border border-slate-200/80 flex items-center justify-center text-slate-700 hover:bg-slate-50"
          title="จุดขึ้นรถปัจจุบัน"
        >
          <Crosshair className="w-4 h-4 text-blue-600" />
        </button>
        <div className="flex flex-col rounded-xl bg-white shadow-lg border border-slate-200/80 overflow-hidden">
          <button
            onClick={handleZoomIn}
            className="w-10 h-10 flex items-center justify-center text-slate-700 hover:bg-slate-50 border-b border-slate-100"
            title="ซูมเข้า"
          >
            <Plus className="w-4 h-4" />
          </button>
          <button
            onClick={handleZoomOut}
            className="w-10 h-10 flex items-center justify-center text-slate-700 hover:bg-slate-50"
            title="ซูมออก"
          >
            <Minus className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* GPS Help Modal */}
      {showGpsModal && (
        <div className="fixed inset-0 z-40 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-5 shadow-2xl space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-slate-800 font-bold text-sm">
                <Info className="w-4 h-4 text-blue-600" />
                <span>วิธีเปิดใช้งาน GPS บนเบราว์เซอร์</span>
              </div>
              <button onClick={() => setShowGpsModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>
            <ol className="text-xs text-slate-600 space-y-1.5 list-decimal pl-4">
              <li>กดไอคอนกุญแจหรือการตั้งค่าข้างแถบ URL ด้านบน</li>
              <li>เลือกเมนู Location / ตำแหน่งที่ตั้ง แล้วเปลี่ยนเป็น Allow</li>
              <li>รีเฟรชหน้าเว็บ (Ctrl + F5) หรือเลือกจุดขึ้นรถด้วยตนเองบนแผนที่ได้ทันที</li>
            </ol>
            <button
              onClick={() => setShowGpsModal(false)}
              className="w-full py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700"
            >
              รับทราบ
            </button>
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-full bg-slate-900/95 text-white text-xs font-medium shadow-xl flex items-center gap-2 max-w-[90vw]">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span className="truncate">{toast.message}</span>
        </div>
      )}
    </div>
  );
}