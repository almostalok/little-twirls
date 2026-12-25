import { create } from "zustand";
export const money = (n: number) => "₹" + n.toLocaleString("en-IN");
export const sizes = ["Petite", "Classic", "Signature", "Grand"],
  counts = [3, 5, 7, 12];
export const colors = ["Pink", "Lilac", "Peach", "Cherry"],
  papers = ["Blush", "Ivory", "Lavender"],
  bows = ["Cherry", "Rose", "Cream"];
