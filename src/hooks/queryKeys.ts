const queryKeys = {
  members: {
    all: ["members"] as const,
    detail: (id: string) => ["members", id] as const,
  },

  organization: {
    subParishes: ["sub-parishes"] as const,
    sccs: ["sccs"] as const,
    communities: (subParishId?: string) =>
      ["communities", subParishId] as const,
  },

  finance: {
    all: ["member-financial-records"] as const,
    byMember: (memberId: string) =>
      ["member-financial-records", memberId] as const,
  },
};

export default queryKeys;