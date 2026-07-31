import { z } from "zod";

export const portfolioProjectSchema = z.object({
  title: z.string().min(1, "Title is required").max(255, "Title must be less than 255 characters"),
  description: z.string().min(1, "Description is required").max(1000, "Description must be less than 1000 characters"),
  category: z.string().min(1, "Category is required"),
  location: z.string().min(1, "Location is required").max(255, "Location must be less than 255 characters"),
  completion_date: z.string().min(1, "Completion date is required"),
  status: z.enum(["draft", "published", "archived"]),
  system_size_kw: z.number().min(0, "System size must be positive").optional(),
  panel_count: z.number().int().min(0, "Panel count must be positive").optional(),
  battery_capacity_kwh: z.number().min(0, "Battery capacity must be positive").optional(),
  project_cost: z.number().min(0, "Project cost must be positive").optional(),
  annual_savings_amount: z.number().min(0, "Annual savings must be positive").optional(),
  payback_period_years: z.number().min(0, "Payback period must be positive").optional(),
  rating: z.number().min(0, "Rating must be positive").max(5, "Rating must be 5 or less").optional(),
  review_count: z.number().int().min(0, "Review count must be positive").optional(),
  main_image_url: z.string().url("Must be a valid URL").optional(),
  before_photos: z.array(z.string().url("Must be a valid URL")).optional(),
  after_photos: z.array(z.string().url("Must be a valid URL")).optional(),
});

export type PortfolioProjectFormData = z.infer<typeof portfolioProjectSchema>;

export const portfolioProjectFormSchema = portfolioProjectSchema.partial({
  system_size_kw: true,
  panel_count: true,
  battery_capacity_kwh: true,
  project_cost: true,
  annual_savings_amount: true,
  payback_period_years: true,
  rating: true,
  review_count: true,
  main_image_url: true,
  before_photos: true,
  after_photos: true,
});
