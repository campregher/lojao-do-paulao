// Número curto e legível pra controle interno e referência com o cliente (por telefone/WhatsApp),
// já que os IDs do banco (cuid) são longos demais pra isso. Ex: PED-M3X9K2-042, ORC-M3X9K2-017.
export function generateReferenceNumber(prefix: string) {
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = Math.floor(Math.random() * 1000)
    .toString()
    .padStart(3, "0");
  return `${prefix}-${timestamp}-${random}`;
}
