// src/validations/validationSchema.js
import Joi from "joi";

// ---------------- COMMON FIELD VALIDATIONS ---------------- //
const nameSchema = Joi.string().min(3).max(50).required().messages({
  "string.empty": "Name is required",
  "string.min": "Name must be at least 3 characters",
  "string.max": "Name must be less than 50 characters",
});

const emailSchema = Joi.string()
  .email()
  .pattern(/^[a-zA-Z0-9._%+-]+@gmail\.com$/)   // ✅ Gmail only
  .required()
  .messages({
    "string.empty": "Email is required",
    "string.email": "Invalid email format",
    "string.pattern.base": "Only Gmail addresses are allowed",
  });


const passwordSchema = Joi.string().min(6).required().messages({
  "string.empty": "Password is required",
  "string.min": "Password must be at least 6 characters",
});

// ---------------- AUTH SCHEMAS ---------------- //
export const forgotPasswordSchema = Joi.object({
  email: emailSchema,
  newPassword: passwordSchema,
});

export const resetPasswordSchema = Joi.object({
  email: emailSchema,
  currentPassword: passwordSchema,
  newPassword: passwordSchema,
});

export const signupSchema = Joi.object({
  name: nameSchema,
  email: emailSchema,
  password: passwordSchema,
  confirmPassword: Joi.string()
    .valid(Joi.ref("password"))
    .required()
    .messages({
      "any.only": "Passwords do not match",
      "string.empty": "Confirm password is required",
    }),
  role: Joi.string().valid("admin", "sub-admin", "user").default("user"),
});

export const loginSchema = Joi.object({
  email: emailSchema,
  password: passwordSchema,
});

// ---------------- CATEGORY SCHEMA ---------------- //
export const categorySchema = Joi.object({
  categories_name: Joi.string().min(3).max(50).required().messages({
    "string.empty": "Category name is required",
    "string.min": "Category name must be at least 3 characters",
    "string.max": "Category name must be less than 50 characters",
  }),
  categories_image: Joi.string().allow(null, "").messages({
    "string.base": "Category image must be a string (filename)",
  }),
});

// ---------------- PRODUCT SCHEMA ---------------- //
export const productSchema = Joi.object({
  products_name: Joi.string().min(3).max(100).required().messages({
    "string.empty": "Product name is required",
    "string.min": "Product name must be at least 3 characters",
    "string.max": "Product name must be less than 100 characters",
  }),
  products_image: Joi.string().required().messages({
    "string.empty": "Product image is required",
  }),
  price: Joi.number().positive().required().messages({
    "number.base": "Price must be a number",
    "number.positive": "Price must be greater than zero",
    "any.required": "Price is required",
  }),
  colors: Joi.alternatives()
    .try(
      Joi.string(),
      Joi.array().items(Joi.string().min(1))
    )
    .required()
    .messages({
      "any.required": "At least one color is required",
    }),
  tags: Joi.alternatives()
    .try(
      Joi.string().allow(""),
      Joi.array().items(Joi.string().min(1))
    )
    .optional(),
  category_id: Joi.number().integer().required().messages({
    "number.base": "Category ID must be a number",
    "any.required": "Category ID is required",
  }),
  created_by: Joi.number().integer().required().messages({
    "number.base": "Created by must be a valid user ID",
    "any.required": "Created by is required",
  }),
});
