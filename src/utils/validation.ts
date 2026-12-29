import { z } from 'zod'

export const fullNameSchema = z
  .string()
  .trim()
  .min(2, 'Enter your full name')
  .regex(/^[\p{L}]+(?:[ '\u2019-][\p{L}]+)*$/u, 'Use letters only in your full name')

export const gmailEmailSchema = z
  .string()
  .trim()
  .email('Enter a valid email')
  .refine((email) => email.toLowerCase().endsWith('@gmail.com'), 'Use a @gmail.com email address')

export const phoneSchema = z
  .string()
  .trim()
  .regex(/^\d{10}$/, 'Phone number must be exactly 10 digits')

export const strongPasswordSchema = z
  .string()
  .min(8, 'Use at least 8 characters')
  .regex(/\p{L}/u, 'Include at least one letter')
  .regex(/\p{N}/u, 'Include at least one number')
  .regex(/[\p{P}\p{S}]/u, 'Include at least one symbol')
