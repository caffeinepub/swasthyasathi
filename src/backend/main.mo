import Map "mo:core/Map";
import Array "mo:core/Array";
import Time "mo:core/Time";
import Int "mo:core/Int";
import List "mo:core/List";
import Order "mo:core/Order";
import Runtime "mo:core/Runtime";
import Nat "mo:core/Nat";
import Text "mo:core/Text";
import Iter "mo:core/Iter";
import AccessControl "authorization/access-control";
import MixinAuthorization "authorization/MixinAuthorization";

actor {
  // Type Definitions
  public type SyncRecord = {
    id : Text;
    timestamp : Int;
    patientType : Text;
    symptoms : [Text];
    triageResult : Text; // "RED", "YELLOW", "GREEN"
    ashaId : Text;
  };

  public type AggregateStats = {
    total : Nat;
    red : Nat;
    yellow : Nat;
    green : Nat;
    thisWeek : Nat;
  };

  public type SymptomFrequency = {
    symptom : Text;
    count : Nat;
  };

  // Internal Data Store
  let records = List.empty<SyncRecord>();

  // Initialize access control state
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  // Submit a batch of sync records
  public shared ({ caller }) func submitSyncBatch(newRecords : [SyncRecord]) : async Nat {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can submit records");
    };

    let validRecords = newRecords.filter(func(record) { record.triageResult == "RED" or record.triageResult == "YELLOW" or record.triageResult == "GREEN" });
    for (record in validRecords.values()) { records.add(record) };
    validRecords.size();
  };

  // Get aggregate statistics
  public query ({ caller }) func getAggregateStats() : async AggregateStats {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can view statistics");
    };

    let now = Time.now(); // Get current time
    let weekNano = Int.abs(7 * 24 * 60 * 60 * 1_000_000_000); // 1 week in nanoseconds
    let weekAgo = now - weekNano;

    var red = 0;
    var yellow = 0;
    var green = 0;
    var thisWeek = 0;

    for (record in records.values()) {
      switch (record.triageResult) {
        case ("RED") { red += 1 };
        case ("YELLOW") { yellow += 1 };
        case ("GREEN") { green += 1 };
        case (_) {};
      };
      if (record.timestamp > weekAgo) {// Count for records within last week
        thisWeek += 1;
      };
    };

    {
      total = records.size();
      red;
      yellow;
      green;
      thisWeek;
    };
  };

  module SymptomFrequency {
    public func compare(a : SymptomFrequency, b : SymptomFrequency) : Order.Order {
      Nat.compare(b.count, a.count);
    };
  };

  // Get symptom frequency analysis
  public query ({ caller }) func getSymptomFrequency() : async [SymptomFrequency] {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can view symptom frequency");
    };

    let symptomMap = Map.empty<Text, Nat>();

    // Aggregate symptom counts
    for (record in records.values()) {
      for (symptom in record.symptoms.values()) {
        let currentCount = switch (symptomMap.get(symptom)) {
          case (null) { 0 };
          case (?count) { count };
        };
        symptomMap.add(symptom, currentCount + 1);
      };
    };

    // Convert to entries array and sort by count
    let frequencyArray = symptomMap.toArray();
    let sortedFrequency = frequencyArray.sort(
      func(a, b) { Nat.compare(b.1, a.1) } // Sort in descending order
    );

    // Map entries back to SymptomFrequency array
    sortedFrequency.map(
      func((symptom, count)) {
        {
          symptom;
          count;
        };
      }
    );
  };

  // Clear old records
  public shared ({ caller }) func clearOldRecords(olderThanDays : Nat) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #admin)) {
      Runtime.trap("Unauthorized: Only admins can clear records");
    };

    let now = Time.now(); // Get current time
    let daysNano = olderThanDays * 24 * 60 * 60 * 1_000_000_000;
    let cutOffTimestamp = now - Int.abs(daysNano);

    // Filter and keep only recent records
    let recentRecords = records.toArray().filter(func(record) { record.timestamp > cutOffTimestamp });
    records.clear();
    for (record in recentRecords.values()) { records.add(record) };
  };
};
