export type ContributionType = "TEN_PERCENT" | "SELF_RELIANCE";

export type PaymentMethod =
  | "CASH"
  | "MPESA"
  | "BANK_TRANSFER"
  | "CHEQUE"
  | "CARD"
  | "OTHER";

export interface MemberFinancialRecordRequest {
  memberId: string;
  contributionType: ContributionType;
  amount: number;
  paymentDate: string;
  paymentMethod: PaymentMethod;
  reference?: string;
  description?: string;
}