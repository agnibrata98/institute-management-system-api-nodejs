
export interface UserInterface {
  name: string;
  email: string;
  phone: string;
  address: string;
  password: string;
  //   role: Types.ObjectId; // reference to Role
  role: "student" | "admin" | "teacher";
  isVerified: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}
