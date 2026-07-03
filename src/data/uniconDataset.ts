/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface BuildingData {
  id: string;
  name: string;
  type: 'hostel' | 'academic' | 'utility' | 'lab';
  currentUsage: number; // in kW
  dailyAverage: number; // in kWh
  status: 'Normal' | 'High Usage' | 'Critical';
  peakDemand: number; // in kW
  energyLimit: number; // in kW (for threshold alerts)
  description: string;
}

export interface HourlyUsage {
  hour: number; // 0-23
  "Hostel A": number;
  "Hostel B": number;
  "Academic Block": number;
  "Library": number;
  "Cafeteria": number;
  "Laboratories": number;
  total: number;
}

export interface DailyUsage {
  date: string; // YYYY-MM-DD or MM/DD
  "Hostel A": number;
  "Hostel B": number;
  "Academic Block": number;
  "Library": number;
  "Cafeteria": number;
  "Laboratories": number;
  total: number;
  cost: number; // in USD or local currency
  savings: number; // in kWh saved compared to baseline
}

export interface Anomaly {
  id: string;
  timestamp: string;
  building: string;
  actualUsage: number; // kW
  expectedUsage: number; // kW
  status: 'Critical' | 'Warning' | 'Resolved';
  type: 'Spike' | 'Drop' | 'Overnight';
  description: string;
}

export interface ForecastDay {
  day: string; // e.g., "Mon", "Tue" or date
  predicted: number; // kWh
  lowInterval: number; // kWh (confidence interval low)
  highInterval: number; // kWh (confidence interval high)
  estimatedCost: number; // $
  peakHour: string; // e.g., "14:00"
}

export interface Recommendation {
  id: string;
  priority: 'High' | 'Medium' | 'Low';
  estimatedSavings: number; // USD saved monthly or kWh
  buildingAffected: string;
  suggestedAction: string;
  rationale: string;
  category: 'HVAC' | 'Lighting' | 'Equipment' | 'Load Shifting';
  implemented: boolean;
}

export interface Alert {
  id: string;
  type: 'critical' | 'warning' | 'info';
  title: string;
  message: string;
  timestamp: string;
  building: string;
  acknowledged: boolean;
}

// 1. Core Buildings Info
export const buildings: BuildingData[] = [
  {
    id: 'hostel-a',
    name: 'Hostel A',
    type: 'hostel',
    currentUsage: 42.5,
    dailyAverage: 980,
    status: 'Normal',
    peakDemand: 65.0,
    energyLimit: 60.0,
    description: 'Male student accommodation block housing 400+ students. Usage peak is typically early morning and evening.'
  },
  {
    id: 'hostel-b',
    name: 'Hostel B',
    type: 'hostel',
    currentUsage: 78.2,
    dailyAverage: 1450,
    status: 'Critical',
    peakDemand: 82.5,
    energyLimit: 65.0,
    description: 'Female student accommodation block housing 450+ students. Currently experiencing anomalous air conditioner and water heater activity.'
  },
  {
    id: 'academic-block',
    name: 'Academic Block',
    type: 'academic',
    currentUsage: 110.4,
    dailyAverage: 2100,
    status: 'Normal',
    peakDemand: 145.0,
    energyLimit: 130.0,
    description: 'Primary lecture halls, staff offices, and seminar rooms. Active mainly during business hours 08:00 - 18:00.'
  },
  {
    id: 'library',
    name: 'Library',
    type: 'academic',
    currentUsage: 55.1,
    dailyAverage: 1200,
    status: 'High Usage',
    peakDemand: 70.0,
    energyLimit: 55.0,
    description: '24/7 central library with extensive HVAC loads for books archiving and learning hubs.'
  },
  {
    id: 'cafeteria',
    name: 'Cafeteria',
    type: 'utility',
    currentUsage: 28.3,
    dailyAverage: 620,
    status: 'Normal',
    peakDemand: 55.0,
    energyLimit: 45.0,
    description: 'Central dining hall and campus food court. Usage spikes during breakfast, lunch, and dinner prep cycles.'
  },
  {
    id: 'laboratories',
    name: 'Laboratories',
    type: 'lab',
    currentUsage: 95.7,
    dailyAverage: 1980,
    status: 'Normal',
    peakDemand: 130.0,
    energyLimit: 110.0,
    description: 'Heavy science and computing labs running experiments, server clusters, and cooling fans.'
  }
];

// 2. Hourly Consumption (Typical 24-hour cycle from UNICON dataset)
export const hourlyData: HourlyUsage[] = [
  { hour: 0, "Hostel A": 25, "Hostel B": 38, "Academic Block": 15, "Library": 35, "Cafeteria": 8, "Laboratories": 45, total: 166 },
  { hour: 1, "Hostel A": 22, "Hostel B": 35, "Academic Block": 14, "Library": 30, "Cafeteria": 5, "Laboratories": 45, total: 151 },
  { hour: 2, "Hostel A": 20, "Hostel B": 34, "Academic Block": 12, "Library": 25, "Cafeteria": 5, "Laboratories": 44, total: 140 },
  { hour: 3, "Hostel A": 19, "Hostel B": 32, "Academic Block": 12, "Library": 20, "Cafeteria": 5, "Laboratories": 42, total: 130 },
  { hour: 4, "Hostel A": 18, "Hostel B": 31, "Academic Block": 12, "Library": 18, "Cafeteria": 8, "Laboratories": 42, total: 129 },
  { hour: 5, "Hostel A": 25, "Hostel B": 35, "Academic Block": 15, "Library": 18, "Cafeteria": 12, "Laboratories": 42, total: 147 },
  { hour: 6, "Hostel A": 35, "Hostel B": 48, "Academic Block": 25, "Library": 22, "Cafeteria": 20, "Laboratories": 45, total: 195 },
  { hour: 7, "Hostel A": 45, "Hostel B": 62, "Academic Block": 50, "Library": 35, "Cafeteria": 35, "Laboratories": 52, total: 279 },
  { hour: 8, "Hostel A": 40, "Hostel B": 55, "Academic Block": 95, "Library": 58, "Cafeteria": 42, "Laboratories": 85, total: 375 },
  { hour: 9, "Hostel A": 30, "Hostel B": 42, "Academic Block": 115, "Library": 68, "Cafeteria": 38, "Laboratories": 102, total: 395 },
  { hour: 10, "Hostel A": 28, "Hostel B": 39, "Academic Block": 120, "Library": 72, "Cafeteria": 30, "Laboratories": 110, total: 399 },
  { hour: 11, "Hostel A": 26, "Hostel B": 38, "Academic Block": 125, "Library": 75, "Cafeteria": 32, "Laboratories": 115, total: 412 },
  { hour: 12, "Hostel A": 32, "Hostel B": 45, "Academic Block": 110, "Library": 70, "Cafeteria": 55, "Laboratories": 98, total: 410 },
  { hour: 13, "Hostel A": 35, "Hostel B": 48, "Academic Block": 105, "Library": 65, "Cafeteria": 48, "Laboratories": 95, total: 396 },
  { hour: 14, "Hostel A": 28, "Hostel B": 40, "Academic Block": 128, "Library": 78, "Cafeteria": 30, "Laboratories": 118, total: 422 },
  { hour: 15, "Hostel A": 27, "Hostel B": 38, "Academic Block": 124, "Library": 76, "Cafeteria": 28, "Laboratories": 122, total: 415 },
  { hour: 16, "Hostel A": 29, "Hostel B": 41, "Academic Block": 110, "Library": 70, "Cafeteria": 26, "Laboratories": 115, total: 391 },
  { hour: 17, "Hostel A": 38, "Hostel B": 52, "Academic Block": 80, "Library": 62, "Cafeteria": 32, "Laboratories": 98, total: 362 },
  { hour: 18, "Hostel A": 52, "Hostel B": 68, "Academic Block": 45, "Library": 55, "Cafeteria": 45, "Laboratories": 75, total: 340 },
  { hour: 19, "Hostel A": 62, "Hostel B": 78, "Academic Block": 35, "Library": 52, "Cafeteria": 48, "Laboratories": 65, total: 340 },
  { hour: 20, "Hostel A": 65, "Hostel B": 82, "Academic Block": 28, "Library": 50, "Cafeteria": 35, "Laboratories": 58, total: 318 },
  { hour: 21, "Hostel A": 58, "Hostel B": 74, "Academic Block": 22, "Library": 48, "Cafeteria": 22, "Laboratories": 55, total: 279 },
  { hour: 22, "Hostel A": 48, "Hostel B": 62, "Academic Block": 18, "Library": 45, "Cafeteria": 15, "Laboratories": 52, total: 240 },
  { hour: 23, "Hostel A": 35, "Hostel B": 48, "Academic Block": 16, "Library": 40, "Cafeteria": 10, "Laboratories": 48, total: 197 }
];

// 3. Daily Energy Trend Over 14 Days
export const dailyTrendData: DailyUsage[] = [
  { date: "06/17", "Hostel A": 960, "Hostel B": 1380, "Academic Block": 2050, "Library": 1180, "Cafeteria": 600, "Laboratories": 1920, total: 8090, cost: 970.80, savings: 320 },
  { date: "06/18", "Hostel A": 980, "Hostel B": 1390, "Academic Block": 2100, "Library": 1190, "Cafeteria": 610, "Laboratories": 1940, total: 8210, cost: 985.20, savings: 300 },
  { date: "06/19", "Hostel A": 950, "Hostel B": 1420, "Academic Block": 2150, "Library": 1210, "Cafeteria": 630, "Laboratories": 1960, total: 8320, cost: 998.40, savings: 280 },
  { date: "06/20", "Hostel A": 920, "Hostel B": 1400, "Academic Block": 2080, "Library": 1150, "Cafeteria": 590, "Laboratories": 1890, total: 8030, cost: 963.60, savings: 350 },
  { date: "06/21", "Hostel A": 1020, "Hostel B": 1480, "Academic Block": 850, "Library": 800, "Cafeteria": 450, "Laboratories": 720, total: 5320, cost: 638.40, savings: 450 }, // Weekend
  { date: "06/22", "Hostel A": 1050, "Hostel B": 1520, "Academic Block": 880, "Library": 820, "Cafeteria": 460, "Laboratories": 740, total: 5470, cost: 656.40, savings: 430 }, // Weekend
  { date: "06/23", "Hostel A": 970, "Hostel B": 1410, "Academic Block": 2120, "Library": 1220, "Cafeteria": 620, "Laboratories": 1950, total: 8310, cost: 997.20, savings: 290 },
  { date: "06/24", "Hostel A": 990, "Hostel B": 1430, "Academic Block": 2180, "Library": 1240, "Cafeteria": 615, "Laboratories": 2010, total: 8465, cost: 1015.80, savings: 250 },
  { date: "06/25", "Hostel A": 1010, "Hostel B": 1440, "Academic Block": 2200, "Library": 1250, "Cafeteria": 630, "Laboratories": 2040, total: 8570, cost: 1028.40, savings: 220 },
  { date: "06/26", "Hostel A": 980, "Hostel B": 1460, "Academic Block": 2170, "Library": 1280, "Cafeteria": 640, "Laboratories": 2020, total: 8550, cost: 1026.00, savings: 230 },
  { date: "06/27", "Hostel A": 965, "Hostel B": 1490, "Academic Block": 2090, "Library": 1210, "Cafeteria": 620, "Laboratories": 1980, total: 8355, cost: 1002.60, savings: 270 },
  { date: "06/28", "Hostel A": 1030, "Hostel B": 1550, "Academic Block": 890, "Library": 850, "Cafeteria": 480, "Laboratories": 760, total: 5560, cost: 667.20, savings: 410 }, // Weekend
  { date: "06/29", "Hostel A": 1040, "Hostel B": 1620, "Academic Block": 910, "Library": 890, "Cafeteria": 490, "Laboratories": 780, total: 5730, cost: 687.60, savings: 380 }, // Weekend
  { date: "06/30", "Hostel A": 980, "Hostel B": 1870, "Academic Block": 2100, "Library": 1420, "Cafeteria": 620, "Laboratories": 1980, total: 8970, cost: 1076.40, savings: 150 } // Today (High anomaly in Hostel B & Library)
];

// 4. Anomaly List (UNICON Identified Spikes and Drops)
export const anomalies: Anomaly[] = [
  {
    id: 'anom-01',
    timestamp: '2026-06-30 02:15',
    building: 'Hostel B',
    actualUsage: 68.4,
    expectedUsage: 34.0,
    status: 'Critical',
    type: 'Overnight',
    description: 'Hostel B consumed 45% more energy than its weekly average. Abnormal overnight air conditioning loads or water pump malfunctions suspected.'
  },
  {
    id: 'anom-02',
    timestamp: '2026-06-30 22:30',
    building: 'Library',
    actualUsage: 58.2,
    expectedUsage: 40.0,
    status: 'Warning',
    type: 'Spike',
    description: 'Library energy usage remained abnormally high after typical operational study hours. Mechanical ventilation schedules may be set to static override.'
  },
  {
    id: 'anom-03',
    timestamp: '2026-06-29 03:00',
    building: 'Laboratories',
    actualUsage: 88.0,
    expectedUsage: 42.0,
    status: 'Warning',
    type: 'Overnight',
    description: 'Laboratory Block showed abnormal overnight power consumption. HVAC and compressor units in Material Sciences wing remained fully engaged overnight.'
  },
  {
    id: 'anom-04',
    timestamp: '2026-06-28 12:00',
    building: 'Academic Block',
    actualUsage: 142.0,
    expectedUsage: 110.0,
    status: 'Warning',
    type: 'Spike',
    description: 'Extreme midday power surge. Dual lecture hall A/C units engaged simultaneously with lab centrifuge testing.'
  },
  {
    id: 'anom-05',
    timestamp: '2026-06-25 15:00',
    building: 'Cafeteria',
    actualUsage: 15.0,
    expectedUsage: 32.0,
    status: 'Resolved',
    type: 'Drop',
    description: 'Sudden drop in energy usage. Main freezer circuit tripped. Power was successfully rerouted and compressor active state was restored.'
  }
];

// 5. Forecasting Predictions (7-Day Forecast based on UNICON dataset regression)
export const forecastData: ForecastDay[] = [
  { day: "Wednesday (Tomorrow)", predicted: 8350, lowInterval: 8050, highInterval: 8650, estimatedCost: 1002.00, peakHour: "11:00" },
  { day: "Thursday", predicted: 8420, lowInterval: 8120, highInterval: 8720, estimatedCost: 1010.40, peakHour: "14:00" },
  { day: "Friday", predicted: 8550, lowInterval: 8250, highInterval: 8850, estimatedCost: 1026.00, peakHour: "14:00" },
  { day: "Saturday", predicted: 5600, lowInterval: 5350, highInterval: 5850, estimatedCost: 672.00, peakHour: "19:00" },
  { day: "Sunday", predicted: 5450, lowInterval: 5200, highInterval: 5700, estimatedCost: 654.00, peakHour: "20:00" },
  { day: "Monday", predicted: 8280, lowInterval: 7980, highInterval: 8580, estimatedCost: 993.60, peakHour: "10:00" },
  { day: "Tuesday", predicted: 8390, lowInterval: 8090, highInterval: 8690, estimatedCost: 1006.80, peakHour: "11:00" }
];

// 6. AI recommendations
export const recommendations: Recommendation[] = [
  {
    id: 'rec-01',
    priority: 'High',
    estimatedSavings: 180, // $ savings per month
    buildingAffected: 'Hostel B',
    suggestedAction: 'Deploy automated cut-off switches for geysers and optimize smart thermostat timers.',
    rationale: 'Hostel B is showing consistent overnight spikes in power, likely due to water heating elements and HVAC left at full capacity overnight.',
    category: 'Equipment',
    implemented: false
  },
  {
    id: 'rec-02',
    priority: 'High',
    estimatedSavings: 120,
    buildingAffected: 'Library',
    suggestedAction: 'Integrate lighting controls and transition HVAC setpoint to eco-mode (76°F) from 22:00 to 06:00.',
    rationale: 'Library occupancy drops by 85% after 22:00, but electricity consumption stays at 78% of peak capacity.',
    category: 'HVAC',
    implemented: false
  },
  {
    id: 'rec-03',
    priority: 'Medium',
    estimatedSavings: 150,
    buildingAffected: 'Laboratories',
    suggestedAction: 'Schedule high-load machinery and high-performance computing tasks during off-peak windows.',
    rationale: 'Shifting the server cooling cycles and heavy research machinery off peak demand hours (11:00 - 15:00) reduces demand charge tariffs.',
    category: 'Load Shifting',
    implemented: false
  },
  {
    id: 'rec-04',
    priority: 'Medium',
    estimatedSavings: 75,
    buildingAffected: 'Academic Block',
    suggestedAction: 'Install motion-sensor lighting grids in lecture rooms and offices.',
    rationale: 'Classrooms are frequently vacant during lunch breaks and afternoon hours with full light arrays active.',
    category: 'Lighting',
    implemented: true
  },
  {
    id: 'rec-05',
    priority: 'Low',
    estimatedSavings: 45,
    buildingAffected: 'Cafeteria',
    suggestedAction: 'Perform defrost cycle maintenance on main refrigeration units.',
    rationale: 'Frost buildup in the walk-in freezers increases compressor duty cycle by 12.5%.',
    category: 'Equipment',
    implemented: false
  }
];

// 7. Initial Alerts
export const alerts: Alert[] = [
  {
    id: 'alert-01',
    type: 'critical',
    title: 'Abnormal Energy Spike Detected',
    message: 'Hostel B consumption exceeded the critical threshold (currently at 78.2 kW vs expected 42.0 kW).',
    timestamp: '10 mins ago',
    building: 'Hostel B',
    acknowledged: false
  },
  {
    id: 'alert-02',
    type: 'warning',
    title: 'Building Approaching Peak Demand Limit',
    message: 'Library is operating at 55.1 kW, approaching its designated capacity limit of 55.0 kW.',
    timestamp: '45 mins ago',
    building: 'Library',
    acknowledged: false
  },
  {
    id: 'alert-03',
    type: 'info',
    title: 'Predicted Increase in Tomorrow\'s Consumption',
    message: 'Ambient weather forecast indicates temperature rise, models predict a 4.2% increase in cooling demand.',
    timestamp: '2 hours ago',
    building: 'Academic Block',
    acknowledged: true
  }
];

// Heatmap Data (Days of the week x Hours of the day)
// 0: low consumption (<150kW), 1: moderate (150-250kW), 2: medium (250-350kW), 3: high (350-450kW)
export const daysOfWeek = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
export const hoursOfDay = ["00:00", "04:00", "08:00", "12:00", "16:00", "20:00"];

export interface HeatmapPoint {
  day: string;
  hour: string;
  intensity: number; // 0-100% scale
  value: number; // actual kW
}

export const heatmapData: HeatmapPoint[] = [
  // Monday
  { day: "Mon", hour: "00:00", intensity: 25, value: 145 },
  { day: "Mon", hour: "04:00", intensity: 20, value: 120 },
  { day: "Mon", hour: "08:00", intensity: 75, value: 380 },
  { day: "Mon", hour: "12:00", intensity: 90, value: 430 },
  { day: "Mon", hour: "16:00", intensity: 80, value: 395 },
  { day: "Mon", hour: "20:00", intensity: 55, value: 290 },
  // Tuesday
  { day: "Tue", hour: "00:00", intensity: 28, value: 155 },
  { day: "Tue", hour: "04:00", intensity: 22, value: 125 },
  { day: "Tue", hour: "08:00", intensity: 80, value: 395 },
  { day: "Tue", hour: "12:00", intensity: 95, value: 445 },
  { day: "Tue", hour: "16:00", intensity: 82, value: 405 },
  { day: "Tue", hour: "20:00", intensity: 60, value: 310 },
  // Wednesday
  { day: "Wed", hour: "00:00", intensity: 24, value: 140 },
  { day: "Wed", hour: "04:00", intensity: 21, value: 121 },
  { day: "Wed", hour: "08:00", intensity: 78, value: 385 },
  { day: "Wed", hour: "12:00", intensity: 92, value: 438 },
  { day: "Wed", hour: "16:00", intensity: 85, value: 412 },
  { day: "Wed", hour: "20:00", intensity: 58, value: 302 },
  // Thursday
  { day: "Thu", hour: "00:00", intensity: 27, value: 150 },
  { day: "Thu", hour: "04:00", intensity: 23, value: 128 },
  { day: "Thu", hour: "08:00", intensity: 82, value: 405 },
  { day: "Thu", hour: "12:00", intensity: 98, value: 455 },
  { day: "Thu", hour: "16:00", intensity: 88, value: 420 },
  { day: "Thu", hour: "20:00", intensity: 62, value: 320 },
  // Friday
  { day: "Fri", hour: "00:00", intensity: 30, value: 160 },
  { day: "Fri", hour: "04:00", intensity: 25, value: 135 },
  { day: "Fri", hour: "08:00", intensity: 75, value: 375 },
  { day: "Fri", hour: "12:00", intensity: 88, value: 425 },
  { day: "Fri", hour: "16:00", intensity: 72, value: 360 },
  { day: "Fri", hour: "20:00", intensity: 50, value: 270 },
  // Saturday
  { day: "Sat", hour: "00:00", intensity: 45, value: 220 },
  { day: "Sat", hour: "04:00", intensity: 38, value: 195 },
  { day: "Sat", hour: "08:00", intensity: 32, value: 180 },
  { day: "Sat", hour: "12:00", intensity: 48, value: 230 },
  { day: "Sat", hour: "16:00", intensity: 42, value: 215 },
  { day: "Sat", hour: "20:00", intensity: 52, value: 245 },
  // Sunday
  { day: "Sun", hour: "00:00", intensity: 42, value: 210 },
  { day: "Sun", hour: "04:00", intensity: 35, value: 185 },
  { day: "Sun", hour: "08:00", intensity: 28, value: 165 },
  { day: "Sun", hour: "12:00", intensity: 40, value: 205 },
  { day: "Sun", hour: "16:00", intensity: 38, value: 198 },
  { day: "Sun", hour: "20:00", intensity: 54, value: 255 }
];
