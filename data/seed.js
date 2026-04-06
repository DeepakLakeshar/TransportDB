// ============================================================
// UCS677 - Data Engineering Project
// Transport Management System — Seed Data
// ============================================================
const { MongoClient } = require('mongodb');
const MONGODB_URI = 'mongodb://localhost:27017';
const DB_NAME = 'TransportDB';

const drivers = [
  { driver_id:"DRV001", name:"Rajesh Kumar", age:35, license_number:"PB-0120-987654", license_type:"commercial",
    contact:{ phone:"9876543210", email:"rajesh.kumar@transport.com", emergency_contact:"9812345678",
      address:{ street:"House 45, Sector 22", city:"Chandigarh", state:"Punjab", pincode:"160022" }},
    vehicle_id:"VH001", ratings:[4.5,4.8,4.2,5.0,4.7,4.9,4.6], status:"active",
    joining_date: new Date("2020-01-15"), total_trips:1250, earnings:185000,
    languages:["Hindi","Punjabi","English"], experience_years:6, verified:true },

  { driver_id:"DRV002", name:"Suresh Sharma", age:42, license_number:"DL-0420-654321", license_type:"commercial",
    contact:{ phone:"9988776655", email:"suresh.sharma@transport.com", emergency_contact:"9988776600",
      address:{ street:"Plot 12, Dwarka Sector 6", city:"Delhi", state:"Delhi", pincode:"110075" }},
    vehicle_id:"VH002", ratings:[4.1,4.3,4.0,3.9,4.2], status:"active",
    joining_date: new Date("2019-06-10"), total_trips:2100, earnings:310000,
    languages:["Hindi","English"], experience_years:7, verified:true },

  { driver_id:"DRV003", name:"Amit Singh", age:29, license_number:"MH-0321-112233", license_type:"commercial",
    contact:{ phone:"9765432100", email:"amit.singh@transport.com", emergency_contact:"9765432101",
      address:{ street:"Flat 5, Andheri West", city:"Mumbai", state:"Maharashtra", pincode:"400058" }},
    vehicle_id:"VH003", ratings:[4.8,4.9,5.0,4.7,4.8,4.9], status:"active",
    joining_date: new Date("2021-03-20"), total_trips:870, earnings:128000,
    languages:["Hindi","Marathi","English"], experience_years:3, verified:true },

  { driver_id:"DRV004", name:"Vikram Patel", age:38, license_number:"KA-0519-445566", license_type:"commercial",
    contact:{ phone:"9654321009", email:"vikram.patel@transport.com", emergency_contact:"9654321010",
      address:{ street:"No. 23, Koramangala 5th Block", city:"Bangalore", state:"Karnataka", pincode:"560095" }},
    vehicle_id:"VH004", ratings:[3.8,4.0,3.9,4.1,4.2,3.7], status:"active",
    joining_date: new Date("2018-11-05"), total_trips:3200, earnings:460000,
    languages:["Kannada","Hindi","English"], experience_years:8, verified:true },

  { driver_id:"DRV005", name:"Manoj Gupta", age:31, license_number:"TS-0622-778899", license_type:"commercial",
    contact:{ phone:"9543210098", email:"manoj.gupta@transport.com", emergency_contact:"9543210099",
      address:{ street:"Flat 8A, Banjara Hills", city:"Hyderabad", state:"Telangana", pincode:"500034" }},
    vehicle_id:"VH005", ratings:[4.6,4.5,4.7,4.8,4.9,4.6,4.7], status:"active",
    joining_date: new Date("2020-08-12"), total_trips:1050, earnings:155000,
    languages:["Telugu","Hindi","English"], experience_years:4, verified:true },

  { driver_id:"DRV006", name:"Arun Kumar", age:45, license_number:"TN-0118-334455", license_type:"commercial",
    contact:{ phone:"9432109987", email:"arun.kumar@transport.com", emergency_contact:"9432109988",
      address:{ street:"12, Anna Nagar", city:"Chennai", state:"Tamil Nadu", pincode:"600040" }},
    vehicle_id:"VH006", ratings:[3.5,3.7,3.6,3.8], status:"inactive",
    joining_date: new Date("2017-04-22"), total_trips:4100, earnings:590000,
    languages:["Tamil","English"], experience_years:9, verified:true },

  { driver_id:"DRV007", name:"Deepak Verma", age:27, license_number:"MH-0723-556677", license_type:"commercial",
    contact:{ phone:"9321098876", email:"deepak.verma@transport.com", emergency_contact:"9321098877",
      address:{ street:"Flat 3, Kothrud", city:"Pune", state:"Maharashtra", pincode:"411038" }},
    vehicle_id:"VH007", ratings:[4.9,5.0,4.8,4.9,5.0,4.8,4.9,5.0], status:"active",
    joining_date: new Date("2022-01-10"), total_trips:620, earnings:92000,
    languages:["Hindi","Marathi","English"], experience_years:2, verified:true },

  { driver_id:"DRV008", name:"Ravi Yadav", age:36, license_number:"RJ-0420-889900", license_type:"commercial",
    contact:{ phone:"9210987765", email:"ravi.yadav@transport.com", emergency_contact:"9210987766",
      address:{ street:"Plot 7, Vaishali Nagar", city:"Jaipur", state:"Rajasthan", pincode:"302021" }},
    vehicle_id:"VH008", ratings:[4.3,4.4,4.2,4.5,4.3,4.6], status:"active",
    joining_date: new Date("2019-09-18"), total_trips:1780, earnings:265000,
    languages:["Hindi","Rajasthani","English"], experience_years:7, verified:false },

  { driver_id:"DRV009", name:"Sanjay Mehta", age:33, license_number:"UP-0521-001122", license_type:"commercial",
    contact:{ phone:"9109876654", email:"sanjay.mehta@transport.com", emergency_contact:"9109876655",
      address:{ street:"Sector 14, Gomti Nagar", city:"Lucknow", state:"Uttar Pradesh", pincode:"226010" }},
    vehicle_id:"VH009", ratings:[4.0,4.1,3.9,4.2,4.0,4.3,4.1], status:"active",
    joining_date: new Date("2021-07-05"), total_trips:940, earnings:138000,
    languages:["Hindi","English"], experience_years:3, verified:true },

  { driver_id:"DRV010", name:"Pradeep Nair", age:40, license_number:"KL-0319-223344", license_type:"commercial",
    contact:{ phone:"9098765543", email:"pradeep.nair@transport.com", emergency_contact:"9098765544",
      address:{ street:"TC 12, Pattom", city:"Kochi", state:"Kerala", pincode:"695004" }},
    vehicle_id:"VH010", ratings:[4.7,4.8,4.6,4.9,4.7,4.8,5.0], status:"active",
    joining_date: new Date("2018-02-14"), total_trips:2600, earnings:385000,
    languages:["Malayalam","English","Hindi"], experience_years:8, verified:true }
];

const vehicles = [
  { vehicle_id:"VH001", registration_number:"PB-01-AB-1234", type:"sedan", brand:"Maruti Suzuki",
    model:"Swift Dzire", year:2021, color:"White", capacity:4, fuel_type:"CNG",
    features:["AC","GPS","Music System","Child Lock"],
    maintenance:{ last_service: new Date("2024-01-10"), next_service: new Date("2024-07-10"), service_center:"Maruti Authorized" },
    insurance:{ provider:"HDFC Ergo", valid_till: new Date("2025-12-31"), policy_number:"HDC-PB-9876" },
    status:"active", kilometers_driven:45000, base_fare:50, per_km_rate:12 },

  { vehicle_id:"VH002", registration_number:"DL-01-CD-5678", type:"suv", brand:"Toyota",
    model:"Innova Crysta", year:2020, color:"Silver", capacity:7, fuel_type:"Diesel",
    features:["AC","GPS","Music System","WiFi","USB Charging"],
    maintenance:{ last_service: new Date("2024-02-15"), next_service: new Date("2024-08-15"), service_center:"Toyota Authorized" },
    insurance:{ provider:"ICICI Lombard", valid_till: new Date("2025-10-31"), policy_number:"ICICI-DL-5432" },
    status:"active", kilometers_driven:72000, base_fare:100, per_km_rate:18 },

  { vehicle_id:"VH003", registration_number:"MH-02-EF-9012", type:"sedan", brand:"Honda",
    model:"City", year:2022, color:"Blue", capacity:4, fuel_type:"Petrol",
    features:["AC","GPS","Sunroof","Music System","Rear Camera"],
    maintenance:{ last_service: new Date("2024-03-05"), next_service: new Date("2024-09-05"), service_center:"Honda Authorized" },
    insurance:{ provider:"Bajaj Allianz", valid_till: new Date("2026-02-28"), policy_number:"BAJ-MH-7654" },
    status:"active", kilometers_driven:28000, base_fare:60, per_km_rate:14 },

  { vehicle_id:"VH004", registration_number:"KA-03-GH-3456", type:"muv", brand:"Hyundai",
    model:"Ertiga", year:2021, color:"Grey", capacity:6, fuel_type:"CNG",
    features:["AC","GPS","Music System","USB Charging"],
    maintenance:{ last_service: new Date("2024-01-20"), next_service: new Date("2024-07-20"), service_center:"Hyundai Authorized" },
    insurance:{ provider:"New India", valid_till: new Date("2025-09-30"), policy_number:"NIA-KA-3210" },
    status:"active", kilometers_driven:55000, base_fare:70, per_km_rate:13 },

  { vehicle_id:"VH005", registration_number:"TS-09-IJ-7890", type:"suv", brand:"Mahindra",
    model:"XUV700", year:2023, color:"Red", capacity:7, fuel_type:"Diesel",
    features:["AC","GPS","ADAS","Sunroof","Music System","WiFi"],
    maintenance:{ last_service: new Date("2024-04-01"), next_service: new Date("2024-10-01"), service_center:"Mahindra Authorized" },
    insurance:{ provider:"Star Health", valid_till: new Date("2026-03-31"), policy_number:"STA-TS-1098" },
    status:"active", kilometers_driven:18000, base_fare:90, per_km_rate:16 },

  { vehicle_id:"VH006", registration_number:"TN-02-KL-2345", type:"sedan", brand:"Toyota",
    model:"Etios", year:2019, color:"White", capacity:4, fuel_type:"CNG",
    features:["AC","GPS","Music System"],
    maintenance:{ last_service: new Date("2023-12-10"), next_service: new Date("2024-06-10"), service_center:"Toyota Authorized" },
    insurance:{ provider:"Oriental Insurance", valid_till: new Date("2024-11-30"), policy_number:"ORI-TN-6789" },
    status:"maintenance", kilometers_driven:95000, base_fare:50, per_km_rate:11 },

  { vehicle_id:"VH007", registration_number:"MH-14-MN-6789", type:"hatchback", brand:"Maruti Suzuki",
    model:"Baleno", year:2023, color:"Orange", capacity:4, fuel_type:"Petrol",
    features:["AC","GPS","Music System","Rear Camera","USB Charging"],
    maintenance:{ last_service: new Date("2024-03-25"), next_service: new Date("2024-09-25"), service_center:"Maruti Authorized" },
    insurance:{ provider:"HDFC Ergo", valid_till: new Date("2026-01-31"), policy_number:"HDC-MH-4567" },
    status:"active", kilometers_driven:12000, base_fare:55, per_km_rate:12 },

  { vehicle_id:"VH008", registration_number:"RJ-14-OP-1234", type:"premium_sedan", brand:"Skoda",
    model:"Octavia", year:2022, color:"Black", capacity:4, fuel_type:"Petrol",
    features:["AC","GPS","Sunroof","Leather Seats","WiFi","USB Charging","Ambient Lighting"],
    maintenance:{ last_service: new Date("2024-02-20"), next_service: new Date("2024-08-20"), service_center:"Skoda Authorized" },
    insurance:{ provider:"ICICI Lombard", valid_till: new Date("2025-12-31"), policy_number:"ICICI-RJ-8765" },
    status:"active", kilometers_driven:35000, base_fare:120, per_km_rate:22 },

  { vehicle_id:"VH009", registration_number:"UP-32-QR-5678", type:"suv", brand:"Tata",
    model:"Nexon EV", year:2023, color:"Teal", capacity:5, fuel_type:"Electric",
    features:["AC","GPS","Connected Car","Music System","Rear Camera","Auto Park"],
    maintenance:{ last_service: new Date("2024-04-05"), next_service: new Date("2024-10-05"), service_center:"Tata Authorized" },
    insurance:{ provider:"Bajaj Allianz", valid_till: new Date("2026-03-31"), policy_number:"BAJ-UP-2345" },
    status:"active", kilometers_driven:22000, base_fare:65, per_km_rate:10 },

  { vehicle_id:"VH010", registration_number:"KL-07-ST-9012", type:"sedan", brand:"Honda",
    model:"Amaze", year:2021, color:"Champagne Gold", capacity:4, fuel_type:"Diesel",
    features:["AC","GPS","Music System","Child Lock"],
    maintenance:{ last_service: new Date("2024-01-30"), next_service: new Date("2024-07-30"), service_center:"Honda Authorized" },
    insurance:{ provider:"New India", valid_till: new Date("2025-08-31"), policy_number:"NIA-KL-6543" },
    status:"active", kilometers_driven:41000, base_fare:55, per_km_rate:13 }
];

const passengers = [
  { passenger_id:"PSG001", name:"Priya Sharma", age:28, gender:"Female",
    contact:{ phone:"9876501234", email:"priya.sharma@email.com" },
    home_location:{ city:"Chandigarh", area:"Sector 17", pincode:"160017" },
    trips_taken:45, ratings_given:[4,5,3,4,5,4,5], payment_methods:["UPI","Card"],
    membership:"gold", wallet_balance:500, joining_date: new Date("2021-03-20") },

  { passenger_id:"PSG002", name:"Arjun Kapoor", age:32, gender:"Male",
    contact:{ phone:"9765401235", email:"arjun.kapoor@email.com" },
    home_location:{ city:"Delhi", area:"Connaught Place", pincode:"110001" },
    trips_taken:120, ratings_given:[5,4,5,5,4,5,5,4], payment_methods:["UPI","Cash","Card"],
    membership:"platinum", wallet_balance:1200, joining_date: new Date("2020-05-15") },

  { passenger_id:"PSG003", name:"Neha Gupta", age:25, gender:"Female",
    contact:{ phone:"9654301236", email:"neha.gupta@email.com" },
    home_location:{ city:"Mumbai", area:"Bandra", pincode:"400050" },
    trips_taken:18, ratings_given:[4,4,3,5,4], payment_methods:["UPI"],
    membership:"silver", wallet_balance:200, joining_date: new Date("2022-08-10") },

  { passenger_id:"PSG004", name:"Rohit Singh", age:35, gender:"Male",
    contact:{ phone:"9543201237", email:"rohit.singh@email.com" },
    home_location:{ city:"Bangalore", area:"Indiranagar", pincode:"560038" },
    trips_taken:87, ratings_given:[3,4,4,5,3,4,5,4,3], payment_methods:["Card","UPI"],
    membership:"gold", wallet_balance:800, joining_date: new Date("2019-12-01") },

  { passenger_id:"PSG005", name:"Ananya Reddy", age:22, gender:"Female",
    contact:{ phone:"9432101238", email:"ananya.reddy@email.com" },
    home_location:{ city:"Hyderabad", area:"Jubilee Hills", pincode:"500033" },
    trips_taken:9, ratings_given:[5,5,4], payment_methods:["UPI"],
    membership:"silver", wallet_balance:100, joining_date: new Date("2023-01-25") },

  { passenger_id:"PSG006", name:"Vikash Kumar", age:40, gender:"Male",
    contact:{ phone:"9321001239", email:"vikash.kumar@email.com" },
    home_location:{ city:"Chandigarh", area:"Sector 35", pincode:"160035" },
    trips_taken:230, ratings_given:[4,5,4,4,5,4,5,5,4,5], payment_methods:["Cash","UPI","Card"],
    membership:"platinum", wallet_balance:2500, joining_date: new Date("2018-07-04") },

  { passenger_id:"PSG007", name:"Meera Joshi", age:30, gender:"Female",
    contact:{ phone:"9210901240", email:"meera.joshi@email.com" },
    home_location:{ city:"Pune", area:"Koregaon Park", pincode:"411001" },
    trips_taken:56, ratings_given:[4,5,5,4,3,4,5], payment_methods:["Card","UPI"],
    membership:"gold", wallet_balance:650, joining_date: new Date("2021-11-30") },

  { passenger_id:"PSG008", name:"Akash Patel", age:27, gender:"Male",
    contact:{ phone:"9109801241", email:"akash.patel@email.com" },
    home_location:{ city:"Jaipur", area:"Malviya Nagar", pincode:"302017" },
    trips_taken:34, ratings_given:[3,3,4,3,4,3], payment_methods:["Cash","UPI"],
    membership:"silver", wallet_balance:0, joining_date: new Date("2022-04-18") },

  { passenger_id:"PSG009", name:"Sneha Mishra", age:26, gender:"Female",
    contact:{ phone:"9098701242", email:"sneha.mishra@email.com" },
    home_location:{ city:"Lucknow", area:"Hazratganj", pincode:"226001" },
    trips_taken:71, ratings_given:[5,4,5,5,4,5,4,5], payment_methods:["UPI","Card"],
    membership:"gold", wallet_balance:900, joining_date: new Date("2020-09-14") },

  { passenger_id:"PSG010", name:"Rahul Nair", age:45, gender:"Male",
    contact:{ phone:"9987601243", email:"rahul.nair@email.com" },
    home_location:{ city:"Kochi", area:"Marine Drive", pincode:"682001" },
    trips_taken:195, ratings_given:[4,4,5,4,4,5,4], payment_methods:["Cash","Card"],
    membership:"platinum", wallet_balance:3000, joining_date: new Date("2017-03-08") },

  { passenger_id:"PSG011", name:"Kavya Subramaniam", age:23, gender:"Female",
    contact:{ phone:"9876421244", email:"kavya.s@email.com" },
    home_location:{ city:"Chennai", area:"T. Nagar", pincode:"600017" },
    trips_taken:12, ratings_given:[5,5,5,4], payment_methods:["UPI"],
    membership:"silver", wallet_balance:150, joining_date: new Date("2023-06-01") },

  { passenger_id:"PSG012", name:"Siddharth Bose", age:38, gender:"Male",
    contact:{ phone:"9765321245", email:"sidd.bose@email.com" },
    home_location:{ city:"Delhi", area:"Lajpat Nagar", pincode:"110024" },
    trips_taken:143, ratings_given:[4,3,4,5,4,3,4,4,5], payment_methods:["Card","UPI","Cash"],
    membership:"platinum", wallet_balance:1800, joining_date: new Date("2019-01-20") }
];

const routesList = [
  { route_id:"RTE001", route_name:"Chandigarh City Circuit", origin:"Sector 17", destination:"Sector 43",
    distance_km:14, estimated_time_min:30, type:"intracity",
    stops:[{name:"Sector 17",order:1},{name:"Sector 22",order:2},{name:"Sector 34",order:3},{name:"Sector 43",order:4}],
    peak_hours:["07:00-09:00","17:00-20:00"], base_fare:120, avg_daily_trips:85, status:"active" },

  { route_id:"RTE002", route_name:"Delhi Metro Connector", origin:"Connaught Place", destination:"Gurgaon Cyber City",
    distance_km:32, estimated_time_min:55, type:"intercity",
    stops:[{name:"Connaught Place",order:1},{name:"Dhaula Kuan",order:2},{name:"IFFCO Chowk",order:3},{name:"Cyber City",order:4}],
    peak_hours:["06:00-10:00","18:00-22:00"], base_fare:280, avg_daily_trips:120, status:"active" },

  { route_id:"RTE003", route_name:"Mumbai Coastal Express",origin:"Bandra", destination:"Nariman Point",
    distance_km:20, estimated_time_min:45, type:"intracity",
    stops:[{name:"Bandra",order:1},{name:"Worli",order:2},{name:"Nariman Point",order:3}],
    peak_hours:["08:00-10:00","18:00-21:00"], base_fare:200, avg_daily_trips:200, status:"active" },

  { route_id:"RTE004", route_name:"Bangalore Tech Corridor", origin:"Koramangala", destination:"Whitefield",
    distance_km:25, estimated_time_min:60, type:"intracity",
    stops:[{name:"Koramangala",order:1},{name:"Indiranagar",order:2},{name:"Marathahalli",order:3},{name:"Whitefield",order:4}],
    peak_hours:["07:30-09:30","17:30-20:30"], base_fare:220, avg_daily_trips:160, status:"active" },

  { route_id:"RTE005", route_name:"Hyderabad Heritage Route", origin:"Banjara Hills", destination:"Charminar",
    distance_km:18, estimated_time_min:40, type:"intracity",
    stops:[{name:"Banjara Hills",order:1},{name:"Nampally",order:2},{name:"Charminar",order:3}],
    peak_hours:["09:00-11:00","16:00-19:00"], base_fare:150, avg_daily_trips:75, status:"active" },

  { route_id:"RTE006", route_name:"Pune Express", origin:"Kothrud", destination:"Hinjawadi IT Park",
    distance_km:22, estimated_time_min:50, type:"intracity",
    stops:[{name:"Kothrud",order:1},{name:"Pimpri",order:2},{name:"Hinjawadi",order:3}],
    peak_hours:["07:00-10:00","18:00-21:00"], base_fare:190, avg_daily_trips:110, status:"active" },

  { route_id:"RTE007", route_name:"Jaipur Pink City Tour", origin:"Malviya Nagar", destination:"Hawa Mahal",
    distance_km:16, estimated_time_min:35, type:"intracity",
    stops:[{name:"Malviya Nagar",order:1},{name:"MI Road",order:2},{name:"Hawa Mahal",order:3}],
    peak_hours:["08:00-10:00","15:00-18:00"], base_fare:130, avg_daily_trips:60, status:"active" },

  { route_id:"RTE008", route_name:"Kochi Waterfront Connect", origin:"Marine Drive", destination:"Edappally",
    distance_km:12, estimated_time_min:28, type:"intracity",
    stops:[{name:"Marine Drive",order:1},{name:"Ernakulam Junction",order:2},{name:"Edappally",order:3}],
    peak_hours:["07:00-09:00","17:00-20:00"], base_fare:110, avg_daily_trips:90, status:"active" }
];

const trips = [
  { trip_id:"TRP001", driver_id:"DRV001", passenger_id:"PSG001", vehicle_id:"VH001", route_id:"RTE001",
    pickup:{ location:"Sector 17, Chandigarh", coordinates:{lat:30.7333,lng:76.7794}, timestamp: new Date("2024-01-15T08:30:00Z") },
    dropoff:{ location:"Sector 43, Chandigarh", coordinates:{lat:30.7046,lng:76.8018}, timestamp: new Date("2024-01-15T09:05:00Z") },
    distance_km:14, duration_minutes:35, fare:180, status:"completed",
    payment:{ method:"UPI", amount:180, transaction_id:"TXN20240115001", status:"success" },
    rating:{ driver_rating:5, passenger_rating:4 },
    waypoints:[{location:"Sector 22",coordinates:{lat:30.7250,lng:76.7800}},{location:"Sector 34",coordinates:{lat:30.7150,lng:76.7900}}] },

  { trip_id:"TRP002", driver_id:"DRV002", passenger_id:"PSG002", vehicle_id:"VH002", route_id:"RTE002",
    pickup:{ location:"Connaught Place, Delhi", coordinates:{lat:28.6315,lng:77.2167}, timestamp: new Date("2024-01-15T09:00:00Z") },
    dropoff:{ location:"Cyber City, Gurgaon", coordinates:{lat:28.4950,lng:77.0890}, timestamp: new Date("2024-01-15T10:05:00Z") },
    distance_km:32, duration_minutes:65, fare:620, status:"completed",
    payment:{ method:"Card", amount:620, transaction_id:"TXN20240115002", status:"success" },
    rating:{ driver_rating:4, passenger_rating:5 },
    waypoints:[{location:"Dhaula Kuan",coordinates:{lat:28.5921,lng:77.1697}},{location:"IFFCO Chowk",coordinates:{lat:28.4734,lng:77.0722}}] },

  { trip_id:"TRP003", driver_id:"DRV003", passenger_id:"PSG003", vehicle_id:"VH003", route_id:"RTE003",
    pickup:{ location:"Bandra, Mumbai", coordinates:{lat:19.0544,lng:72.8405}, timestamp: new Date("2024-01-16T07:45:00Z") },
    dropoff:{ location:"Nariman Point, Mumbai", coordinates:{lat:18.9256,lng:72.8242}, timestamp: new Date("2024-01-16T08:40:00Z") },
    distance_km:20, duration_minutes:55, fare:340, status:"completed",
    payment:{ method:"UPI", amount:340, transaction_id:"TXN20240116001", status:"success" },
    rating:{ driver_rating:5, passenger_rating:4 },
    waypoints:[{location:"Worli",coordinates:{lat:19.0176,lng:72.8155}}] },

  { trip_id:"TRP004", driver_id:"DRV004", passenger_id:"PSG004", vehicle_id:"VH004", route_id:"RTE004",
    pickup:{ location:"Koramangala, Bangalore", coordinates:{lat:12.9352,lng:77.6245}, timestamp: new Date("2024-01-16T08:15:00Z") },
    dropoff:{ location:"Whitefield, Bangalore", coordinates:{lat:12.9698,lng:77.7500}, timestamp: new Date("2024-01-16T09:20:00Z") },
    distance_km:25, duration_minutes:65, fare:390, status:"completed",
    payment:{ method:"Cash", amount:390, transaction_id:"TXN20240116002", status:"success" },
    rating:{ driver_rating:4, passenger_rating:3 },
    waypoints:[{location:"Indiranagar",coordinates:{lat:12.9784,lng:77.6408}},{location:"Marathahalli",coordinates:{lat:12.9591,lng:77.7001}}] },

  { trip_id:"TRP005", driver_id:"DRV005", passenger_id:"PSG005", vehicle_id:"VH005", route_id:"RTE005",
    pickup:{ location:"Banjara Hills, Hyderabad", coordinates:{lat:17.4126,lng:78.4480}, timestamp: new Date("2024-01-17T10:30:00Z") },
    dropoff:{ location:"Charminar, Hyderabad", coordinates:{lat:17.3616,lng:78.4747}, timestamp: new Date("2024-01-17T11:15:00Z") },
    distance_km:18, duration_minutes:45, fare:250, status:"completed",
    payment:{ method:"UPI", amount:250, transaction_id:"TXN20240117001", status:"success" },
    rating:{ driver_rating:5, passenger_rating:5 },
    waypoints:[{location:"Nampally",coordinates:{lat:17.3845,lng:78.4745}}] },

  { trip_id:"TRP006", driver_id:"DRV007", passenger_id:"PSG007", vehicle_id:"VH007", route_id:"RTE006",
    pickup:{ location:"Kothrud, Pune", coordinates:{lat:18.5074,lng:73.8077}, timestamp: new Date("2024-01-17T07:30:00Z") },
    dropoff:{ location:"Hinjawadi IT Park, Pune", coordinates:{lat:18.5904,lng:73.7379}, timestamp: new Date("2024-01-17T08:25:00Z") },
    distance_km:22, duration_minutes:55, fare:310, status:"completed",
    payment:{ method:"Card", amount:310, transaction_id:"TXN20240117002", status:"success" },
    rating:{ driver_rating:5, passenger_rating:5 },
    waypoints:[{location:"Pimpri",coordinates:{lat:18.6298,lng:73.7997}}] },

  { trip_id:"TRP007", driver_id:"DRV008", passenger_id:"PSG008", vehicle_id:"VH008", route_id:"RTE007",
    pickup:{ location:"Malviya Nagar, Jaipur", coordinates:{lat:26.8456,lng:75.7873}, timestamp: new Date("2024-01-18T09:00:00Z") },
    dropoff:{ location:"Hawa Mahal, Jaipur", coordinates:{lat:26.9239,lng:75.8267}, timestamp: new Date("2024-01-18T09:40:00Z") },
    distance_km:16, duration_minutes:40, fare:200, status:"completed",
    payment:{ method:"Cash", amount:200, transaction_id:"TXN20240118001", status:"success" },
    rating:{ driver_rating:4, passenger_rating:3 },
    waypoints:[{location:"MI Road",coordinates:{lat:26.9124,lng:75.7873}}] },

  { trip_id:"TRP008", driver_id:"DRV010", passenger_id:"PSG010", vehicle_id:"VH010", route_id:"RTE008",
    pickup:{ location:"Marine Drive, Kochi", coordinates:{lat:9.9816,lng:76.2783}, timestamp: new Date("2024-01-18T08:00:00Z") },
    dropoff:{ location:"Edappally, Kochi", coordinates:{lat:10.0268,lng:76.3093}, timestamp: new Date("2024-01-18T08:30:00Z") },
    distance_km:12, duration_minutes:30, fare:160, status:"completed",
    payment:{ method:"UPI", amount:160, transaction_id:"TXN20240118002", status:"success" },
    rating:{ driver_rating:5, passenger_rating:4 },
    waypoints:[{location:"Ernakulam Junction",coordinates:{lat:9.9816,lng:76.2919}}] },

  { trip_id:"TRP009", driver_id:"DRV001", passenger_id:"PSG006", vehicle_id:"VH001", route_id:"RTE001",
    pickup:{ location:"Sector 35, Chandigarh", coordinates:{lat:30.7200,lng:76.7680}, timestamp: new Date("2024-01-19T17:30:00Z") },
    dropoff:{ location:"Sector 17, Chandigarh", coordinates:{lat:30.7333,lng:76.7794}, timestamp: new Date("2024-01-19T18:00:00Z") },
    distance_km:10, duration_minutes:30, fare:140, status:"completed",
    payment:{ method:"Cash", amount:140, transaction_id:"TXN20240119001", status:"success" },
    rating:{ driver_rating:5, passenger_rating:5 },
    waypoints:[] },

  { trip_id:"TRP010", driver_id:"DRV002", passenger_id:"PSG012", vehicle_id:"VH002", route_id:"RTE002",
    pickup:{ location:"Lajpat Nagar, Delhi", coordinates:{lat:28.5665,lng:77.2431}, timestamp: new Date("2024-01-19T18:45:00Z") },
    dropoff:{ location:"Connaught Place, Delhi", coordinates:{lat:28.6315,lng:77.2167}, timestamp: new Date("2024-01-19T19:30:00Z") },
    distance_km:15, duration_minutes:45, fare:290, status:"completed",
    payment:{ method:"Card", amount:290, transaction_id:"TXN20240119002", status:"success" },
    rating:{ driver_rating:4, passenger_rating:4 },
    waypoints:[] },

  { trip_id:"TRP011", driver_id:"DRV003", passenger_id:"PSG011", vehicle_id:"VH003", route_id:"RTE003",
    pickup:{ location:"T. Nagar, Chennai", coordinates:{lat:13.0418,lng:80.2341}, timestamp: new Date("2024-01-20T09:15:00Z") },
    dropoff:{ location:"Anna Salai, Chennai", coordinates:{lat:13.0604,lng:80.2496}, timestamp: new Date("2024-01-20T09:45:00Z") },
    distance_km:8, duration_minutes:30, fare:130, status:"completed",
    payment:{ method:"UPI", amount:130, transaction_id:"TXN20240120001", status:"success" },
    rating:{ driver_rating:5, passenger_rating:5 },
    waypoints:[] },

  { trip_id:"TRP012", driver_id:"DRV009", passenger_id:"PSG009", vehicle_id:"VH009", route_id:"RTE001",
    pickup:{ location:"Hazratganj, Lucknow", coordinates:{lat:26.8467,lng:80.9462}, timestamp: new Date("2024-01-20T10:00:00Z") },
    dropoff:{ location:"Gomti Nagar, Lucknow", coordinates:{lat:26.8678,lng:81.0073}, timestamp: new Date("2024-01-20T10:35:00Z") },
    distance_km:13, duration_minutes:35, fare:170, status:"completed",
    payment:{ method:"UPI", amount:170, transaction_id:"TXN20240120002", status:"success" },
    rating:{ driver_rating:4, passenger_rating:5 },
    waypoints:[] },

  { trip_id:"TRP013", driver_id:"DRV004", passenger_id:"PSG004", vehicle_id:"VH004", route_id:"RTE004",
    pickup:{ location:"Indiranagar, Bangalore", coordinates:{lat:12.9784,lng:77.6408}, timestamp: new Date("2024-01-21T08:00:00Z") },
    dropoff:{ location:"MG Road, Bangalore", coordinates:{lat:12.9757,lng:77.6011}, timestamp: new Date("2024-01-21T08:40:00Z") },
    distance_km:11, duration_minutes:40, fare:185, status:"completed",
    payment:{ method:"UPI", amount:185, transaction_id:"TXN20240121001", status:"success" },
    rating:{ driver_rating:4, passenger_rating:4 },
    waypoints:[] },

  { trip_id:"TRP014", driver_id:"DRV005", passenger_id:"PSG005", vehicle_id:"VH005", route_id:"RTE005",
    pickup:{ location:"Jubilee Hills, Hyderabad", coordinates:{lat:17.4325,lng:78.4071}, timestamp: new Date("2024-01-21T14:30:00Z") },
    dropoff:{ location:"Hitech City, Hyderabad", coordinates:{lat:17.4474,lng:78.3762}, timestamp: new Date("2024-01-21T15:05:00Z") },
    distance_km:9, duration_minutes:35, fare:145, status:"completed",
    payment:{ method:"Card", amount:145, transaction_id:"TXN20240121002", status:"success" },
    rating:{ driver_rating:5, passenger_rating:5 },
    waypoints:[] },

  { trip_id:"TRP015", driver_id:"DRV001", passenger_id:"PSG001", vehicle_id:"VH001", route_id:"RTE001",
    pickup:{ location:"Sector 22, Chandigarh", coordinates:{lat:30.7250,lng:76.7800}, timestamp: new Date("2024-01-22T07:30:00Z") },
    dropoff:{ location:"ISBT, Sector 43, Chandigarh", coordinates:{lat:30.7046,lng:76.8018}, timestamp: new Date("2024-01-22T08:10:00Z") },
    distance_km:14, duration_minutes:40, fare:190, status:"completed",
    payment:{ method:"UPI", amount:190, transaction_id:"TXN20240122001", status:"success" },
    rating:{ driver_rating:5, passenger_rating:4 },
    waypoints:[{location:"Sector 34",coordinates:{lat:30.7150,lng:76.7900}}] },

  { trip_id:"TRP016", driver_id:"DRV006", passenger_id:"PSG003", vehicle_id:"VH006", route_id:"RTE003",
    pickup:{ location:"Worli, Mumbai", coordinates:{lat:19.0176,lng:72.8155}, timestamp: new Date("2024-01-22T11:00:00Z") },
    dropoff:{ location:"Bandra, Mumbai", coordinates:{lat:19.0544,lng:72.8405}, timestamp: new Date("2024-01-22T11:50:00Z") },
    distance_km:12, duration_minutes:50, fare:195, status:"cancelled",
    payment:{ method:"UPI", amount:0, transaction_id:"TXN20240122002", status:"refunded" },
    rating:{ driver_rating:null, passenger_rating:null },
    waypoints:[] },

  { trip_id:"TRP017", driver_id:"DRV007", passenger_id:"PSG007", vehicle_id:"VH007", route_id:"RTE006",
    pickup:{ location:"Koregaon Park, Pune", coordinates:{lat:18.5362,lng:73.8944}, timestamp: new Date("2024-01-23T09:00:00Z") },
    dropoff:{ location:"Kothrud, Pune", coordinates:{lat:18.5074,lng:73.8077}, timestamp: new Date("2024-01-23T09:45:00Z") },
    distance_km:17, duration_minutes:45, fare:240, status:"completed",
    payment:{ method:"Card", amount:240, transaction_id:"TXN20240123001", status:"success" },
    rating:{ driver_rating:5, passenger_rating:5 },
    waypoints:[] },

  { trip_id:"TRP018", driver_id:"DRV010", passenger_id:"PSG010", vehicle_id:"VH010", route_id:"RTE008",
    pickup:{ location:"Edappally, Kochi", coordinates:{lat:10.0268,lng:76.3093}, timestamp: new Date("2024-01-23T17:00:00Z") },
    dropoff:{ location:"Marine Drive, Kochi", coordinates:{lat:9.9816,lng:76.2783}, timestamp: new Date("2024-01-23T17:30:00Z") },
    distance_km:12, duration_minutes:30, fare:160, status:"completed",
    payment:{ method:"Cash", amount:160, transaction_id:"TXN20240123002", status:"success" },
    rating:{ driver_rating:4, passenger_rating:4 },
    waypoints:[] },

  { trip_id:"TRP019", driver_id:"DRV008", passenger_id:"PSG008", vehicle_id:"VH008", route_id:"RTE007",
    pickup:{ location:"Hawa Mahal, Jaipur", coordinates:{lat:26.9239,lng:75.8267}, timestamp: new Date("2024-01-24T10:00:00Z") },
    dropoff:{ location:"Amber Fort, Jaipur", coordinates:{lat:26.9855,lng:75.8513}, timestamp: new Date("2024-01-24T10:45:00Z") },
    distance_km:14, duration_minutes:45, fare:220, status:"completed",
    payment:{ method:"UPI", amount:220, transaction_id:"TXN20240124001", status:"success" },
    rating:{ driver_rating:4, passenger_rating:3 },
    waypoints:[] },

  { trip_id:"TRP020", driver_id:"DRV002", passenger_id:"PSG002", vehicle_id:"VH002", route_id:"RTE002",
    pickup:{ location:"Gurgaon Sector 29", coordinates:{lat:28.4731,lng:77.0289}, timestamp: new Date("2024-01-24T18:30:00Z") },
    dropoff:{ location:"South Delhi", coordinates:{lat:28.5494,lng:77.2001}, timestamp: new Date("2024-01-24T19:45:00Z") },
    distance_km:35, duration_minutes:75, fare:680, status:"completed",
    payment:{ method:"Card", amount:680, transaction_id:"TXN20240124002", status:"success" },
    rating:{ driver_rating:5, passenger_rating:5 },
    waypoints:[] },

  { trip_id:"TRP021", driver_id:"DRV009", passenger_id:"PSG009", vehicle_id:"VH009", route_id:"RTE001",
    pickup:{ location:"Gomti Nagar, Lucknow", coordinates:{lat:26.8678,lng:81.0073}, timestamp: new Date("2024-01-25T08:30:00Z") },
    dropoff:{ location:"Alambagh, Lucknow", coordinates:{lat:26.8053,lng:80.9244}, timestamp: new Date("2024-01-25T09:15:00Z") },
    distance_km:16, duration_minutes:45, fare:200, status:"completed",
    payment:{ method:"UPI", amount:200, transaction_id:"TXN20240125001", status:"success" },
    rating:{ driver_rating:4, passenger_rating:4 },
    waypoints:[] },

  { trip_id:"TRP022", driver_id:"DRV003", passenger_id:"PSG003", vehicle_id:"VH003", route_id:"RTE003",
    pickup:{ location:"Andheri, Mumbai", coordinates:{lat:19.1196,lng:72.8468}, timestamp: new Date("2024-01-25T19:00:00Z") },
    dropoff:{ location:"Bandra, Mumbai", coordinates:{lat:19.0544,lng:72.8405}, timestamp: new Date("2024-01-25T19:25:00Z") },
    distance_km:8, duration_minutes:25, fare:130, status:"completed",
    payment:{ method:"UPI", amount:130, transaction_id:"TXN20240125002", status:"success" },
    rating:{ driver_rating:5, passenger_rating:4 },
    waypoints:[] },

  { trip_id:"TRP023", driver_id:"DRV001", passenger_id:"PSG006", vehicle_id:"VH001", route_id:"RTE001",
    pickup:{ location:"Chandigarh Railway Station", coordinates:{lat:30.7248,lng:76.7813}, timestamp: new Date("2024-01-26T06:00:00Z") },
    dropoff:{ location:"PGI Chandigarh", coordinates:{lat:30.7659,lng:76.7788}, timestamp: new Date("2024-01-26T06:30:00Z") },
    distance_km:9, duration_minutes:30, fare:125, status:"completed",
    payment:{ method:"Cash", amount:125, transaction_id:"TXN20240126001", status:"success" },
    rating:{ driver_rating:5, passenger_rating:5 },
    waypoints:[] },

  { trip_id:"TRP024", driver_id:"DRV004", passenger_id:"PSG004", vehicle_id:"VH004", route_id:"RTE004",
    pickup:{ location:"Electronic City, Bangalore", coordinates:{lat:12.8399,lng:77.6770}, timestamp: new Date("2024-01-26T09:30:00Z") },
    dropoff:{ location:"Koramangala, Bangalore", coordinates:{lat:12.9352,lng:77.6245}, timestamp: new Date("2024-01-26T10:30:00Z") },
    distance_km:20, duration_minutes:60, fare:320, status:"ongoing",
    payment:{ method:"UPI", amount:0, transaction_id:"", status:"pending" },
    rating:{ driver_rating:null, passenger_rating:null },
    waypoints:[] },

  { trip_id:"TRP025", driver_id:"DRV005", passenger_id:"PSG002", vehicle_id:"VH005", route_id:"RTE005",
    pickup:{ location:"Secunderabad, Hyderabad", coordinates:{lat:17.4396,lng:78.4983}, timestamp: new Date("2024-01-26T11:00:00Z") },
    dropoff:{ location:"Banjara Hills, Hyderabad", coordinates:{lat:17.4126,lng:78.4480}, timestamp: new Date("2024-01-26T11:50:00Z") },
    distance_km:15, duration_minutes:50, fare:230, status:"completed",
    payment:{ method:"Card", amount:230, transaction_id:"TXN20240126002", status:"success" },
    rating:{ driver_rating:5, passenger_rating:4 },
    waypoints:[] }
];

async function seedDatabase() {
  const client = new MongoClient(MONGODB_URI);
  try {
    await client.connect();
    const db = client.db(DB_NAME);

    console.log('\n🚗 Transport Management System — Database Seeder');
    console.log('='.repeat(50));

    // Drop existing collections
    const colls = ['drivers','vehicles','passengers','routes','trips'];
    for (const c of colls) {
      await db.collection(c).drop().catch(() => {});
      console.log(`🗑️  Dropped collection: ${c}`);
    }

    // Insert data
    await db.collection('drivers').insertMany(drivers);
    console.log(`✅ Inserted ${drivers.length} drivers`);

    await db.collection('vehicles').insertMany(vehicles);
    console.log(`✅ Inserted ${vehicles.length} vehicles`);

    await db.collection('passengers').insertMany(passengers);
    console.log(`✅ Inserted ${passengers.length} passengers`);

    await db.collection('routes').insertMany(routesList);
    console.log(`✅ Inserted ${routesList.length} routes`);

    await db.collection('trips').insertMany(trips);
    console.log(`✅ Inserted ${trips.length} trips`);

    // ─── CREATE INDEXES ──────────────────────────────────
    console.log('\n📑 Creating Indexes...');

    // Single field indexes
    await db.collection('drivers').createIndex({ driver_id: 1 }, { name: "idx_driver_id_asc", unique: true });
    await db.collection('drivers').createIndex({ status: 1 }, { name: "idx_driver_status" });
    await db.collection('drivers').createIndex({ earnings: -1 }, { name: "idx_driver_earnings_desc" });
    await db.collection('drivers').createIndex({ "contact.address.city": 1 }, { name: "idx_driver_city" });

    // Compound indexes
    await db.collection('drivers').createIndex({ status: 1, experience_years: -1 }, { name: "idx_status_experience" });
    await db.collection('trips').createIndex({ driver_id: 1, status: 1 }, { name: "idx_trip_driver_status" });
    await db.collection('trips').createIndex({ fare: -1, distance_km: -1 }, { name: "idx_fare_distance" });

    // Multikey indexes (on array fields)
    await db.collection('drivers').createIndex({ ratings: 1 }, { name: "idx_driver_ratings_multikey" });
    await db.collection('drivers').createIndex({ languages: 1 }, { name: "idx_driver_languages_multikey" });
    await db.collection('passengers').createIndex({ payment_methods: 1 }, { name: "idx_passenger_payment_multikey" });

    // Vehicle indexes
    await db.collection('vehicles').createIndex({ vehicle_id: 1 }, { unique: true, name: "idx_vehicle_id" });
    await db.collection('vehicles').createIndex({ type: 1, fuel_type: 1 }, { name: "idx_vehicle_type_fuel" });
    await db.collection('vehicles').createIndex({ features: 1 }, { name: "idx_vehicle_features_multikey" });

    // Route & trip indexes
    await db.collection('routes').createIndex({ route_id: 1 }, { unique: true, name: "idx_route_id" });
    await db.collection('trips').createIndex({ trip_id: 1 }, { unique: true, name: "idx_trip_id" });
    await db.collection('trips').createIndex({ "pickup.timestamp": -1 }, { name: "idx_trip_timestamp" });

    console.log('✅ All indexes created successfully!');
    console.log('\n🎉 Database seeded successfully!');
    console.log(`📦 Database: ${DB_NAME}`);
    console.log('='.repeat(50));
  } catch (err) {
    console.error('❌ Seeding error:', err);
  } finally {
    await client.close();
  }
}

seedDatabase();
