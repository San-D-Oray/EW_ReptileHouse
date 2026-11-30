interface LagAgreementModalProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  required?: boolean;
}

export default function LagAgreementModal({
  checked,
  onChange,
  required = true
}: LagAgreementModalProps) {
  return (
    <label className="lag-agreement">
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
      />
      <span>
        <strong>Saya memahami Live Arrival Guarantee{required ? " (wajib)" : " (opsional)"}</strong>
        <small>
          Rekam video unboxing tanpa jeda sejak paket diterima dan hubungi toko segera jika
          ada masalah. Ketentuan akhir harus mengikuti kebijakan tertulis toko dan aturan
          pengiriman yang berlaku.
        </small>
      </span>
    </label>
  );
}
