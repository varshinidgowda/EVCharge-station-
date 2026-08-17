function showToast(message) {
    document.getElementById("toastMessage").textContent = message;

    const toast = document.getElementById("toast");

    toast.classList.add("show");

    setTimeout(function () {
        toast.classList.remove("show");
    }, 3000);
}

function scrollToStations() {
    document.getElementById("stations")
        .scrollIntoView({ behavior: "smooth" });
}

function scrollToBookings() {
    document.getElementById("bookings")
        .scrollIntoView({ behavior: "smooth" });
}

async function loadStations() {
    const response = await fetch("/api/stations");
    let stations = await response.json();

    const search = document.getElementById("searchInput").value
        .trim()
        .toLowerCase();

    const type = document.getElementById("typeFilter").value;
    const status = document.getElementById("statusFilter").value;

    if (search !== "") {
        stations = stations.filter(function (station) {
            return (
                station.name.toLowerCase().includes(search) ||
                station.city.toLowerCase().includes(search) ||
                station.location.toLowerCase().includes(search)
            );
        });
    }

    if (type !== "All") {
        stations = stations.filter(function (station) {
            return station.chargingType === type;
        });
    }

    if (status !== "All") {
        stations = stations.filter(function (station) {
            return station.status === status;
        });
    }

    document.getElementById("totalStations").textContent = stations.length;

    document.getElementById("availableStations").textContent =
        stations.filter(function (station) {
            return station.status === "Available";
        }).length;

    const stationGrid = document.getElementById("stationGrid");
    stationGrid.innerHTML = "";

    if (stations.length === 0) {
        stationGrid.innerHTML = "<p>No charging stations found.</p>";
        return;
    }

    stations.forEach(function (station) {
        stationGrid.innerHTML += `
            <div class="station-card">
                <div class="station-image">
                    <span>⚡</span>

                    <div class="station-status ${
                        station.status === "Available"
                            ? "available"
                            : "busy"
                    }">
                        ${station.status}
                    </div>
                </div>

                <div class="station-info">
                    <h3>${station.name}</h3>

                    <p class="location">📍 ${station.location}</p>

                    <div class="station-meta">
                        <div class="meta-box">
                            <small>POWER</small>
                            <strong>${station.power}</strong>
                        </div>

                        <div class="meta-box">
                            <small>PRICE</small>
                            <strong>₹${station.price}/kWh</strong>
                        </div>

                        <div class="meta-box">
                            <small>CHARGER</small>
                            <strong>${station.chargingType}</strong>
                        </div>

                        <div class="meta-box">
                            <small>FREE SLOTS</small>
                            <strong>${station.availableSlots}</strong>
                        </div>
                    </div>

                    <div class="station-actions">
                        <button
                            class="book-button"
                            ${station.status === "Busy" ? "disabled" : ""}
                            onclick="bookStation(${station.id})"
                        >
                            ${
                                station.status === "Busy"
                                    ? "Currently Busy"
                                    : "View & Book"
                            }
                        </button>
                    </div>
                </div>
            </div>
        `;
    });
}

async function bookStation(id) {
    const response = await fetch("/api/stations/" + id);
    const station = await response.json();

    if (!response.ok) {
        showToast(station.message || "Station not found");
        return;
    }

    const today = new Date().toISOString().split("T")[0];

    document.getElementById("modalBody").innerHTML = `
        <h2 class="form-title">${station.name}</h2>

        <p class="form-subtitle">
            📍 ${station.address}<br>
            ⚡ ${station.chargingType} · ${station.power}<br>
            🕒 ${station.operatingHours}<br>
            📞 ${station.contact}<br>
            ✅ ${station.availableSlots} slots available
        </p>

        <form onsubmit="submitBooking(event, ${station.id})">
            <div class="form-grid">
                <div class="form-group">
                    <label>Full Name</label>
                    <input
                        id="userName"
                        type="text"
                        required
                        placeholder="Enter your name"
                    >
                </div>

                <div class="form-group">
                    <label>Vehicle Number</label>
                    <input
                        id="vehicle"
                        type="text"
                        required
                        placeholder="KA 19 AB 1234"
                    >
                </div>

                <div class="form-group">
                    <label>Date</label>
                    <input
                        id="date"
                        type="date"
                        min="${today}"
                        required
                    >
                </div>

                <div class="form-group">
                    <label>Time</label>
                    <input
                        id="time"
                        type="time"
                        required
                    >
                </div>
            </div>

            <button type="submit" class="submit-form">
                Confirm Booking
            </button>
        </form>
    `;

    openModal();
}

async function submitBooking(event, stationId) {
    event.preventDefault();

    const booking = {
        stationId: stationId,
        userName: document.getElementById("userName").value.trim(),
        date: document.getElementById("date").value,
        time: document.getElementById("time").value,
        vehicle: document.getElementById("vehicle").value.trim()
    };

    const response = await fetch("/api/bookings", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(booking)
    });

    const result = await response.json();

    if (!response.ok) {
        showToast(result.message || "Booking failed");
        return;
    }

    closeModal();
    showToast(result.message);

    loadStations();
    loadBookings();
}

async function loadBookings() {
    const response = await fetch("/api/bookings");
    const bookings = await response.json();

    document.getElementById("activeBookings").textContent =
        bookings.filter(function (booking) {
            return booking.status === "Confirmed";
        }).length;

    const bookingList = document.getElementById("bookingList");
    bookingList.innerHTML = "";

    if (bookings.length === 0) {
        bookingList.innerHTML =
            "<p>No bookings yet. Book your first charging slot above.</p>";
        return;
    }

    bookings.forEach(function (booking) {
        bookingList.innerHTML += `
            <div class="booking-card">
                <div class="booking-station">
                    <h3>⚡ ${booking.stationName}</h3>
                    <small>Booking ID: #EV${booking.id}</small>
                </div>

                <div class="booking-info">
                    <strong>📅 ${booking.date}</strong>
                    <span>${booking.userName}</span>
                </div>

                <div class="booking-info">
                    <strong>⏰ ${booking.time}</strong>
                    <span>🚗 ${booking.vehicle}</span>
                </div>

                <div class="booking-actions">
                    <span class="status-badge ${
                        booking.status === "Cancelled"
                            ? "status-cancelled"
                            : ""
                    }">
                        ${booking.status}
                    </span>

                    ${
                        booking.status === "Confirmed"
                            ? `
                                <button
                                    class="small-button edit-button"
                                    onclick="editBooking(
                                        ${booking.id},
                                        '${booking.date}',
                                        '${booking.time}',
                                        '${booking.vehicle}'
                                    )"
                                >
                                    Edit
                                </button>

                                <button
                                    class="small-button cancel-button"
                                    onclick="cancelBooking(${booking.id})"
                                >
                                    Cancel
                                </button>
                            `
                            : ""
                    }
                </div>
            </div>
        `;
    });
}

function editBooking(id, date, time, vehicle) {
    document.getElementById("modalBody").innerHTML = `
        <h2 class="form-title">Update Booking</h2>

        <p class="form-subtitle">
            Change your charging date, time, or vehicle number.
        </p>

        <form onsubmit="submitEditBooking(event, ${id})">
            <div class="form-grid">
                <div class="form-group">
                    <label>Date</label>
                    <input id="editDate" type="date" value="${date}" required>
                </div>

                <div class="form-group">
                    <label>Time</label>
                    <input id="editTime" type="time" value="${time}" required>
                </div>

                <div class="form-group full">
                    <label>Vehicle Number</label>
                    <input
                        id="editVehicle"
                        type="text"
                        value="${vehicle}"
                        required
                    >
                </div>
            </div>

            <button type="submit" class="submit-form">
                Save Changes
            </button>
        </form>
    `;

    openModal();
}

async function submitEditBooking(event, id) {
    event.preventDefault();

    const response = await fetch("/api/bookings/" + id, {
        method: "PUT",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            date: document.getElementById("editDate").value,
            time: document.getElementById("editTime").value,
            vehicle: document.getElementById("editVehicle").value
        })
    });

    const result = await response.json();

    if (!response.ok) {
        showToast(result.message || "Update failed");
        return;
    }

    closeModal();
    showToast(result.message);
    loadBookings();
}

async function cancelBooking(id) {
    const shouldCancel = confirm(
        "Are you sure you want to cancel this booking?"
    );

    if (!shouldCancel) {
        return;
    }

    const response = await fetch("/api/bookings/" + id, {
        method: "DELETE"
    });

    const result = await response.json();

    if (!response.ok) {
        showToast(result.message || "Cancellation failed");
        return;
    }

    showToast(result.message);

    loadStations();
    loadBookings();
}

function openModal() {
    document.getElementById("modal").classList.add("active");
}

function closeModal() {
    document.getElementById("modal").classList.remove("active");
}

loadStations();
loadBookings();