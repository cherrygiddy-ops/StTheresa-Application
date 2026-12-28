const queryKeys = {
  members: {
    all: ["members"] as const,
    detail: (id: string) => ["members", id] as const,
  },

  organization: {
    subParishes: ["sub-parishes"] as const,
    massCentres: ["mass-centres"] as const,
    sccs: ["sccs"] as const,
    communities: (massCentreId?: string) =>
      ["communities", massCentreId] as const,
  },

  finance: {
    all: ["member-financial-records"] as const,
    byMember: (memberId: string) =>
      ["member-financial-records", memberId] as const,
  },
};

export default queryKeys;
