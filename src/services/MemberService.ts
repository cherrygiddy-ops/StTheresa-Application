import type { MemberRequest } from "../entities/MemberRequest";
import type { MemberResponse } from "../entities/MemberResponse";
import APICLIENT from "./ApiClient";

export default new APICLIENT<MemberRequest, MemberResponse>(
  "/api/v1/membership/members"
);