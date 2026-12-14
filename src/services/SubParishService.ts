import type { SubParishRequest } from "../entities/SubParishRequest";
import type { SubParishResponse } from "../entities/SubParishResponse";
import APICLIENT from "./ApiClient";

export default new APICLIENT<SubParishRequest, SubParishResponse>(
  "/api/v1/organization/sub-parishes"
);