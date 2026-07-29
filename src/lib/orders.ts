import { prisma } from "@/lib/prisma";
import { products } from "@/lib/data";
import { calculateWholesaleQuote } from "@/lib/pricing";
import type { CheckoutFormValues, OrderFreightValues } from "@/lib/validations/checkout";

function generateOrderNumber() {
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = Math.floor(Math.random() * 1000)
    .toString()
    .padStart(3, "0");
  return `CX52-${timestamp}-${random}`;
}

export function buildOrderItems(items: { productId: number; quantity: number }[]) {
  return items.map((item) => {
    const product = products.find((p) => p.id === item.productId);
    if (!product) {
      throw new Error(`Produto ${item.productId} não encontrado`);
    }
    const basePrice = product.promotionalPrice ?? product.price;
    const quote = calculateWholesaleQuote(basePrice, item.quantity);
    return {
      productId: String(product.id),
      productName: product.name,
      productSku: product.sku,
      quantity: item.quantity,
      unitPrice: quote.finalPrice,
      totalPrice: Number((quote.finalPrice * item.quantity).toFixed(2)),
    };
  });
}

// Cria o pedido já como "pending" (pagamento e status), antes de tentar cobrar no
// Mercado Pago — assim nunca cobramos sem ter um registro do pedido, e um erro na
// cobrança ainda deixa o pedido rastreável para o cliente tentar de novo.
export async function createPendingOrder(params: {
  userId: string;
  customer: CheckoutFormValues;
  items: { productId: number; quantity: number }[];
  freight: OrderFreightValues;
}) {
  const { userId, customer, items, freight } = params;
  const orderItems = buildOrderItems(items);
  const subtotal = Number(orderItems.reduce((sum, item) => sum + item.totalPrice, 0).toFixed(2));
  const total = Number((subtotal + freight.price).toFixed(2));

  const shippingAddress = [
    `${customer.street}, ${customer.number}`,
    customer.complement,
    customer.neighborhood,
    `${customer.city}/${customer.state}`,
  ]
    .filter(Boolean)
    .join(" - ");

  return prisma.order.create({
    data: {
      userId,
      orderNumber: generateOrderNumber(),
      status: "pending",
      subtotal,
      freight: freight.price,
      discount: 0,
      total,
      paymentMethod: customer.paymentMethod,
      paymentStatus: "pending",
      shippingAddress,
      shippingCep: customer.cep.replace(/\D/g, ""),
      freightCarrier: freight.carrierKey,
      freightService: freight.service,
      freightVehicleType: freight.vehicleType,
      notes: customer.notes,
      items: {
        create: orderItems,
      },
    },
    include: { items: true },
  });
}
