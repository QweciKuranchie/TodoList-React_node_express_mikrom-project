import { useContext } from "react";
import { MainContext } from "../../context/MainContext";

export const useAuthContext = () => {
  const context = useContext(MainContext);
  if (!context) {
    throw new Error("useAuthContext must be used within an AuthProvider");
  }
  return context;
};
