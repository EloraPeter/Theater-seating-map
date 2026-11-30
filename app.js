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
const priceElement = document.getElementById("priceperseat");
const countElement = document.getElementById("count");
const totalElement = document.getElementById("total");
const reserveButton = document.getElementById("reserve-button");
const backButton = document.getElementById("back-button");
const mobileQuery = window.matchMedia("(max-width: 767px)");
let activeArea = null;

// Use a stable demo layout so refreshing the page does not randomly move unavailable seats.
for (let row = 0; row < seatMap.rows; row++) {
    const seats = [];
    for (let column = 0; column < seatMap.columns; column++) {
        seats.push({
            id: `seat-${row + 1}-${column + 1}`,
            label: `Row ${String.fromCharCode(65 + row)} Seat ${column + 1}`,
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
    reserveButton.style.display = count ? "inline-block" : "none";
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
}

function render() {
    if (mobileQuery.matches) {
        if (activeArea) renderSeatMap(activeArea);
        else renderAreaPicker();
    } else {
        renderSeatMap();
    }
}

movieSelect.addEventListener("change", updateSummary);
reserveButton.addEventListener("click", () => {
    const chosenSeats = seatMap.seats.flat().filter(seat => selectedSeats.has(seat.id));
    if (!chosenSeats.length) return;

    chosenSeats.forEach(seat => {
        seat.reserved = true;
        selectedSeats.delete(seat.id);
    });
    alert(`Reserved: ${chosenSeats.map(seat => seat.label).join(", ")}`);
    render();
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
