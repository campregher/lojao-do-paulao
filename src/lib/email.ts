import { Resend } from "resend";
import { formatCurrency } from "@/lib/pricing";
import { CONTACT_EMAIL } from "@/lib/contact";

const FROM_ADDRESS = process.env.EMAIL_FROM ?? "Loja do Paulão <onboarding@resend.dev>";

function getClient() {
  if (!process.env.RESEND_API_KEY) return null;
  return new Resend(process.env.RESEND_API_KEY);
}

function layout(title: string, bodyHtml: string) {
  return `
  <div style="font-family: -apple-system, Segoe UI, Roboto, Arial, sans-serif; background:#f4f4f5; padding:32px 16px;">
    <div style="max-width:480px; margin:0 auto; background:#ffffff; border-radius:16px; overflow:hidden; border:1px solid #e4e4e7;">
      <div style="background:#0a0a0a; padding:20px 24px;">
        <span style="color:#ffc700; font-weight:700; font-size:18px; letter-spacing:0.05em;">Loja do Paulão</span>
      </div>
      <div style="padding:28px 24px;">
        <h1 style="font-size:18px; color:#18181b; margin:0 0 16px;">${title}</h1>
        ${bodyHtml}
      </div>
      <div style="padding:16px 24px; background:#fafafa; border-top:1px solid #e4e4e7;">
        <p style="font-size:12px; color:#a1a1aa; margin:0;">Loja do Paulão — Caixas plásticas hortifruti de alta resistência.</p>
      </div>
    </div>
  </div>`;
}

function button(url: string, label: string) {
  return `<a href="${url}" style="display:inline-block; margin-top:8px; padding:12px 24px; background:#ffc700; color:#171717; text-decoration:none; border-radius:999px; font-weight:600; font-size:14px;">${label}</a>`;
}

async function sendEmail(params: { to: string; subject: string; html: string }) {
  const client = getClient();

  if (!client) {
    console.warn(`[email] RESEND_API_KEY não configurada — e-mail não enviado para ${params.to}: ${params.subject}`);
    return { sent: false as const };
  }

  const { error } = await client.emails.send({
    from: FROM_ADDRESS,
    to: params.to,
    subject: params.subject,
    html: params.html,
  });

  if (error) {
    console.error("[email] Erro ao enviar via Resend:", error);
    return { sent: false as const, error };
  }

  return { sent: true as const };
}

export function sendPasswordResetEmail(to: string, resetUrl: string) {
  return sendEmail({
    to,
    subject: "Redefinição de senha — Loja do Paulão",
    html: layout(
      "Redefinir sua senha",
      `<p style="font-size:14px; color:#3f3f46; line-height:1.6;">Recebemos uma solicitação para redefinir a senha da sua conta. Se foi você, clique no botão abaixo. O link expira em 1 hora.</p>
       ${button(resetUrl, "Redefinir senha")}
       <p style="font-size:12px; color:#a1a1aa; margin-top:20px;">Se você não solicitou isso, pode ignorar este e-mail com segurança.</p>`,
    ),
  });
}

export function sendEmailChangeConfirmation(to: string, confirmUrl: string) {
  return sendEmail({
    to,
    subject: "Confirme seu novo e-mail — Loja do Paulão",
    html: layout(
      "Confirmar novo e-mail",
      `<p style="font-size:14px; color:#3f3f46; line-height:1.6;">Você solicitou a troca do e-mail da sua conta Loja do Paulão para este endereço. Clique no botão abaixo para confirmar. O link expira em 1 hora.</p>
       ${button(confirmUrl, "Confirmar novo e-mail")}
       <p style="font-size:12px; color:#a1a1aa; margin-top:20px;">Se você não solicitou isso, pode ignorar este e-mail com segurança.</p>`,
    ),
  });
}

export function sendOrderConfirmationEmail(
  to: string,
  order: {
    orderNumber: string;
    total: number;
    items: { productName: string; quantity: number; totalPrice: number }[];
    orderUrl: string;
  },
) {
  const itemsHtml = order.items
    .map(
      (item) => `
      <tr>
        <td style="padding:8px 0; font-size:13px; color:#3f3f46;">${item.productName} <span style="color:#a1a1aa;">× ${item.quantity}</span></td>
        <td style="padding:8px 0; font-size:13px; color:#18181b; text-align:right; font-weight:600;">${formatCurrency(item.totalPrice)}</td>
      </tr>`,
    )
    .join("");

  return sendEmail({
    to,
    subject: `Pedido ${order.orderNumber} confirmado — Loja do Paulão`,
    html: layout(
      "Recebemos seu pedido!",
      `<p style="font-size:14px; color:#3f3f46; line-height:1.6;">Seu pedido <strong>${order.orderNumber}</strong> foi registrado e está aguardando confirmação de pagamento.</p>
       <table style="width:100%; border-collapse:collapse; margin-top:16px;">${itemsHtml}</table>
       <table style="width:100%; border-top:1px solid #e4e4e7; margin-top:8px; padding-top:8px;">
         <tr><td style="padding-top:8px; font-size:14px; font-weight:700; color:#18181b;">Total</td><td style="padding-top:8px; font-size:14px; font-weight:700; color:#18181b; text-align:right;">${formatCurrency(order.total)}</td></tr>
       </table>
       ${button(order.orderUrl, "Ver pedido")}`,
    ),
  });
}

export function sendAdminOrderNotification(params: {
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  total: number;
  paymentMethod: string;
  items: { productName: string; quantity: number }[];
  adminUrl: string;
}) {
  const adminEmail = process.env.ADMIN_NOTIFICATION_EMAIL;

  if (!adminEmail) {
    console.warn("[email] ADMIN_NOTIFICATION_EMAIL não configurado — notificação de pedido não enviada.");
    return Promise.resolve({ sent: false as const });
  }

  const itemsHtml = params.items
    .map((item) => `<li style="font-size:13px; color:#3f3f46;">${item.productName} × ${item.quantity}</li>`)
    .join("");

  const paymentMethodLabel =
    params.paymentMethod === "pix" ? "PIX" : params.paymentMethod === "boleto" ? "Boleto" : "Cartão de crédito";

  return sendEmail({
    to: adminEmail,
    subject: `Novo pedido ${params.orderNumber} — ${formatCurrency(params.total)}`,
    html: layout(
      "Novo pedido recebido",
      `<p style="font-size:14px; color:#3f3f46; line-height:1.6;">
         Cliente: <strong>${params.customerName}</strong> (${params.customerEmail})<br/>
         Pagamento: <strong>${paymentMethodLabel}</strong><br/>
         Total: <strong>${formatCurrency(params.total)}</strong>
       </p>
       <ul style="padding-left:18px; margin:12px 0;">${itemsHtml}</ul>
       ${button(params.adminUrl, "Ver pedido")}`,
    ),
  });
}

export function sendAdminQuoteRequestNotification(params: {
  quoteNumber: string;
  customerName: string;
  customerEmail: string;
  totalBoxes: number;
  destinationSummary: string;
  adminUrl: string;
}) {
  const adminEmail = process.env.ADMIN_NOTIFICATION_EMAIL;

  if (!adminEmail) {
    console.warn("[email] ADMIN_NOTIFICATION_EMAIL não configurado — notificação de cotação não enviada.");
    return Promise.resolve({ sent: false as const });
  }

  return sendEmail({
    to: adminEmail,
    subject: `Nova solicitação de cotação ${params.quoteNumber} — ${params.totalBoxes} caixas`,
    html: layout(
      "Nova solicitação de cotação de frete",
      `<p style="font-size:14px; color:#3f3f46; line-height:1.6;">
         Cotação: <strong>${params.quoteNumber}</strong><br/>
         Cliente: <strong>${params.customerName}</strong> (${params.customerEmail})<br/>
         Quantidade: <strong>${params.totalBoxes} caixas</strong><br/>
         Destino: ${params.destinationSummary}
       </p>
       ${button(params.adminUrl, "Ver no painel")}`,
    ),
  });
}

export function sendAdminLeadNotification(params: {
  name: string;
  company?: string;
  email: string;
  phone: string;
  message?: string;
  productName?: string;
}) {
  // Diferente das outras notificações admin, cai pro e-mail comercial fixo se
  // ADMIN_NOTIFICATION_EMAIL não estiver configurado — esse formulário é a porta
  // de entrada principal da landing page de atacado, não pode ficar mudo.
  const adminEmail = process.env.ADMIN_NOTIFICATION_EMAIL || CONTACT_EMAIL;

  return sendEmail({
    to: adminEmail,
    subject: `Novo contato de atacado — ${params.name}${params.productName ? ` (${params.productName})` : ""}`,
    html: layout(
      "Novo pedido de orçamento",
      `<p style="font-size:14px; color:#3f3f46; line-height:1.6;">
         Nome: <strong>${params.name}</strong><br/>
         ${params.company ? `Empresa: <strong>${params.company}</strong><br/>` : ""}
         E-mail: ${params.email}<br/>
         WhatsApp: ${params.phone}<br/>
         ${params.productName ? `Produto de interesse: <strong>${params.productName}</strong><br/>` : ""}
       </p>
       ${params.message ? `<p style="font-size:13px; color:#71717a;">"${params.message}"</p>` : ""}`,
    ),
  });
}

export function sendQuoteProposalEmail(
  to: string,
  params: {
    quoteNumber: string;
    totalBoxes: number;
    freightValue: number;
    carrierName: string;
    notes?: string;
    quoteUrl: string;
  },
) {
  return sendEmail({
    to,
    subject: `Sua cotação ${params.quoteNumber} está pronta — Loja do Paulão`,
    html: layout(
      "Cotação personalizada pronta",
      `<p style="font-size:14px; color:#3f3f46; line-height:1.6;">
         Cotação: <strong>${params.quoteNumber}</strong><br/>
         Preparamos uma cotação para o seu pedido de <strong>${params.totalBoxes} caixas</strong>.<br/>
         Transportadora: <strong>${params.carrierName}</strong><br/>
         Valor do frete: <strong>${formatCurrency(params.freightValue)}</strong>
       </p>
       ${params.notes ? `<p style="font-size:13px; color:#71717a;">${params.notes}</p>` : ""}
       ${button(params.quoteUrl, "Ver cotação")}`,
    ),
  });
}
