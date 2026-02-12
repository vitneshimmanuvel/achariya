
export type UserRole = 'PARENT' | 'DRIVER' | 'ADMIN';

export interface Student {
  id: string;
  name: string;
  class: string;
  status: 'PENDING' | 'PICKED' | 'ABSENT' | 'DROPPED';
  stopName: string;
  parentId: string;
  phone: string;
  lat: number;
  lng: number;
  routeId: string;
}

export interface Vehicle {
  id: string;
  busNumber: string;
  driverName: string;
  status: 'ON_TIME' | 'DELAYED' | 'MAJOR_DELAY' | 'ARRIVED';
  speed: number;
  lat: number;
  lng: number;
  capacity: number;
  studentsPicked: number;
  studentsDropped: number;
  routeId: string;
  fuelLevel: number;
  lastMaintenance: string;
}

export interface Route {
  id: string;
  name: string;
  stops: { name: string; lat: number; lng: number }[];
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  timestamp: Date;
  type: 'INFO' | 'ALERT' | 'SUCCESS';
}
