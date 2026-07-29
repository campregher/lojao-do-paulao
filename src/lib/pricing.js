export function calculateWholesaleQuote(basePrice, units) {
  const safeUnits = Math.max(1, Number(units) || 1);

  let tier = { label: "Unitário", discount: 0, minUnits: 1 };

  if (safeUnits >= 100) {
    tier = { label: "100+", discount: 0.18, minUnits: 100 };
  } else if (safeUnits >= 50) {
    tier = { label: "50+", discount: 0.15, minUnits: 50 };
  } else if (safeUnits >= 20) {
    tier = { label: "20+", discount: 0.12, minUnits: 20 };
  } else if (safeUnits >= 10) {
    tier = { label: "10+", discount: 0.08, minUnits: 10 };
  }

  const finalPrice = Number((basePrice * (1 - tier.discount)).toFixed(2));
  const savings = Number((basePrice - finalPrice).toFixed(2));

  return {
    units: safeUnits,
    tierLabel: tier.label,
    discountPercent: tier.discount * 100,
    finalPrice,
    savings,
  };
}

export function formatCurrency(value) {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(value);
}
