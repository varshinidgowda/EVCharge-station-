const express = require("express");

const app = express();
const PORT = 3000;

app.use(express.json());
app.use(express.static(__dirname));

let stations = [
    {
        id: 1,
        name: "EVCharge Hub",
        city: "Mangaluru",
        location: "Mangaluru Central",
        address: "Hampankatta Main Road, Mangaluru",
        power: "50 kW",
        price: 14,
        chargingType: "DC Fast",
        availableSlots: 4,
        totalSlots: 4,
        status: "Available",
        operatingHours: "24 Hours",
        contact: "9876543210",
        image:"https://content.jdmagicbox.com/comp/def_content/electric-vehicle-charging-stations/electric-vehicles-incentives-fame-india-electric-vehicle-charging-stations-5-s3b2h.jpg"
    },
    {
        id: 2,
        name: "GreenCharge Prime",
        city: "Bengaluru",
        location: "Bengaluru CBD",
        address: "MG Road, Bengaluru",
        power: "150 kW",
        price: 15,
        chargingType: "Ultra Fast",
        availableSlots: 2,
        totalSlots: 4,
        status: "Available",
        operatingHours: "6 AM - 11 PM",
        contact: "9876543211",
        image:"https://imgd.aeplcdn.com/642x361/n/cw/ec/164625/right-front-three-quarter2.jpeg?isig=0&wm=0&q=75"
    },
    {
        id: 3,
        name: "EcoPower Plaza",
        city: "Mysuru",
        location: "Mysuru Highway",
        address: "Mysuru-Bengaluru Highway",
        power: "60 kW",
        price: 13,
        chargingType: "Fast AC",
        availableSlots: 0,
        totalSlots: 3,
        status: "Busy",
        operatingHours: "24 Hours",
        contact: "9876543212",
        image: "https://www.electricalindia.in/wp-content/uploads/2025/06/ev-charging-696x538.jpg"
    },
    {
        id: 4,
        name: "VoltPoint Whitefield",
        city: "Bengaluru",
        location: "Whitefield",
        address: "ITPL Main Road, Bengaluru",
        power: "22 kW",
        price: 12,
        chargingType: "Standard AC",
        availableSlots: 3,
        totalSlots: 5,
        status: "Available",
        operatingHours: "7 AM - 10 PM",
        contact: "9876543213",
        image:"https://plus.unsplash.com/premium_photo-1715639312136-56a01f236440?fm=jpg&q=60&w=3000&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MXx8ZXYlMjBjaGFyZ2luZyUyMHN0YXRpb258ZW58MHx8MHx8fDA%3D"
    },
    {
    id: 5,
    name: "GreenCharge Hub",
    city: "Bengaluru",
    location: "Electronic City",
    address: "Hosur Road, Electronic City",
    power: "120 kW",
    price: 18,
    chargingType: "DC Fast",
    availableSlots: 2,
    totalSlots: 4,
    status: "Available",
    operatingHours: "24 Hours",
    contact: "9876543213",
    image:"https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT23rfgj88UgGVYXk7pMa6gpdspO6gcZHc76GyGyvInWMEEGA0LGi7rCCAB&s=10"
},
{
    id: 6,
    name: "VoltPoint Station",
    city: "Mangaluru",
    location: "Kankanady",
    address: "Kankanady Main Road, Mangaluru",
    power: "60 kW",
    price: 15,
    chargingType: "Fast AC",
    availableSlots: 1,
    totalSlots: 3,
    status: "Available",
    operatingHours: "6 AM - 11 PM",
    contact: "9876543214",
    image:"https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQvUcuXQQgOjQp5WWHVgHidr8wj0-x6Pj_bBQ1LU3mi5uEemLUY9ExYLe8&s=10"
},
{
    id: 7,
    name: "PowerGrid EV Hub",
    city: "Hubballi",
    location: " Hubballi,Gokul Road",
    address: "Gokul Road, Hubballi",
    power: "100 kW",
    price: 17,
    chargingType: "DC Fast",
    availableSlots: 3,
    totalSlots: 5,
    status: "Available",
    operatingHours: "24 Hours",
    contact: "9876543215",
    image:"https://static-cdn.cars24.com/prod/auto-news24-cms/CARS24-Blog-Images/2024/10/29/2cc2a692-79af-4104-8269-d23392a92253-What-is-the-cost-of-setting-up-an-EV-charging-station-in-India_.jpg?w=356&dpr=2.625&optimize=low&format=auto&quality=50"
},
{
    id: 8,
    name: "ChargePoint Central",
    city: "Shivamogga",
    location: " Shivamogga,BH Road",
    address: "Bangalore-Shivamogga Road",
    power: "50 kW",
    price: 14,
    chargingType: "Fast AC",
    availableSlots: 0,
    totalSlots: 2,
    status: "Busy",
    operatingHours: "7 AM - 10 PM",
    contact: "9876543216",
    image:"https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRqs1HVIRNLvLVA91lskyXsozMJM4RxfJ6h3P4ZYlk6FA&s=10"
}
];

let bookings = [];
let nextBookingId = 1;

app.get("/", (req, res) => {
    res.sendFile(__dirname + "/index.html");
});

app.get("/api/stations", (req, res) => {
    res.json(stations);
});

app.get("/api/stations/:id", (req, res) => {
    const station = stations.find((station) => {
        return station.id === Number(req.params.id);
    });

    if (!station) {
        return res.status(404).json({
            message: "Station not found"
        });
    }

    res.json(station);
});

app.get("/api/bookings", (req, res) => {
    res.json(bookings);
});

app.get("/api/bookings/:id", (req, res) => {
    const booking = bookings.find((booking) => {
        return booking.id === Number(req.params.id);
    });

    if (!booking) {
        return res.status(404).json({
            message: "Booking not found"
        });
    }

    res.json(booking);
});

app.post("/api/bookings", (req, res) => {
    const { stationId, userName, date, time, vehicle } = req.body;

    if (!stationId || !userName || !date || !time || !vehicle) {
        return res.status(400).json({
            message: "Please fill all booking fields"
        });
    }

    const station = stations.find((station) => {
        return station.id === Number(stationId);
    });

    if (!station) {
        return res.status(404).json({
            message: "Charging station not found"
        });
    }

    if (station.availableSlots <= 0) {
        return res.status(409).json({
            message: "No charging slots are available"
        });
    }

    const booking = {
        id: nextBookingId++,
        stationId: station.id,
        stationName: station.name,
        userName: userName.trim(),
        date,
        time,
        vehicle: vehicle.trim().toUpperCase(),
        chargingType: station.chargingType,
        status: "Confirmed"
    };

    bookings.push(booking);

    station.availableSlots -= 1;

    if (station.availableSlots === 0) {
        station.status = "Busy";
    }

    res.status(201).json({
        message: "Booking created successfully",
        booking
    });
});

app.put("/api/bookings/:id", (req, res) => {
    const booking = bookings.find((booking) => {
        return booking.id === Number(req.params.id);
    });

    if (!booking) {
        return res.status(404).json({
            message: "Booking not found"
        });
    }

    if (booking.status === "Cancelled") {
        return res.status(400).json({
            message: "Cancelled booking cannot be updated"
        });
    }

    booking.date = req.body.date || booking.date;
    booking.time = req.body.time || booking.time;
    booking.vehicle = req.body.vehicle || booking.vehicle;

    res.json({
        message: "Booking updated successfully",
        booking
    });
});

app.delete("/api/bookings/:id", (req, res) => {
    const booking = bookings.find((booking) => {
        return booking.id === Number(req.params.id);
    });

    if (!booking) {
        return res.status(404).json({
            message: "Booking not found"
        });
    }

    if (booking.status === "Cancelled") {
        return res.status(400).json({
            message: "Booking is already cancelled"
        });
    }

    booking.status = "Cancelled";

    const station = stations.find((station) => {
        return station.id === booking.stationId;
    });

    if (station) {
        station.availableSlots += 1;
        station.status = "Available";
    }

    res.json({
        message: "Booking cancelled successfully",
        booking
    });
});

app.listen(PORT, () => {
    console.log(`EVCharge running at http://localhost:${PORT}`);
});