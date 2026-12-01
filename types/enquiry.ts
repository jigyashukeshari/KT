export interface Enquiry {
  id: string;
  name: string;
  email: string;
  phone: string;
  destination?: string;
  message?: string;
  services?: string[]; // Array of selected services
  status: "new" | "contacted" | "pending" | "cold" | "hot" | "warm";
  date: string;
}
