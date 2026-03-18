-- Migration: Add patient info columns to prescriptions table
ALTER TABLE public.prescriptions 
ADD COLUMN IF NOT EXISTS patient_name TEXT,
ADD COLUMN IF NOT EXISTS patient_age INTEGER,
ADD COLUMN IF NOT EXISTS patient_blood_group TEXT,
ADD COLUMN IF NOT EXISTS patient_weight DECIMAL;

-- Optional: Update RLS if needed (usually not required if user_id is already used)
