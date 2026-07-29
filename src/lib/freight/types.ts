export type FreightQuoteOption = {
  carrierKey: string;
  carrierName: string;
  service: string; // ex: "PAC", "SEDEX", "Moto"
  price: number;
  etaDays: number;
  vehicleType?: string; // preenchido só em opções tipo Lalamove
};

export type FreightStrategyResult =
  | { strategy: "AUTOMATIC"; options: FreightQuoteOption[] }
  | { strategy: "MANUAL_QUOTE"; reason: string };

export type FreightQuoteParams = {
  totalBoxes: number;
  realWeightKg: number;
  cubicWeightKg: number;
  chargeableWeightKg: number;
  destinationCep: string;
};

export interface FreightProvider {
  key: string;
  name: string;
  isConfigured(): boolean;
  quote(params: FreightQuoteParams): Promise<FreightQuoteOption[]>;
}
