// =============================================================================
// FILE: data/mockBioData.ts
// STATUS: DEPRECATED — DO NOT ADD NEW CODE HERE
//
// This file previously contained both Apple Health sleep data AND Clair Health
// hormone data. Clair Health has been REMOVED from Pulse.
//
// MIGRATION:
// All biological data is now in data/appleHealthData.ts.
// All imports that previously used this file should now use:
//   import { ... } from '../data/appleHealthData'
//
// This file re-exports from appleHealthData.ts for backwards compatibility
// during the transition. Once all components are updated, delete this file.
//
// DECISION: Clair Health removed because:
// 1. Requires separate wearable hardware — friction for users
// 2. Apple Health is already on every iPhone
// 3. Energy curve can be accurately derived from Apple Health sleep metrics alone
//    using the chronobiology model in appleHealthData.ts → deriveEnergyFromSleep()
// See data/appleHealthData.ts for the full decision log.
// =============================================================================

export {
  mockLastNightSleep as mockSleepData,
  mockSleepHistory,
  deriveEnergyFromSleep,
  getCurrentEnergyData as getCurrentHormoneData,
  getCurrentEnergyWindow as getEnergyWindow,
  getDayCapacity,
  getEnergyWindowsForDay,
} from './appleHealthData'

// Re-export types for backwards compatibility
export type { AppleHealthSleepData as SleepData, EnergyDataPoint as HormoneDataPoint } from './appleHealthData'
