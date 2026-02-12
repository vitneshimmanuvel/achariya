
import React, { useEffect, useRef } from 'react';

interface MapViewProps {
  vehicles?: any[];
  students?: any[];
  center?: [number, number];
  zoom?: number;
  showStudentLabels?: boolean;
}

const MapView: React.FC<MapViewProps> = ({ 
  vehicles = [], 
  students = [], 
  center = [11.3404631, 77.7143343], 
  zoom = 15,
  showStudentLabels = false
}) => {
  const mapRef = useRef<any>(null);
  const markersRef = useRef<any[]>([]);

  useEffect(() => {
    if (!mapRef.current) {
      mapRef.current = (window as any).L.map('bus-map', {
        zoomControl: false
      }).setView(center, zoom);
      
      (window as any).L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors'
      }).addTo(mapRef.current);

      (window as any).L.control.zoom({
        position: 'bottomright'
      }).addTo(mapRef.current);
      
      // Add a school marker for better reference
      const schoolIcon = (window as any).L.divIcon({
        className: 'school-icon',
        html: `<div style="background: #2563eb; width: 40px; height: 40px; border-radius: 50%; border: 4px solid white; box-shadow: 0 4px 15px rgba(37,99,235,0.4); display: flex; align-items: center; justify-content: center;"><i class="fas fa-school" style="color: white; font-size: 18px;"></i></div>`,
        iconSize: [40, 40],
        iconAnchor: [20, 20]
      });
      (window as any).L.marker([11.3404631, 77.7143343], { icon: schoolIcon }).addTo(mapRef.current).bindPopup("<b>Achariya Bala Siksha Mandir</b><br/>Erode, Tamil Nadu");

    } else {
      mapRef.current.setView(center, zoom);
    }

    // Clear old markers
    markersRef.current.forEach(m => m.remove());
    markersRef.current = [];

    // Add vehicle markers
    vehicles.forEach(v => {
      const color = v.status === 'ON_TIME' ? '#16a34a' : v.status === 'DELAYED' ? '#f59e0b' : '#dc2626';
      const busIcon = (window as any).L.divIcon({
        className: 'custom-bus-icon',
        html: `<div style="background: ${color}; width: 36px; height: 36px; border-radius: 12px; border: 3px solid white; box-shadow: 0 8px 15px rgba(0,0,0,0.2); display: flex; align-items: center; justify-content: center; transform: rotate(0deg); transition: all 0.3s;"><i class="fas fa-bus" style="color: white; font-size: 16px;"></i></div>`,
        iconSize: [36, 36],
        iconAnchor: [18, 18]
      });

      const popupContent = `
        <div style="min-width: 200px; font-family: 'Inter', sans-serif; padding: 4px;">
          <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 8px;">
            <div>
              <h4 style="margin: 0; font-size: 15px; font-weight: 900; color: #1e293b;">${v.busNumber}</h4>
              <p style="margin: 0; font-size: 10px; font-weight: 700; color: #64748b; text-transform: uppercase;">${v.driverName}</p>
            </div>
            <span style="font-size: 8px; font-weight: 900; color: white; background: ${color}; padding: 3px 8px; border-radius: 20px; text-transform: uppercase; letter-spacing: 0.05em;">${v.status.replace('_', ' ')}</span>
          </div>
          
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin: 12px 0; padding: 10px 0; border-top: 1px solid #f1f5f9; border-bottom: 1px solid #f1f5f9;">
            <div>
              <p style="margin: 0; font-size: 8px; font-weight: 800; color: #94a3b8; text-transform: uppercase;">Onboard</p>
              <p style="margin: 0; font-size: 14px; font-weight: 900; color: #334155;">${v.studentsPicked} <span style="font-size: 10px; color: #94a3b8;">/ ${v.capacity}</span></p>
            </div>
            <div style="text-align: right;">
              <p style="margin: 0; font-size: 8px; font-weight: 800; color: #94a3b8; text-transform: uppercase;">Fuel</p>
              <p style="margin: 0; font-size: 14px; font-weight: 900; color: ${v.fuelLevel < 25 ? '#dc2626' : '#334155'};">${v.fuelLevel}%</p>
            </div>
          </div>
          
          <div style="display: flex; justify-content: space-between; align-items: center; background: #f8fafc; padding: 8px 12px; border-radius: 12px;">
             <span style="font-size: 11px; font-weight: 800; color: #475569; display: flex; align-items: center; gap: 5px;"><i class="fas fa-tachometer-alt" style="color: #3b82f6;"></i> ${v.speed} <span style="font-size: 8px; color: #94a3b8;">km/h</span></span>
             <span style="font-size: 11px; font-weight: 800; color: #475569; display: flex; align-items: center; gap: 5px;"><i class="fas fa-route" style="color: #8b5cf6;"></i> ${v.routeId}</span>
          </div>
          <div style="margin-top: 8px; text-align: center;">
             <p style="margin: 0; font-size: 8px; font-weight: 700; color: #cbd5e1; text-transform: uppercase;">Live updates every 4s</p>
          </div>
        </div>
      `;

      const marker = (window as any).L.marker([v.lat, v.lng], { icon: busIcon })
        .addTo(mapRef.current)
        .bindPopup(popupContent, {
          className: 'custom-leaflet-popup',
          closeButton: false,
          offset: [0, -15]
        });
      markersRef.current.push(marker);
    });

    // Add student markers (Pickup/Drop points)
    students.forEach(s => {
      const statusColor = s.status === 'PICKED' ? '#16a34a' : s.status === 'DROPPED' ? '#2563eb' : s.status === 'ABSENT' ? '#dc2626' : '#f59e0b';
      
      const studentIcon = (window as any).L.divIcon({
        className: 'custom-student-icon',
        html: `<div style="background: white; width: 28px; height: 28px; border-radius: 50%; border: 3px solid ${statusColor}; box-shadow: 0 4px 10px rgba(0,0,0,0.15); display: flex; align-items: center; justify-content: center;"><i class="fas ${s.status === 'PICKED' ? 'fa-bus' : 'fa-user'}" style="color: ${statusColor}; font-size: 12px;"></i></div>`,
        iconSize: [28, 28],
        iconAnchor: [14, 14]
      });

      const marker = (window as any).L.marker([s.lat, s.lng], { icon: studentIcon })
        .addTo(mapRef.current);

      if (showStudentLabels) {
        marker.bindTooltip(`<div style="font-family: 'Inter', sans-serif; font-weight: 900; font-size: 10px; color: ${statusColor}; text-transform: uppercase; background: white; padding: 2px 6px; border-radius: 6px; border: 1px solid ${statusColor}40; box-shadow: 0 2px 5px rgba(0,0,0,0.1);">${s.name}</div>`, {
          permanent: true,
          direction: 'top',
          offset: [0, -15],
          className: 'custom-student-tooltip'
        });
      }

      const popupContent = `
        <div style="min-width: 140px; font-family: 'Inter', sans-serif; text-align: center;">
          <h4 style="margin: 0; font-size: 14px; font-weight: 900; color: #1e293b;">${s.name}</h4>
          <p style="margin: 2px 0 6px 0; font-size: 10px; font-weight: 700; color: #64748b;">${s.stopName}</p>
          <span style="font-size: 10px; font-weight: 900; color: white; background: ${statusColor}; padding: 2px 8px; border-radius: 10px; text-transform: uppercase;">${s.status}</span>
        </div>
      `;

      marker.bindPopup(popupContent, {
        className: 'custom-leaflet-popup',
        closeButton: false,
        offset: [0, -10]
      });

      markersRef.current.push(marker);
    });

    return () => {};
  }, [vehicles, students, center, zoom, showStudentLabels]);

  return (
    <div className="w-full h-full relative overflow-hidden bg-slate-100">
      <div id="bus-map" className="w-full h-full"></div>
      <style>{`
        .custom-leaflet-popup .leaflet-popup-content-wrapper {
          border-radius: 1.25rem !important;
          padding: 8px !important;
          box-shadow: 0 15px 35px rgba(0,0,0,0.15) !important;
          border: 1px solid rgba(0,0,0,0.05);
        }
        .custom-leaflet-popup .leaflet-popup-tip-container {
          display: none !important;
        }
        .custom-student-tooltip {
          background: transparent !important;
          border: none !important;
          box-shadow: none !important;
          padding: 0 !important;
        }
        .custom-student-tooltip::before {
          display: none !important;
        }
      `}</style>
    </div>
  );
};

export default MapView;
