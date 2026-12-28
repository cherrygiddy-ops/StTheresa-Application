import type { MassCentreRequest } from "@/entities/MassCentreRequest";
import type { MassCentreResponse } from "@/entities/MassCentreResponse";
import APICLIENT from "./ApiClient";

export default new APICLIENT<MassCentreRequest, MassCentreResponse>(
  "/api/v1/organization/mass-centres"
);
