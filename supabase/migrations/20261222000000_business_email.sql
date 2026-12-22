-- Company contact address shown in Admin > Settings: hr@ -> hello@hypercodeit.com.
-- Only the retired address is replaced, so a value set on purpose is kept.
-- No customer records, auth accounts or tables are touched. Safe to run more than once.
ALTER TABLE public.company_settings
    ALTER COLUMN email SET DEFAULT 'hello@hypercodeit.com';

UPDATE public.company_settings
SET email = 'hello@hypercodeit.com'
WHERE lower(email) = 'hr@hypercodeit.com';
