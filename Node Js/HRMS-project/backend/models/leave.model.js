export const LEAVE_COLLECTION = "leaves";

export const leaveSchema = {
  userId: null,
  userName: "",
  startDate: "",
  endDate: "",
  type: "",
  reason: "",
  status: "pending",
  createdAt: new Date(),
};
