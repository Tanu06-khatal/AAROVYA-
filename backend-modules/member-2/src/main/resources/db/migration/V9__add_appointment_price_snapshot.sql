
-- ==============================================
-- AAROVYA MEMBER 2
-- V9: Appointment Price Snapshot
-- ==============================================


-- 1. Add appointment price snapshot

ALTER TABLE appointments
ADD COLUMN price_at_booking NUMERIC(12, 2);


-- 2. Prevent migration if historical appointments exist
-- Historical prices must not be guessed.

DO $$
BEGIN

    IF EXISTS (
        SELECT 1
        FROM appointments
        WHERE price_at_booking IS NULL
    ) THEN

        RAISE EXCEPTION
            'Existing appointments require verified historical price migration';

    END IF;

END;
$$;


-- 3. Make price mandatory

ALTER TABLE appointments
ALTER COLUMN price_at_booking SET NOT NULL;


-- 4. Prevent negative consultation fees

ALTER TABLE appointments
ADD CONSTRAINT chk_appointments_price_at_booking
CHECK (price_at_booking >= 0);


-- 5. Protect original booking price

CREATE OR REPLACE FUNCTION
prevent_appointment_price_change()

RETURNS TRIGGER

LANGUAGE plpgsql

AS $$
BEGIN

    IF NEW.price_at_booking
        IS DISTINCT FROM OLD.price_at_booking THEN

        RAISE EXCEPTION
            'Appointment booking price cannot be modified'
            USING ERRCODE = '23514';

    END IF;

    RETURN NEW;

END;
$$;


-- 6. Create price immutability trigger

CREATE TRIGGER trg_appointment_price_immutable

BEFORE UPDATE ON appointments

FOR EACH ROW

EXECUTE FUNCTION prevent_appointment_price_change();


-- 7. Document column

COMMENT ON COLUMN appointments.price_at_booking
IS 'Immutable consultation fee captured at appointment booking';
