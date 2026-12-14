import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface ParishMember {
  id: string;
  nationalId: string;
  fullName: string;
  phone: string;
  family: string;
  subParish: string;
  community: string;
}

export interface ParishSubParish {
  id: string;
  name: string;
}

export interface ParishCommunity {
  id: string;
  name: string;
  subParishId: string;
}

export interface FinancialRecord {
  id: string;
  date: string;
  type: "INCOME" | "EXPENSE";
  category: string;
  description: string;
  amount: number;
}

interface ParishDemoState {
  members: ParishMember[];
  subParishes: ParishSubParish[];
  communities: ParishCommunity[];
  financialRecords: FinancialRecord[];

  addMember: (member: Omit<ParishMember, "id">) => void;
  updateMember: (id: string, member: Omit<ParishMember, "id">) => void;
  deleteMember: (id: string) => void;

  addFinancialRecord: (record: Omit<FinancialRecord, "id">) => void;
  deleteFinancialRecord: (id: string) => void;
}

export const useParishDemoStore = create<ParishDemoState>()(
  persist(
    (set) => ({
      members: [
        {
          id: "M001",
          nationalId: "DEMO-ID-001",
          fullName: "John Kiptoo",
          phone: "0712345678",

          subParish: "Main Sub-Parish",
          community: "St Peter SCC",
        },
        {
          id: "M002",
          nationalId: "DEMO-ID-002",
          fullName: "Mary Chebet",
          phone: "0723456789",

          subParish: "Main Sub-Parish",
          community: "St Paul SCC",
        },
      ],

      subParishes: [
        {
          id: "SP001",
          name: "Main Sub-Parish",
        },
      ],

      communities: [
        {
          id: "SCC001",
          name: "St Peter SCC",
          subParishId: "SP001",
        },
        {
          id: "SCC002",
          name: "St Paul SCC",
          subParishId: "SP001",
        },
      ],

      financialRecords: [
        {
          id: "F001",
          date: new Date().toISOString().slice(0, 10),
          type: "INCOME",
          category: "10%",
          description: "Sunday 10% contributions",
          amount: 85000,
        },
        {
          id: "F002",
          date: new Date().toISOString().slice(0, 10),
          type: "INCOME",
          category: "Self Reliance",
          description: "Self reliance contributions",
          amount: 45000,
        },
        {
          id: "F003",
          date: new Date().toISOString().slice(0, 10),
          type: "EXPENSE",
          category: "Maintenance",
          description: "Church maintenance",
          amount: 15000,
        },
      ],

      addMember: (member) =>
        set((state) => ({
          members: [...state.members, { ...member, id: `M${Date.now()}` }],
        })),

      updateMember: (id, member) =>
        set((state) => ({
          members: state.members.map((item) =>
            item.id === id ? { ...member, id } : item
          ),
        })),

      deleteMember: (id) =>
        set((state) => ({
          members: state.members.filter((item) => item.id !== id),
        })),

      addFinancialRecord: (record) =>
        set((state) => ({
          financialRecords: [
            ...state.financialRecords,
            { ...record, id: `F${Date.now()}` },
          ],
        })),

      deleteFinancialRecord: (id) =>
        set((state) => ({
          financialRecords: state.financialRecords.filter(
            (item) => item.id !== id
          ),
        })),
    }),
    { name: "st-theresa-parish-demo-data" }
  )
);

