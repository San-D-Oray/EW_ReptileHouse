import "dotenv/config";
import app from "./app.js";
import { expireReservations } from "./services/reservationExpiryService.js";

const port = Number(process.env.PORT || 4000);

if (
  !process.env.JWT_SECRET ||
  process.env.JWT_SECRET.length < 32 ||
  process.env.JWT_SECRET === "replace-this-with-a-long-random-secret"
) {
  throw new Error("JWT_SECRET wajib diisi dengan minimal 32 karakter.");
}

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error("PORT harus berupa bilangan bulat antara 1 dan 65535.");
}

const reservationMinutes = Number(process.env.RESERVATION_MINUTES || 120);
if (!Number.isInteger(reservationMinutes) || reservationMinutes < 1 || reservationMinutes > 1440) {
  throw new Error("RESERVATION_MINUTES harus berupa bilangan bulat antara 1 dan 1440.");
}

app.listen(port, () => {
  console.log(`API berjalan di http://localhost:${port}`);
});

const expiryTimer = setInterval(() => {
  expireReservations().catch((error) => {
    console.error("Gagal membersihkan reservasi kedaluwarsa:", error);
  });
}, 60_000);
expiryTimer.unref();
expireReservations().catch((error) => {
  console.error("Gagal membersihkan reservasi kedaluwarsa:", error);
});
