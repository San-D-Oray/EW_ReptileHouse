export function calculateAge(dateOfBirth: string | null, now = new Date()) {
  if (!dateOfBirth) return "Tidak diketahui";
  const born = new Date(dateOfBirth);
  if (Number.isNaN(born.getTime()) || born > now) return "Tidak diketahui";

  let months =
    (now.getFullYear() - born.getFullYear()) * 12 +
    now.getMonth() -
    born.getMonth();
  if (now.getDate() < born.getDate()) months -= 1;
  if (months < 1) return "Di bawah 1 bulan";
  const years = Math.floor(months / 12);
  const remainingMonths = months % 12;
  if (years === 0) return `${months} bulan`;
  return remainingMonths ? `${years} tahun ${remainingMonths} bulan` : `${years} tahun`;
}
