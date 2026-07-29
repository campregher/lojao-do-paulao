import type { AddressFormValues } from "@/lib/validations/address";

type AddressType = AddressFormValues["type"];

// Um endereço "both" preenche as duas vagas (entrega e faturamento) ao mesmo tempo,
// então conta como concorrente de default para os dois tipos.
export function overlappingTypes(type: AddressType): AddressType[] {
  return type === "both" ? ["shipping", "billing", "both"] : [type, "both"];
}
