const express = require('express');
const router = express.Router();
const { getDB } = require('../config/db');

// GET /api/queries/demo — Run all demo queries and return results
router.get('/demo', async (req, res) => {
  try {
    const db = getDB();
    const results = {};

    // ══════════════════════════════════════════
    // 1. COMPARISON OPERATORS
    // ══════════════════════════════════════════

    // $gt — Drivers with more than 1000 trips
    results.q1_gt = {
      label: "Drivers with total_trips > 1000 ($gt)",
      query: 'db.drivers.find({ total_trips: { $gt: 1000 } }, { name:1, total_trips:1, _id:0 })',
      data: await db.collection('drivers').find({ total_trips: { $gt: 1000 } }, { projection: { name:1, total_trips:1, _id:0 } }).toArray()
    };

    // $lte — Vehicles with km <= 45000
    results.q2_lte = {
      label: "Vehicles with kilometers_driven <= 45000 ($lte)",
      query: 'db.vehicles.find({ kilometers_driven: { $lte: 45000 } }, { model:1, kilometers_driven:1, _id:0 })',
      data: await db.collection('vehicles').find({ kilometers_driven: { $lte: 45000 } }, { projection: { model:1, kilometers_driven:1, _id:0 } }).toArray()
    };

    // $in — Drivers in specific cities
    results.q3_in = {
      label: "Drivers in Chandigarh, Delhi, or Mumbai ($in)",
      query: 'db.drivers.find({ "contact.address.city": { $in: ["Chandigarh","Delhi","Mumbai"] } }, { name:1, "contact.address.city":1, _id:0 })',
      data: await db.collection('drivers').find(
        { "contact.address.city": { $in: ["Chandigarh","Delhi","Mumbai"] } },
        { projection: { name:1, "contact.address.city":1, _id:0 } }
      ).toArray()
    };

    // $ne — Trips not cancelled
    results.q4_ne = {
      label: "Trips that are NOT cancelled ($ne)",
      query: 'db.trips.find({ status: { $ne: "cancelled" } }, { trip_id:1, status:1, fare:1, _id:0 })',
      data: await db.collection('trips').find(
        { status: { $ne: 'cancelled' } },
        { projection: { trip_id:1, status:1, fare:1, _id:0 } }
      ).toArray()
    };

    // $nin — Vehicles not CNG or Electric
    results.q5_nin = {
      label: "Vehicles with fuel type NOT CNG or Electric ($nin)",
      query: 'db.vehicles.find({ fuel_type: { $nin: ["CNG","Electric"] } }, { model:1, fuel_type:1, _id:0 })',
      data: await db.collection('vehicles').find(
        { fuel_type: { $nin: ['CNG','Electric'] } },
        { projection: { model:1, fuel_type:1, _id:0 } }
      ).toArray()
    };

    // $gte + $lte — Fares between 150 and 350
    results.q6_range = {
      label: "Trips with fare between ₹150 and ₹350 ($gte + $lte)",
      query: 'db.trips.find({ fare: { $gte: 150, $lte: 350 } }, { trip_id:1, fare:1, status:1, _id:0 })',
      data: await db.collection('trips').find(
        { fare: { $gte: 150, $lte: 350 } },
        { projection: { trip_id:1, fare:1, status:1, _id:0 } }
      ).toArray()
    };

    // ══════════════════════════════════════════
    // 2. LOGICAL OPERATORS
    // ══════════════════════════════════════════

    // $and — Active drivers with experience > 5 years
    results.q7_and = {
      label: "Active drivers with experience_years > 5 ($and)",
      query: 'db.drivers.find({ $and: [{ status: "active" }, { experience_years: { $gt: 5 } }] }, { name:1, status:1, experience_years:1, _id:0 })',
      data: await db.collection('drivers').find(
        { $and: [{ status: 'active' }, { experience_years: { $gt: 5 } }] },
        { projection: { name:1, status:1, experience_years:1, _id:0 } }
      ).toArray()
    };

    // $or — Trips completed OR ongoing
    results.q8_or = {
      label: "Trips that are completed OR ongoing ($or)",
      query: 'db.trips.find({ $or: [{ status: "completed" }, { status: "ongoing" }] }, { trip_id:1, status:1, fare:1, _id:0 })',
      data: await db.collection('trips').find(
        { $or: [{ status: 'completed' }, { status: 'ongoing' }] },
        { projection: { trip_id:1, status:1, fare:1, _id:0 } }
      ).toArray()
    };

    // $not — Drivers who are NOT unverified
    results.q9_not = {
      label: "Verified drivers only ($not with $eq false)",
      query: 'db.drivers.find({ verified: { $not: { $eq: false } } }, { name:1, verified:1, _id:0 })',
      data: await db.collection('drivers').find(
        { verified: { $not: { $eq: false } } },
        { projection: { name:1, verified:1, _id:0 } }
      ).toArray()
    };

    // $nor — Vehicles that are NOT active AND NOT maintenance
    results.q10_nor = {
      label: "Vehicles that are neither active nor in maintenance ($nor)",
      query: 'db.vehicles.find({ $nor: [{ status: "active" }, { status: "maintenance" }] }, { model:1, status:1, _id:0 })',
      data: await db.collection('vehicles').find(
        { $nor: [{ status: 'active' }, { status: 'maintenance' }] },
        { projection: { model:1, status:1, _id:0 } }
      ).toArray()
    };

    // ══════════════════════════════════════════
    // 3. ELEMENT OPERATORS
    // ══════════════════════════════════════════

    // $exists — Trips that have waypoints field
    results.q11_exists = {
      label: "Trips where waypoints field exists ($exists: true)",
      query: 'db.trips.find({ waypoints: { $exists: true } }, { trip_id:1, _id:0 })',
      data: await db.collection('trips').find(
        { waypoints: { $exists: true } },
        { projection: { trip_id:1, _id:0 } }
      ).toArray()
    };

    // $type — Drivers where earnings is a number (BSON type 16=int, 1=double)
    results.q12_type = {
      label: "Drivers where earnings field is of type number ($type)",
      query: 'db.drivers.find({ earnings: { $type: "number" } }, { name:1, earnings:1, _id:0 })',
      data: await db.collection('drivers').find(
        { earnings: { $type: 'number' } },
        { projection: { name:1, earnings:1, _id:0 } }
      ).toArray()
    };

    // ══════════════════════════════════════════
    // 4. ARRAY QUERY OPERATORS
    // ══════════════════════════════════════════

    // $all — Drivers who speak Hindi AND English
    results.q13_all = {
      label: "Drivers who speak both Hindi AND English ($all)",
      query: 'db.drivers.find({ languages: { $all: ["Hindi","English"] } }, { name:1, languages:1, _id:0 })',
      data: await db.collection('drivers').find(
        { languages: { $all: ['Hindi','English'] } },
        { projection: { name:1, languages:1, _id:0 } }
      ).toArray()
    };

    // $elemMatch — Drivers with at least one rating >= 4.8
    results.q14_elemmatch = {
      label: "Drivers with at least one rating >= 4.8 ($elemMatch)",
      query: 'db.drivers.find({ ratings: { $elemMatch: { $gte: 4.8 } } }, { name:1, ratings:1, _id:0 })',
      data: await db.collection('drivers').find(
        { ratings: { $elemMatch: { $gte: 4.8 } } },
        { projection: { name:1, ratings:1, _id:0 } }
      ).toArray()
    };

    // $size — Drivers who have exactly 2 languages
    results.q15_size = {
      label: "Drivers who speak exactly 2 languages ($size)",
      query: 'db.drivers.find({ languages: { $size: 2 } }, { name:1, languages:1, _id:0 })',
      data: await db.collection('drivers').find(
        { languages: { $size: 2 } },
        { projection: { name:1, languages:1, _id:0 } }
      ).toArray()
    };

    // ══════════════════════════════════════════
    // 5. NESTED DOCUMENT QUERIES
    // ══════════════════════════════════════════

    // Dot notation — driver city
    results.q16_nested = {
      label: "Drivers from Chandigarh (nested doc dot notation)",
      query: 'db.drivers.find({ "contact.address.city": "Chandigarh" }, { name:1, "contact.address":1, _id:0 })',
      data: await db.collection('drivers').find(
        { "contact.address.city": "Chandigarh" },
        { projection: { name:1, "contact.address":1, _id:0 } }
      ).toArray()
    };

    // Nested in trip — payment method
    results.q17_nested_trip = {
      label: "Trips paid via UPI (nested payment doc query)",
      query: 'db.trips.find({ "payment.method": "UPI", "payment.status": "success" }, { trip_id:1, "payment.method":1, fare:1, _id:0 })',
      data: await db.collection('trips').find(
        { "payment.method": "UPI", "payment.status": "success" },
        { projection: { trip_id:1, "payment.method":1, fare:1, _id:0 } }
      ).toArray()
    };

    // Waypoints array of embedded docs
    results.q18_embedded_array = {
      label: "Trips with waypoints (non-empty array of embedded docs)",
      query: 'db.trips.find({ "waypoints.0": { $exists: true } }, { trip_id:1, "waypoints":1, _id:0 })',
      data: await db.collection('trips').find(
        { "waypoints.0": { $exists: true } },
        { projection: { trip_id:1, waypoints:1, _id:0 } }
      ).toArray()
    };

    // ══════════════════════════════════════════
    // 6. UPDATE OPERATORS (show before/after)
    // ══════════════════════════════════════════

    // $inc — Increment DRV001 total_trips by 1
    await db.collection('drivers').updateOne({ driver_id: 'DRV001' }, { $inc: { total_trips: 1 } });
    const afterInc = await db.collection('drivers').findOne({ driver_id: 'DRV001' }, { projection: { name:1, total_trips:1, _id:0 } });
    results.q19_inc = {
      label: "Increment DRV001 total_trips by 1 ($inc)",
      query: "db.drivers.updateOne({ driver_id: 'DRV001' }, { $inc: { total_trips: 1 } })",
      data: [afterInc]
    };

    // $mul — Multiply DRV002 earnings by 1.1 (10% bonus)
    await db.collection('drivers').updateOne({ driver_id: 'DRV002' }, { $mul: { earnings: 1.1 } });
    const afterMul = await db.collection('drivers').findOne({ driver_id: 'DRV002' }, { projection: { name:1, earnings:1, _id:0 } });
    results.q20_mul = {
      label: "Give DRV002 a 10% earnings bonus ($mul by 1.1)",
      query: "db.drivers.updateOne({ driver_id: 'DRV002' }, { $mul: { earnings: 1.1 } })",
      data: [afterMul]
    };

    // $set — Update vehicle VH006 status to active
    await db.collection('vehicles').updateOne({ vehicle_id: 'VH006' }, { $set: { status: 'active', "maintenance.last_service": new Date() } });
    const afterSet = await db.collection('vehicles').findOne({ vehicle_id: 'VH006' }, { projection: { model:1, status:1, _id:0 } });
    results.q21_set = {
      label: "Update VH006 status to active ($set)",
      query: "db.vehicles.updateOne({ vehicle_id: 'VH006' }, { $set: { status: 'active' } })",
      data: [afterSet]
    };

    // $push — Add new rating to DRV003
    await db.collection('drivers').updateOne({ driver_id: 'DRV003' }, { $push: { ratings: 4.9 } });
    const afterPush = await db.collection('drivers').findOne({ driver_id: 'DRV003' }, { projection: { name:1, ratings:1, _id:0 } });
    results.q22_push = {
      label: "Append new rating 4.9 to DRV003 ($push)",
      query: "db.drivers.updateOne({ driver_id: 'DRV003' }, { $push: { ratings: 4.9 } })",
      data: [afterPush]
    };

    // $addToSet — Add language if not already present
    await db.collection('drivers').updateOne({ driver_id: 'DRV001' }, { $addToSet: { languages: 'Urdu' } });
    const afterAddToSet = await db.collection('drivers').findOne({ driver_id: 'DRV001' }, { projection: { name:1, languages:1, _id:0 } });
    results.q23_addToSet = {
      label: "Add 'Urdu' to DRV001 languages (no duplicates) ($addToSet)",
      query: "db.drivers.updateOne({ driver_id: 'DRV001' }, { $addToSet: { languages: 'Urdu' } })",
      data: [afterAddToSet]
    };

    // $pull — Remove rating of 3.5 from DRV006
    await db.collection('drivers').updateOne({ driver_id: 'DRV006' }, { $pull: { ratings: 3.5 } });
    const afterPull = await db.collection('drivers').findOne({ driver_id: 'DRV006' }, { projection: { name:1, ratings:1, _id:0 } });
    results.q24_pull = {
      label: "Remove low rating 3.5 from DRV006 ($pull)",
      query: "db.drivers.updateOne({ driver_id: 'DRV006' }, { $pull: { ratings: 3.5 } })",
      data: [afterPull]
    };

    // $pop — Remove last rating from DRV004
    await db.collection('drivers').updateOne({ driver_id: 'DRV004' }, { $pop: { ratings: 1 } });
    const afterPop = await db.collection('drivers').findOne({ driver_id: 'DRV004' }, { projection: { name:1, ratings:1, _id:0 } });
    results.q25_pop = {
      label: "Remove last element from DRV004 ratings ($pop: 1)",
      query: "db.drivers.updateOne({ driver_id: 'DRV004' }, { $pop: { ratings: 1 } })",
      data: [afterPop]
    };

    // $push with $each and $sort — Add multiple ratings sorted
    await db.collection('drivers').updateOne(
      { driver_id: 'DRV007' },
      { $push: { ratings: { $each: [4.6, 4.4, 4.8], $sort: 1, $slice: -5 } } }
    );
    const afterEach = await db.collection('drivers').findOne({ driver_id: 'DRV007' }, { projection: { name:1, ratings:1, _id:0 } });
    results.q26_push_each_sort = {
      label: "Add multiple ratings, sort asc, keep last 5 ($push $each $sort $slice)",
      query: "db.drivers.updateOne({ driver_id: 'DRV007' }, { $push: { ratings: { $each:[4.6,4.4,4.8], $sort:1, $slice:-5 } } })",
      data: [afterEach]
    };

    // $min — Update DRV005 earnings to min of current vs 100000
    await db.collection('drivers').updateOne({ driver_id: 'DRV005' }, { $min: { earnings: 100000 } });
    const afterMin = await db.collection('drivers').findOne({ driver_id: 'DRV005' }, { projection: { name:1, earnings:1, _id:0 } });
    results.q27_min = {
      label: "Set earnings to min(current, 100000) for DRV005 ($min)",
      query: "db.drivers.updateOne({ driver_id: 'DRV005' }, { $min: { earnings: 100000 } })",
      data: [afterMin]
    };

    // $max — Update DRV010 earnings to max of current vs 500000
    await db.collection('drivers').updateOne({ driver_id: 'DRV010' }, { $max: { earnings: 500000 } });
    const afterMax = await db.collection('drivers').findOne({ driver_id: 'DRV010' }, { projection: { name:1, earnings:1, _id:0 } });
    results.q28_max = {
      label: "Set earnings to max(current, 500000) for DRV010 ($max)",
      query: "db.drivers.updateOne({ driver_id: 'DRV010' }, { $max: { earnings: 500000 } })",
      data: [afterMax]
    };

    // $currentDate — Stamp lastUpdated on vehicle
    await db.collection('vehicles').updateOne({ vehicle_id: 'VH001' }, { $currentDate: { lastUpdated: true } });
    const afterDate = await db.collection('vehicles').findOne({ vehicle_id: 'VH001' }, { projection: { model:1, lastUpdated:1, _id:0 } });
    results.q29_currentDate = {
      label: "Stamp current timestamp on VH001 ($currentDate)",
      query: "db.vehicles.updateOne({ vehicle_id: 'VH001' }, { $currentDate: { lastUpdated: true } })",
      data: [afterDate]
    };

    // $rename — Rename field (add temp field then rename)
    await db.collection('drivers').updateOne({ driver_id: 'DRV008' }, { $set: { old_earnings: 265000 } });
    await db.collection('drivers').updateOne({ driver_id: 'DRV008' }, { $rename: { old_earnings: 'total_earnings_history' } });
    const afterRename = await db.collection('drivers').findOne({ driver_id: 'DRV008' }, { projection: { name:1, total_earnings_history:1, _id:0 } });
    results.q30_rename = {
      label: "Rename field old_earnings → total_earnings_history ($rename)",
      query: "db.drivers.updateOne({ driver_id: 'DRV008' }, { $rename: { old_earnings: 'total_earnings_history' } })",
      data: [afterRename]
    };

    // $unset — Remove temp field
    await db.collection('drivers').updateOne({ driver_id: 'DRV008' }, { $unset: { total_earnings_history: '' } });
    results.q31_unset = {
      label: "Remove total_earnings_history field ($unset)",
      query: "db.drivers.updateOne({ driver_id: 'DRV008' }, { $unset: { total_earnings_history: '' } })",
      data: [{ message: 'Field removed successfully from DRV008' }]
    };

    // $push with $position — Insert at position 0
    await db.collection('drivers').updateOne(
      { driver_id: 'DRV009' },
      { $push: { ratings: { $each: [5.0], $position: 0 } } }
    );
    const afterPos = await db.collection('drivers').findOne({ driver_id: 'DRV009' }, { projection: { name:1, ratings:1, _id:0 } });
    results.q32_position = {
      label: "Insert rating 5.0 at position 0 ($push $each $position)",
      query: "db.drivers.updateOne({ driver_id: 'DRV009' }, { $push: { ratings: { $each:[5.0], $position:0 } } })",
      data: [afterPos]
    };

    // ══════════════════════════════════════════
    // 7. AGGREGATION PIPELINE
    // ══════════════════════════════════════════

    results.q33_aggregate_revenue = {
      label: "Total revenue and trip count per driver (Aggregation Pipeline)",
      query: "db.trips.aggregate([ { $match: { status: 'completed' } }, { $group: { _id: '$driver_id', totalRevenue: { $sum: '$fare' }, tripCount: { $sum: 1 }, avgFare: { $avg: '$fare' } } }, { $sort: { totalRevenue: -1 } } ])",
      data: await db.collection('trips').aggregate([
        { $match: { status: 'completed' } },
        { $group: { _id: '$driver_id', totalRevenue: { $sum: '$fare' }, tripCount: { $sum: 1 }, avgFare: { $avg: '$fare' } } },
        { $sort: { totalRevenue: -1 } }
      ]).toArray()
    };

    results.q34_aggregate_city = {
      label: "Driver count by city ($group + $sort)",
      query: "db.drivers.aggregate([ { $group: { _id: '$contact.address.city', count: { $sum: 1 } } }, { $sort: { count: -1 } } ])",
      data: await db.collection('drivers').aggregate([
        { $group: { _id: '$contact.address.city', count: { $sum: 1 } } },
        { $sort: { count: -1 } }
      ]).toArray()
    };

    results.q35_lookup = {
      label: "Trips enriched with driver names ($lookup join)",
      query: "db.trips.aggregate([ { $match: { status: 'completed' } }, { $lookup: { from:'drivers', localField:'driver_id', foreignField:'driver_id', as:'driverInfo' } }, { $unwind: '$driverInfo' }, { $project: { trip_id:1, fare:1, 'driverInfo.name':1, status:1, _id:0 } }, { $limit: 5 } ])",
      data: await db.collection('trips').aggregate([
        { $match: { status: 'completed' } },
        { $lookup: { from:'drivers', localField:'driver_id', foreignField:'driver_id', as:'driverInfo' } },
        { $unwind: '$driverInfo' },
        { $project: { trip_id:1, fare:1, 'driverInfo.name':1, status:1, _id:0 } },
        { $limit: 5 }
      ]).toArray()
    };

    // updateMany — Give 5% salary hike to all active drivers
    const updateManyResult = await db.collection('drivers').updateMany(
      { status: 'active' },
      { $mul: { earnings: 1.05 } }
    );
    results.q36_updateMany = {
      label: "5% earnings hike for ALL active drivers (updateMany + $mul)",
      query: "db.drivers.updateMany({ status: 'active' }, { $mul: { earnings: 1.05 } })",
      data: [{ matchedCount: updateManyResult.matchedCount, modifiedCount: updateManyResult.modifiedCount }]
    };

    res.json({ success: true, totalQueries: Object.keys(results).length, results });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// GET /api/queries/indexes — Show all indexes
router.get('/indexes', async (req, res) => {
  try {
    const db = getDB();
    const [driversIdx, vehiclesIdx, tripsIdx, passengersIdx, routesIdx] = await Promise.all([
      db.collection('drivers').indexes(),
      db.collection('vehicles').indexes(),
      db.collection('trips').indexes(),
      db.collection('passengers').indexes(),
      db.collection('routes').indexes()
    ]);
    res.json({ drivers: driversIdx, vehicles: vehiclesIdx, trips: tripsIdx, passengers: passengersIdx, routes: routesIdx });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

module.exports = router;
