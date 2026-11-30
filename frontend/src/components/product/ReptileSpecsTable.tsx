import { calculateAge } from "@/utils/calculateAge";
import type { Reptile } from "@/types/reptile";

export default function ReptileSpecsTable({ reptile }: { reptile: Reptile }) {
  const rows = [
    ["Kode individu", reptile.code],
    ["Spesies", reptile.species],
    ["Morph / genetik", reptile.morph],
    ["Jenis kelamin", reptile.sex],
    ["Perkiraan usia", calculateAge(reptile.dob)],
    ["Berat", reptile.weightGrams ? `${reptile.weightGrams} gram` : "Belum dicatat"],
    ["Riwayat pakan", reptile.feedingStatus],
    ["Asal-usul", reptile.captiveBred ? "Captive-bred" : "Belum diverifikasi"]
  ];

  return (
    <dl className="specs-table">
      {rows.map(([label, value]) => (
        <div className="spec-row" key={label}>
          <dt>{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}
