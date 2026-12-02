(function exposeBookingStore(root) {
    const STORAGE_KEY = "theatre-seat-map-bookings-v1";

    function getScreeningKey(movieId, date, time) {
        if (!movieId || !date || !time) return "";
        return [movieId, date, time].map(value => String(value).trim()).join("|");
    }

    function readReservations(storage) {
        try {
            const saved = storage.getItem(STORAGE_KEY);
            if (!saved) return {};
            const parsed = JSON.parse(saved);
            return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : {};
        } catch {
            return {};
        }
    }

    function writeReservations(storage, reservations) {
        storage.setItem(STORAGE_KEY, JSON.stringify(reservations));
    }

    const api = { STORAGE_KEY, getScreeningKey, readReservations, writeReservations };
    if (typeof module !== "undefined" && module.exports) module.exports = api;
    else root.TheatreBookingStore = api;
})(typeof window === "undefined" ? globalThis : window);
