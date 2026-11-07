export interface WaterQualityPrediction {
  overallScore: number;
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  summary: string;
  recommendations: string;
  confidence: number;
}

export interface Alert {
  id: string;
  title: string;
  message: string;
  severity: 'INFO' | 'WARNING' | 'HIGH' | 'CRITICAL';
  status: 'ACTIVE' | 'ACKNOWLEDGED' | 'RESOLVED';
  createdAt: string | Date;
  resolvedAt: string | Date | null;
}

export interface FeedingSchedule {
  id: string;
  feedType: 'STARTER' | 'GROWER' | 'FINISHER' | 'FLOATING' | 'SINKING' | 'CUSTOM';
  quantity: number;
  unit: string;
  feedTime: string;
  repeatDays: string[];
  isActive: boolean;
}

export interface FishBatch {
  species: string;
  quantity: number;
  stockedAt: string | Date;
}

export interface Device {
  id: string;
  name: string;
  serialNumber: string;
  status: 'ONLINE' | 'OFFLINE' | 'MAINTENANCE' | 'DISCONNECTED';
  batteryLevel: number | null;
  signalStrength: number | null;
  firmwareVersion: string | null;
  installedAt: string | Date | null;
  lastSeenAt: string | Date | null;
  sensorReadings: SensorReading[];
}

export interface SensorReading {
  recordedAt: Date;
  temperature: number;
  dissolvedOxygen: number;
  ph: number;
  turbidity: number;
  ammonia: number;
}

export interface PondDetailData {
  id: string;
  name: string;
  type: string;
  capacity: number;
  waterVolume: number;
  device: Device | null;
  fishBatches: FishBatch[];
  feedingSchedules: FeedingSchedule[];
  alerts: Alert[];
  waterQualityPredictions: WaterQualityPrediction[];
}
