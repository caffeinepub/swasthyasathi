import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface SymptomFrequency {
    symptom: string;
    count: bigint;
}
export interface SyncRecord {
    id: string;
    ashaId: string;
    triageResult: string;
    timestamp: bigint;
    patientType: string;
    symptoms: Array<string>;
}
export interface AggregateStats {
    red: bigint;
    total: bigint;
    thisWeek: bigint;
    green: bigint;
    yellow: bigint;
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    clearOldRecords(olderThanDays: bigint): Promise<void>;
    getAggregateStats(): Promise<AggregateStats>;
    getCallerUserRole(): Promise<UserRole>;
    getSymptomFrequency(): Promise<Array<SymptomFrequency>>;
    isCallerAdmin(): Promise<boolean>;
    submitSyncBatch(newRecords: Array<SyncRecord>): Promise<bigint>;
}
