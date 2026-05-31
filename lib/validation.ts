import { z } from "zod";
import { activeProjectStatuses, projectStatuses, projectTypes } from "@/lib/constants";

const validOptionalUrl = z
  .string()
  .trim()
  .refine((value) => !value || /^https?:\/\/[^\s.]+\.[^\s]+/.test(value), {
    message: "Enter a valid URL starting with http:// or https://."
  });

export const signupSchema = z
  .object({
    name: z.string().trim().min(1, "Name is required."),
    email: z.string().trim().email("Enter a valid email address."),
    password: z.string().min(6, "Password should be at least 6 characters."),
    confirmPassword: z.string().min(6, "Confirm your password."),
    terms: z.boolean().refine((value) => value, "Accept the terms to continue.")
  })
  .refine((value) => value.password === value.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords do not match."
  });

export const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address."),
  password: z.string().min(1, "Password is required."),
  remember: z.boolean().optional()
});

export const resetPasswordSchema = z.object({
  email: z.string().trim().email("Enter a valid email address.")
});

export const projectSchema = z.object({
  projectName: z.string().trim().min(1, "Project name is required.").max(90, "Keep project names under 90 characters."),
  projectType: z.enum(projectTypes, { message: "Select a project type." }),
  tagline: z.string().trim().max(140, "Keep the tagline under 140 characters."),
  websiteUrl: validOptionalUrl,
  launchDate: z.string(),
  audience: z.string().trim().max(120, "Keep the audience under 120 characters."),
  status: z.enum(projectStatuses, { message: "Select a project status." }),
  description: z.string().trim().max(700, "Keep the description under 700 characters.")
});

export const createProjectSchema = projectSchema.extend({
  status: z.enum(activeProjectStatuses, {
    message: "Select a project status."
  })
});

export type SignupValues = z.infer<typeof signupSchema>;
export type LoginValues = z.infer<typeof loginSchema>;
export type ResetPasswordValues = z.infer<typeof resetPasswordSchema>;
export type ProjectFormValues = z.infer<typeof projectSchema>;
export type CreateProjectFormValues = z.infer<typeof createProjectSchema>;
