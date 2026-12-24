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
        : '