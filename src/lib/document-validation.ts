export function validateCPF(cpf: string): boolean {
  const cleaned = cpf.replace(/\D/g, "");
  if (cleaned.length !== 11) return false;
  if (/^(\d)\1{10}$/.test(cleaned)) return false;

  let sum = 0;
  let remainder: number;

  for (let i = 1; i <= 9; i++) {
    sum += parseInt(cleaned.substring(i - 1, i)) * (11 - i);
  }

  remainder = (sum * 10) % 11;
  if (remainder === 10 || remainder === 11) remainder = 0;
  if (remainder !== parseInt(cleaned.substring(9, 10))) return false;

  sum = 0;
  for (let i = 1; i <= 10; i++) {
    sum += parseInt(cleaned.substring(i - 1, i)) * (12 - i);
  }

  remainder = (sum * 10) % 11;
  if (remainder === 10 || remainder === 11) remainder = 0;
  if (remainder !== parseInt(cleaned.substring(10, 11))) return false;

  return true;
}

export function validateCNPJ(cnpj: string): boolean {
  const cleaned = cnpj.replace(/\D/g, "");
  if (cleaned.length !== 14) return false;
  if (/^(\d)\1{13}$/.test(cleaned)) return false;

  let sum = 0;
  let remainder: number;
  const firstDigits = cleaned.substring(0, 12);

  for (let i = 0; i < 4; i++) {
    sum += parseInt(firstDigits.charAt(i)) * (5 - i);
  }

  for (let i = 0; i < 8; i++) {
    sum += parseInt(firstDigits.charAt(i + 4)) * (9 - i);
  }

  remainder = sum % 11;
  remainder = remainder < 2 ? 0 : 11 - remainder;
  if (remainder !== parseInt(cleaned.charAt(12))) return false;

  sum = 0;
  const allDigits = cleaned.substring(0, 13);

  for (let i = 0; i < 5; i++) {
    sum += parseInt(allDigits.charAt(i)) * (6 - i);
  }

  for (let i = 0; i < 8; i++) {
    sum += parseInt(allDigits.charAt(i + 5)) * (10 - i);
  }

  remainder = sum % 11;
  remainder = remainder < 2 ? 0 : 11 - remainder;
  if (remainder !== parseInt(cleaned.charAt(13))) return false;

  return true;
}

export function validateDocument(documentType: "cpf" | "cnpj", document: string): boolean {
  return documentType === "cpf" ? validateCPF(document) : validateCNPJ(document);
}
