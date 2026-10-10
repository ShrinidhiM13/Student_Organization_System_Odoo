import { FundraiserCampaign } from "@/types";

export const MOCK_FUNDRAISERS: FundraiserCampaign[] = [
  {
    id: "fund-bakesale",
    title: "Harvest Festival Charity Bake Sale",
    description: "Annual bake sale raising funds for student emergency textbook grants. Fresh homemade baked goods made by volunteers.",
    targetAmount: 1500,
    raisedAmount: 1280,
    status: "ACTIVE",
    tasks: [
      {
        id: "tsk-01",
        title: "Bake 4 dozen vegan chocolate brownies",
        assignedToName: "Marcus Thorne",
        dueDate: "2026-10-17",
        status: "IN_PROGRESS",
      },
      {
        id: "tsk-02",
        title: "Acquire biodegradable packaging & napkins",
        assignedToName: "Sarah Miller",
        dueDate: "2026-10-16",
        status: "DONE",
      },
      {
        id: "tsk-03",
        title: "Reserve folding tables & canopy from Student Union",
        assignedToName: "Liam O'Connor",
        dueDate: "2026-10-15",
        status: "DONE",
      },
      {
        id: "tsk-04",
        title: "Setup cashless QR code pay terminals at booth",
        assignedToName: "Devon Vance",
        dueDate: "2026-10-18",
        status: "TODO",
      },
    ],
  },
  {
    id: "fund-equipment",
    title: "Campus Media & Camera Gear Drive",
    description: "Crowdfunding high-definition mirrorless camera and microphones for student event documentation.",
    targetAmount: 2200,
    raisedAmount: 2200,
    status: "COMPLETED",
    tasks: [
      {
        id: "tsk-05",
        title: "Compare supplier warranty terms (B&H vs Adorama)",
        assignedToName: "Elena Rostova",
        dueDate: "2026-09-20",
        status: "DONE",
      },
    ],
  },
];
