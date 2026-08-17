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
        contact: "9876543210"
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
        contact: "9876543211"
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
        contact: "9876543212"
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
        contact: "9876543213"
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