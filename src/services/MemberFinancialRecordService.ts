import type { MemberFinancialRecordRequest } from "../entities/MemberFinancialRecordRequest";
import type { MemberFinancialRecordResponse } from "../entities/MemberFinancialRecordResponse";
import APICLIENT from "./ApiClient";

class MemberFinancialRecordService extends APICLIENT<
  MemberFinancialRecordRequest,
  MemberFinancialRecordResponse
> {
  constructor() {
    super("/api/v1/finance/member-records");
  }

  getByMember = (memberId: string) => {
    return this.getCustom<MemberFinancialRecordResponse[]>(
      `member/${memberId}`
    );
  };

  deleteRecord = (id: string) => {
    return this.delete(id);
  };
}

export default new MemberFinancialRecordService();
