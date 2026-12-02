const seatMap = {
    rows: 10,
    columns: 10,
    seats: []
};

const seatPrices = {
    "1": 1500,
    "2": 1200,
    "3": 1300,
    "4": 1000,
    "5": 1400,
    "6": 1100,
    "7": 1250
};
const selectedSeats = new Set();
const seatMapContainer = document.querySelector(".seat-map");
const movieSelect = document.getElementById("origin");
const dateSelect = document.getElementById("Screenday");
const timeSelect = document.getElementById("Screentime");
const priceElement = document.getElementById("priceperseat");
const countElement = document.getElementById("count");
const totalElement = document.getElementById("total");
const reserveButton = document.getElementById("reserve-button");
const backButton = document.getElementById("back-button");
const mobileQuery = window.matchMedia("(max-width: 767px)");
const confirmation = document.getElementById("booking-confirmation");
const bookingStore = window.TheatreBookingStore;
let reservations = {};
try {
    reservations = bookingStore.readReservations(window.localStorage);
} catch {
    reservations = {};
}
let activeArea = null;

function localDateString(date = new Date()) {
    const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
    return local.toISOString().slice(0, 10);
}

dateSelect.min = localDateString();
dateSelect.value = localDateString();

function screeningKey() {
    return bookingStore.getScreeningKey(movieSelect.value, dateSelect.value, timeSelect.value);
}

function currentBooking() {
    return reservations[screeningKey()] || null;
}

function applyReservations() {
    const bookedIds = new Set(currentBooking()?.seatIds || []);
    seatMap.seats.flat().forEach(seat => {
        seat.reserved = seat.sampleReserved || bookedIds.has(seat.id);
    });
}

// Use a stable demo layout so refreshing the page does not randomly move unavailable seats.
for (let row = 0; row < seatMap.rows; row++) {
    const seats = [];
    for (let column = 0; column < seatMap.columns; column++) {
        seats.push({
            id: `seat-${row + 1}-${column + 1}`,
            label: `Row ${String.fromCharCode(65 + row)} Seat ${column + 1}`,
            sampleReserved: (row * seatMap.columns + column) % 7 === 0,
            reserved: (row * seatMap.columns + column) % 7 === 0
        });
    }
    seatMap.seats.push(seats);
}

function currentPrice() {
    return seatPrices[movieSelect.value] || 0;
}

function updateSummary() {
    const count = selectedSeats.size;
    priceElement.textContent = currentPrice().toLocaleString("en-NG");
    countElement.textContent = String(count);
    totalElement.textContent = (currentPrice() * count).toLocaleString("en-NG");
    reserveButton.style.display = count && dateSelect.value ? "inline-block" : "none";
    reserveButton.textContent = currentBooking() ? "Add seats" : "Confirm seats";
}

function renderConfirmation() {
    const booking = currentBooking();
    confirmation.replaceChildren();
    confirmation.hidden = !booking;
    if (!booking) return;

    const heading = document.createElement("h2");
    heading.textContent = "Your seats are saved";
    const details = document.createElement("p");
    details.textContent = `${booking.movie} · ${booking.date} at ${booking.time} · ${booking.seatLabels.join(", ")}`;
    const reference = document.createElement("p");
    reference.className = "booking-reference";
    reference.textContent = `Local reference: ${booking.reference} · Estimated total: ₦${booking.total.toLocaleString("en-NG")}`;
    const actions = document.createElement("div");
    actions.className = "booking-actions";
    const print = document.createElement("button");
    print.type = "button";
    print.textContent = "Print summary";
    print.addEventListener("click", () => window.print());
    const cancel = document.createElement("button");
    cancel.type = "button";
    cancel.className = "cancel-booking";
    cancel.textContent = "Cancel local reservation";
    cancel.addEventListener("click", () => {
        delete reservations[screeningKey()];
        try {
            bookingStore.writeReservations(window.localStorage, reservations);
            selectedSeats.clear();
            render();
        } catch {
            confirmation.textContent = "Could not update this browser's saved booking.";
        }
    });
    actions.append(print, cancel);
    confirmation.append(heading, details, reference, actions);
}

function makeSeatElement(seat) {
    const element = document.createElement("div");
    element.className = "seat";
    element.id = seat.id;
    element.setAttribute("role", "button");
    element.setAttribute("tabindex", seat.reserved ? "-1" : "0");
    element.setAttribute("aria-label", `${seat.label}, ${seat.reserved ? "unavailable" : "available"}`);
    element.setAttribute("aria-pressed", String(selectedSeats.has(seat.id)));

    if (seat.reserved) element.classList.add("reserved");
    if (selectedSeats.has(seat.id)) element.classList.add("selected");

    element.addEventListener("click", () => toggleSeat(seat));
    element.addEventListener("keydown", event => {
        if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            toggleSeat(seat);
        }
    });
    return element;
}

function toggleSeat(seat) {
    if (seat.reserved) return;
    if (selectedSeats.has(seat.id)) selectedSeats.delete(seat.id);
    else selectedSeats.add(seat.id);
    render();
}

function renderSeatMap(area = null) {
    activeArea = area;
    applyReservations();
    seatMapContainer.replaceChildren();
    seatMapContainer.classList.remove("area-picker");

    const rowStart = area ? area.row : 0;
    const columnStart = area ? area.column : 0;
    const rowEnd = area ? Math.min(rowStart + 5, seatMap.rows) : seatMap.rows;
    const columnEnd = area ? Math.min(columnStart + 5, seatMap.columns) : seatMap.columns;

    for (let row = rowStart; row < rowEnd; row++) {
        for (let column = columnStart; column < columnEnd; column++) {
            seatMapContainer.appendChild(makeSeatElement(seatMap.seats[row][column]));
        }
    }
    backButton.style.display = area ? "inline-block" : "none";
    updateSummary();
}

function renderAreaPicker() {
    activeArea = null;
    applyReservations();
    seatMapContainer.replaceChildren();
    seatMapContainer.classList.add("area-picker");

    for (let row = 0; row < seatMap.rows; row += 5) {
        for (let column = 0; column < seatMap.columns; column += 5) {
            const area = document.createElement("button");
            area.type = "button";
            area.className = "seat-area";
            area.textContent = `Area ${row / 5 + 1}-${column / 5 + 1}`;
            area.setAttribute("aria-label", `Open seats in area ${row / 5 + 1}-${column / 5 + 1}`);
            area.addEventListener("click", () => renderSeatMap({ row, column }));
            seatMapContainer.appendChild(area);
        }
    }
    backButton.style.display = "none";
    updateSummary();
    renderConfirmation();
}

function render() {
    if (mobileQuery.matches) {
        if (activeArea) renderSeatMap(activeArea);
        else renderAreaPicker();
    } else {
        renderSeatMap();
    }
    renderConfirmation();
}

function changeScreening() {
    selectedSeats.clear();
    render();
}

movieSelect.addEventListener("change", changeScreening);
dateSelect.addEventListener("change", changeScreening);
timeSelect.addEventListener("change", changeScreening);
reserveButton.addEventListener("click", () => {
    const chosenSeats = seatMap.seats.flat().filter(seat => selectedSeats.has(seat.id));
    if (!chosenSeats.length) return;

    const existingBooking = currentBooking();
    const reference = existingBooking?.reference || `TSM-${Date.now().toString(36).toUpperCase()}`;
    reservations[screeningKey()] = {
        reference,
        movie: movieSelect.selectedOptions[0].textContent,
        date: dateSelect.value,
        time: timeSelect.selectedOptions[0].textContent,
        seatIds: [...(existingBooking?.seatIds || []), ...chosenSeats.map(seat => seat.id)],
        seatLabels: [...(existingBooking?.seatLabels || []), ...chosenSeats.map(seat => seat.label)],
        total: (existingBooking?.total || 0) + chosenSeats.length * currentPrice(),
        createdAt: existingBooking?.createdAt || new Date().toISOString()
    };
    try {
        bookingStore.writeReservations(window.localStorage, reservations);
        selectedSeats.clear();
        render();
    } catch {
        if (existingBooking) reservations[screeningKey()] = existingBooking;
        else delete reservations[screeningKey()];
        confirmation.hidden = false;
        confirmation.textContent = "This browser could not save the reservation. Check storage settings and try again.";
    }
});

backButton.addEventListener("click", () => {
    activeArea = null;
    render();
});

if (mobileQuery.addEventListener) {
    mobileQuery.addEventListener("change", render);
} else {
    mobileQuery.addListener(render);
}
render();
