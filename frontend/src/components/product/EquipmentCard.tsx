"use client";

import { Check, ShoppingBag } from "lucide-react";
import { useState } from "react";
import type { Equipment } from "@/types/equipment";
import { useCartStore } from "@/store/useCartStore";
import { formatCurrency } from "@/utils/formatCurrency";

export default function EquipmentCard({ equipment }: { equipment: Equipment }) {
  const { add } = useCartStore();
  const [added, setAdded] = useState(false);
  const available = equipment.stock > 0;

  function addToCart() {
    add({
      type: "EQUIPMENT",
      productId: equipment.id,
      quantity: 1,
      slug: equipment.slug,
      name: equipment.name,
      imageUrl: equipment.imageUrl,
      price: equipment.price
    });
    setAdded(true);
  }

  return (
    <article className="product-card">
      <div className="product-image-wrap">
        <img className="product-image" src={equipment.imageUrl} alt={equipment.name} loading="lazy" onError={(event) => { event.currentTarget.src = "/images/placeholders/reptile.svg"; }} />
        <span className={`stock-pill ${available ? "stock-available" : "stock-unavailable"}`}>
          <span className="status-dot" />{available ? `${equipment.stock} tersedia` : "Habis"}
        </span>
      </div>
      <div className="product-content">
        <div className="product-kicker">{equipment.category}</div>
        <h2 className="product-name">{equipment.name}</h2>
        <p className="product-morph">{equipment.description}</p>
        <div className="product-bottom">
          <div><small>Harga</small><strong>{formatCurrency(equipment.price)}</strong></div>
          <button className="round-arrow" type="button" aria-label={`Tambah ${equipment.name}`} disabled={!available} onClick={addToCart}>
            {added ? <Check size={17} /> : <ShoppingBag size={16} />}
          </button>
        </div>
      </div>
    </article>
  );
}
