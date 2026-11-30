interface ShippingSelectorProps {
  value: "LIVE_ANIMAL" | "STANDARD" | "PICKUP";
  onChange: (value: "LIVE_ANIMAL" | "STANDARD" | "PICKUP") => void;
  hasLiveAnimals: boolean;
}

export default function ShippingSelector({
  value,
  onChange,
  hasLiveAnimals
}: ShippingSelectorProps) {
  return (
    <fieldset className="shipping-selector">
      <legend>Metode penerimaan</legend>
      {hasLiveAnimals ? (
        <label className={value === "LIVE_ANIMAL" ? "shipping-option shipping-option-active" : "shipping-option"}>
          <input
            type="radio"
            name="shipping"
            value="LIVE_ANIMAL"
            checked={value === "LIVE_ANIMAL"}
            onChange={() => onChange("LIVE_ANIMAL")}
          />
          <span><strong>Pengiriman satwa hidup</strong><small>Jadwal dan rute dikonfirmasi admin sebelum pembayaran.</small></span>
        </label>
      ) : (
        <label className={value === "STANDARD" ? "shipping-option shipping-option-active" : "shipping-option"}>
          <input
            type="radio"
            name="shipping"
            value="STANDARD"
            checked={value === "STANDARD"}
            onChange={() => onChange("STANDARD")}
          />
          <span><strong>Pengiriman perlengkapan</strong><small>Ongkir dan kurir dikonfirmasi admin.</small></span>
        </label>
      )}
      <label className={value === "PICKUP" ? "shipping-option shipping-option-active" : "shipping-option"}>
        <input
          type="radio"
          name="shipping"
          value="PICKUP"
          checked={value === "PICKUP"}
          onChange={() => onChange("PICKUP")}
        />
        <span><strong>Ambil langsung</strong><small>Atur jadwal kunjungan dengan tim kami.</small></span>
      </label>
    </fieldset>
  );
}
