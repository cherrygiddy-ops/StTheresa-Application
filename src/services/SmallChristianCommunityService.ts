import type { SmallChristianCommunityRequest } from "@/entities/SmallChristianCommunityRequest";
import type { SmallChristianCommunityResponse } from "@/entities/SmallChristianCommunityResponse";
import APICLIENT from "./ApiClient";

export default new APICLIENT<
  SmallChristianCommunityRequest,
  SmallChristianCommunityResponse
>("/api/v1/organization/sccs");