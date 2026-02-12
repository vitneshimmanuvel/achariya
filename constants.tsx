
import React from 'react';

export const COLORS = {
  primary: '#2563eb', 
  secondary: '#475569', 
  success: '#16a34a', 
  warning: '#eab308', 
  danger: '#dc2626', 
  accent: '#7c3aed', 
};

export const MOCK_BUSES: any[] = [
  { id: 'B1', busNumber: 'TN-33-AX-1024', driverName: 'Kumar S.', status: 'ON_TIME', speed: 42, lat: 11.3415, lng: 77.7155, routeId: 'ER-01', capacity: 40, studentsPicked: 12, studentsDropped: 0, fuelLevel: 75, lastMaintenance: '2023-11-15' },
  { id: 'B2', busNumber: 'TN-33-BY-5078', driverName: 'Ramesh P.', status: 'DELAYED', speed: 35, lat: 11.3385, lng: 77.7180, routeId: 'ER-02', capacity: 35, studentsPicked: 28, studentsDropped: 5, fuelLevel: 42, lastMaintenance: '2023-10-20' },
  { id: 'B3', busNumber: 'TN-33-CZ-9112', driverName: 'Suresh V.', status: 'MAJOR_DELAY', speed: 8, lat: 11.3450, lng: 77.7120, routeId: 'ER-03', capacity: 45, studentsPicked: 5, studentsDropped: 0, fuelLevel: 90, lastMaintenance: '2023-12-01' },
];

export const MOCK_STUDENTS: any[] = [
  { id: 'S101', name: 'Arjun K.', class: '5-B', status: 'PENDING', stopName: 'Erode GH', parentId: 'P1', phone: '9876543210', lat: 11.3425, lng: 77.7165, routeId: 'ER-01' },
  { id: 'S102', name: 'Sneha R.', class: '3-A', status: 'PICKED', stopName: 'Brough Road', parentId: 'P2', phone: '9876543211', lat: 11.3395, lng: 77.7190, routeId: 'ER-01' },
  { id: 'S103', name: 'Vihaan M.', class: '8-C', status: 'ABSENT', stopName: 'Collectorate', parentId: 'P3', phone: '9876543212', lat: 11.3410, lng: 77.7130, routeId: 'ER-01' },
  { id: 'S104', name: 'Zoya F.', class: '2-A', status: 'DROPPED', stopName: 'Perundurai Road', parentId: 'P4', phone: '9876543213', lat: 11.3445, lng: 77.7145, routeId: 'ER-01' },
];
