import type {
  ContributionType,
  PaymentMethod,
} from "./MemberFinancialRecordRequest";

export interface MemberFinancialRecordResponse {
  id: string;
  memberId: string;
  nationalId: string;
  memberName: string;
  contributionType: ContributionType;
  amount: number;
  paymentDate: string;
  paymentMethod: PaymentMethod;
  reference: string | null;
  description: string | null;
}