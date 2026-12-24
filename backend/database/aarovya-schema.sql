--
-- PostgreSQL database dump
--

\restrict WLDXuLmOa4kH3ETJ7FDvWzGpxqJqws6mun30pfNg6IOYJyUqVI2l5Pm1GznNa7u

-- Dumped from database version 17.12
-- Dumped by pg_dump version 17.12

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- Name: btree_gist; Type: EXTENSION; Schema: -; Owner: -
--

CREATE EXTENSION IF NOT EXISTS btree_gist WITH SCHEMA public;


--
-- Name: EXTENSION btree_gist; Type: COMMENT; Schema: -; Owner: -
--

COMMENT ON EXTENSION btree_gist IS 'support for indexing common datatypes in GiST';


--
-- Name: prevent_appointment_price_change(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.prevent_appointment_price_change() RETURNS trigger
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


--
-- Name: prevent_audit_log_modification(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.prevent_audit_log_modification() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
BEGIN
    RAISE EXCEPTION
        'Audit logs are append-only. Existing records cannot be modified or deleted.';
END;
$$;


--
-- Name: prevent_consent_event_modification(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.prevent_consent_event_modification() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
BEGIN
    RAISE EXCEPTION
        'Consent events are append-only. Existing events cannot be modified or deleted.';
END;
$$;


--
-- Name: prevent_patient_history_modification(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.prevent_patient_history_modification() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
BEGIN
    RAISE EXCEPTION
        'Patient history is append-only. Existing entries cannot be modified or deleted.';
END;
$$;


--
-- Name: prevent_payment_deletion(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.prevent_payment_deletion() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
BEGIN

    RAISE EXCEPTION
        'Payment history cannot be deleted'
        USING ERRCODE = '23514';

    RETURN OLD;

END;
$$;


--
-- Name: prevent_record_version_content_update(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.prevent_record_version_content_update() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
BEGIN
    IF (NEW.record_version_id, NEW.record_id, NEW.version_number, NEW.file_name, NEW.storage_key,
        NEW.file_type, NEW.file_size, NEW.checksum, NEW.created_by, NEW.created_at)
        IS DISTINCT FROM
       (OLD.record_version_id, OLD.record_id, OLD.version_number, OLD.file_name, OLD.storage_key,
        OLD.file_type, OLD.file_size, OLD.checksum, OLD.created_by, OLD.created_at) THEN
        RAISE EXCEPTION 'Record version content is immutable' USING ERRCODE = '23514';
    END IF;
    RETURN NEW;
END;
$$;


--
-- Name: protect_finalized_clinical_note(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.protect_finalized_clinical_note() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
BEGIN

    IF OLD.status = 'FINALIZED' THEN

        RAISE EXCEPTION
            'Finalized clinical notes cannot be modified or deleted'
            USING ERRCODE = '23514';

    END IF;

    IF TG_OP = 'DELETE' THEN
        RETURN OLD;
    END IF;

    RETURN NEW;

END;
$$;


--
-- Name: protect_issued_prescription(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.protect_issued_prescription() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
BEGIN

    IF OLD.status = 'ISSUED' THEN

        RAISE EXCEPTION
            'Issued prescriptions cannot be modified or deleted'
            USING ERRCODE = '23514';

    END IF;

    IF TG_OP = 'DELETE' THEN
        RETURN OLD;
    END IF;

    RETURN NEW;

END;
$$;


--
-- Name: protect_issued_prescription_item(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.protect_issued_prescription_item() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
DECLARE

    prescription_status VARCHAR(20);

BEGIN

    IF TG_OP IN ('UPDATE', 'DELETE') THEN

        SELECT status
        INTO prescription_status
        FROM prescriptions
        WHERE prescription_id = OLD.prescription_id
        FOR UPDATE;

        IF prescription_status = 'ISSUED' THEN

            RAISE EXCEPTION
                'Issued prescription items cannot be modified or deleted'
                USING ERRCODE = '23514';

        END IF;

    END IF;

    IF TG_OP IN ('INSERT', 'UPDATE') THEN

        SELECT status
        INTO prescription_status
        FROM prescriptions
        WHERE prescription_id = NEW.prescription_id
        FOR UPDATE;

        IF prescription_status = 'ISSUED' THEN

            RAISE EXCEPTION
                'Items cannot be added to an issued prescription'
                USING ERRCODE = '23514';

        END IF;

    END IF;

    IF TG_OP = 'DELETE' THEN
        RETURN OLD;
    END IF;

    RETURN NEW;

END;
$$;


--
-- Name: protect_lab_booking_price(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.protect_lab_booking_price() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
BEGIN

    IF NEW.price_at_booking
        IS DISTINCT FROM OLD.price_at_booking THEN

        RAISE EXCEPTION
            'Original booking price cannot be modified'
            USING ERRCODE = '23514';

    END IF;

    IF NEW.test_id IS DISTINCT FROM OLD.test_id THEN

        RAISE EXCEPTION
            'Booked laboratory test cannot be modified'
            USING ERRCODE = '23514';

    END IF;

    RETURN NEW;

END;
$$;


--
-- Name: protect_lab_result(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.protect_lab_result() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
BEGIN

    IF TG_OP = 'INSERT' THEN

        IF NEW.status <> 'DRAFT' THEN

            RAISE EXCEPTION
                'New laboratory results must start as DRAFT'
                USING ERRCODE = '23514';

        END IF;

        RETURN NEW;

    END IF;


    IF TG_OP = 'DELETE' THEN

        IF OLD.status <> 'DRAFT' THEN

            RAISE EXCEPTION
                'Validated or published results cannot be deleted'
                USING ERRCODE = '23514';

        END IF;

        RETURN OLD;

    END IF;


    IF NEW.result_id IS DISTINCT FROM OLD.result_id
        OR NEW.booking_id IS DISTINCT FROM OLD.booking_id
        OR NEW.created_by IS DISTINCT FROM OLD.created_by
        OR NEW.created_at IS DISTINCT FROM OLD.created_at
        OR NEW.previous_result_id
            IS DISTINCT FROM OLD.previous_result_id THEN

        RAISE EXCEPTION
            'Laboratory result identity cannot be modified'
            USING ERRCODE = '23514';

    END IF;


    IF OLD.status = 'DRAFT'
        AND NEW.status NOT IN ('DRAFT', 'VALIDATED') THEN

        RAISE EXCEPTION
            'Draft results must be validated before publication'
            USING ERRCODE = '23514';

    END IF;


    IF OLD.status = 'VALIDATED' THEN

        IF NEW.status NOT IN ('VALIDATED', 'PUBLISHED')
            OR NEW.result_data IS DISTINCT FROM OLD.result_data
            OR NEW.validated_by IS DISTINCT FROM OLD.validated_by
            OR NEW.validated_at IS DISTINCT FROM OLD.validated_at THEN

            RAISE EXCEPTION
                'Validated laboratory result content cannot be modified'
                USING ERRCODE = '23514';

        END IF;

    END IF;


    IF OLD.status = 'PUBLISHED' THEN

        IF NEW.status <> 'AMENDED'
            OR NEW.result_data IS DISTINCT FROM OLD.result_data
            OR NEW.record_version_id
                IS DISTINCT FROM OLD.record_version_id
            OR NEW.validated_by IS DISTINCT FROM OLD.validated_by
            OR NEW.validated_at IS DISTINCT FROM OLD.validated_at
            OR NEW.published_at IS DISTINCT FROM OLD.published_at THEN

            RAISE EXCEPTION
                'Published laboratory results cannot be modified'
                USING ERRCODE = '23514';

        END IF;

    END IF;


    IF OLD.status = 'AMENDED' THEN

        RAISE EXCEPTION
            'Historical laboratory results cannot be modified'
            USING ERRCODE = '23514';

    END IF;


    RETURN NEW;

END;
$$;


--
-- Name: protect_payment_data(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.protect_payment_data() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
BEGIN

    IF NEW.payment_id IS DISTINCT FROM OLD.payment_id
       OR NEW.payer_id IS DISTINCT FROM OLD.payer_id
       OR NEW.appointment_id IS DISTINCT FROM OLD.appointment_id
       OR NEW.booking_id IS DISTINCT FROM OLD.booking_id
       OR NEW.amount IS DISTINCT FROM OLD.amount
       OR NEW.currency IS DISTINCT FROM OLD.currency
       OR NEW.idempotency_key IS DISTINCT FROM OLD.idempotency_key
       OR NEW.created_at IS DISTINCT FROM OLD.created_at
    THEN

        RAISE EXCEPTION
            'Payment identity and financial data cannot be modified'
            USING ERRCODE = '23514';

    END IF;


    -- Provider reference can be assigned once

    IF OLD.provider_reference IS NOT NULL
       AND NEW.provider_reference
           IS DISTINCT FROM OLD.provider_reference
    THEN

        RAISE EXCEPTION
            'Existing provider reference cannot be modified'
            USING ERRCODE = '23514';

    END IF;


    -- Protect successful payment status

    IF OLD.status = 'SUCCESS'
       AND NEW.status NOT IN ('SUCCESS', 'REFUNDED')
    THEN

        RAISE EXCEPTION
            'Invalid successful payment status transition'
            USING ERRCODE = '23514';

    END IF;


    -- Refunded payments cannot return to another status

    IF OLD.status = 'REFUNDED'
       AND NEW.status <> 'REFUNDED'
    THEN

        RAISE EXCEPTION
            'Refunded payment status cannot be changed'
            USING ERRCODE = '23514';

    END IF;


    -- Update modification timestamp

    NEW.updated_at = GREATEST(
        CURRENT_TIMESTAMP,
        OLD.updated_at,
        OLD.created_at
    );

    RETURN NEW;

END;
$$;


--
-- Name: protect_payment_gateway_identifiers(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.protect_payment_gateway_identifiers() RETURNS trigger
    LANGUAGE plpgsql
    AS $$

BEGIN

    IF OLD.provider IS NOT NULL

        AND NEW.provider IS DISTINCT FROM OLD.provider

    THEN

        RAISE EXCEPTION
            'Payment provider cannot be changed';

    END IF;


    IF OLD.provider_order_id IS NOT NULL

        AND NEW.provider_order_id
            IS DISTINCT FROM OLD.provider_order_id

    THEN

        RAISE EXCEPTION
            'Provider order ID cannot be changed';

    END IF;


    RETURN NEW;

END;

$$;


--
-- Name: validate_prescription_issuance(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.validate_prescription_issuance() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
BEGIN

    IF NEW.status = 'ISSUED' THEN

        IF NOT EXISTS (

            SELECT 1
            FROM "prescriptionItems"
            WHERE prescription_id = NEW.prescription_id

        ) THEN

            RAISE EXCEPTION
                'A prescription must contain at least one medicine'
                USING ERRCODE = '23514';

        END IF;

    END IF;

    RETURN NEW;

END;
$$;


SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: aiConversations; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public."aiConversations" (
    conversation_id bigint NOT NULL,
    patient_id bigint NOT NULL,
    created_by bigint NOT NULL,
    title character varying(200) NOT NULL,
    language character varying(10) NOT NULL,
    status character varying(20) NOT NULL,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT "aiConversations_language_check" CHECK (((language)::text = ANY ((ARRAY['en'::character varying, 'hi'::character varying, 'mr'::character varying])::text[]))),
    CONSTRAINT "aiConversations_status_check" CHECK (((status)::text = ANY ((ARRAY['ACTIVE'::character varying, 'ARCHIVED'::character varying])::text[])))
);


--
-- Name: aiConversations_conversation_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

ALTER TABLE public."aiConversations" ALTER COLUMN conversation_id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public."aiConversations_conversation_id_seq"
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: aiJobs; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public."aiJobs" (
    job_id bigint NOT NULL,
    record_version_id bigint NOT NULL,
    requested_by bigint NOT NULL,
    task_type character varying(50) NOT NULL,
    status character varying(20) NOT NULL,
    error_code character varying(50),
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    completed_at timestamp with time zone,
    CONSTRAINT "aiJobs_status_check" CHECK (((status)::text = ANY ((ARRAY['QUEUED'::character varying, 'RUNNING'::character varying, 'COMPLETED'::character varying, 'FAILED'::character varying, 'CANCELLED'::character varying])::text[]))),
    CONSTRAINT "aiJobs_task_type_check" CHECK (((task_type)::text = ANY ((ARRAY['OCR'::character varying, 'EXTRACT'::character varying, 'SUMMARY'::character varying])::text[]))),
    CONSTRAINT ai_jobs_completion_check CHECK (((((status)::text = ANY ((ARRAY['QUEUED'::character varying, 'RUNNING'::character varying])::text[])) AND (completed_at IS NULL)) OR (((status)::text = ANY ((ARRAY['COMPLETED'::character varying, 'FAILED'::character varying, 'CANCELLED'::character varying])::text[])) AND (completed_at IS NOT NULL) AND (completed_at >= created_at))))
);


--
-- Name: aiJobs_job_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

ALTER TABLE public."aiJobs" ALTER COLUMN job_id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public."aiJobs_job_id_seq"
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: appointments; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.appointments (
    appointment_id bigint NOT NULL,
    patient_id bigint NOT NULL,
    availability_id bigint NOT NULL,
    reason text,
    status character varying(20) DEFAULT 'REQUESTED'::character varying NOT NULL,
    version integer DEFAULT 0 NOT NULL,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    price_at_booking numeric(12,2) NOT NULL,
    CONSTRAINT chk_appointment_status CHECK (((status)::text = ANY ((ARRAY['REQUESTED'::character varying, 'CONFIRMED'::character varying, 'CANCELLED'::character varying, 'COMPLETED'::character varying, 'NO_SHOW'::character varying])::text[]))),
    CONSTRAINT chk_appointment_version CHECK ((version >= 0)),
    CONSTRAINT chk_appointments_price_at_booking CHECK ((price_at_booking >= (0)::numeric))
);


--
-- Name: COLUMN appointments.price_at_booking; Type: COMMENT; Schema: public; Owner: -
--

COMMENT ON COLUMN public.appointments.price_at_booking IS 'Immutable consultation fee captured at appointment booking';


--
-- Name: appointments_appointment_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

ALTER TABLE public.appointments ALTER COLUMN appointment_id ADD GENERATED BY DEFAULT AS IDENTITY (
    SEQUENCE NAME public.appointments_appointment_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: auditLogs; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public."auditLogs" (
    audit_id bigint NOT NULL,
    actor_id bigint,
    patient_id bigint,
    resource_type character varying(50) NOT NULL,
    resource_id bigint,
    action character varying(50) NOT NULL,
    outcome character varying(20) NOT NULL,
    reason text,
    request_id character varying(100) NOT NULL,
    ip_address inet,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT chk_audit_logs_outcome CHECK (((outcome)::text = ANY ((ARRAY['SUCCESS'::character varying, 'DENIED'::character varying])::text[])))
);


--
-- Name: auditLogs_audit_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

ALTER TABLE public."auditLogs" ALTER COLUMN audit_id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public."auditLogs_audit_id_seq"
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: authFactors; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public."authFactors" (
    factor_id bigint NOT NULL,
    user_id bigint NOT NULL,
    factor_type character varying(30) NOT NULL,
    secret_encrypted text,
    challenge_hash text,
    expires_at timestamp with time zone,
    verified_at timestamp with time zone,
    status character varying(20) DEFAULT 'PENDING'::character varying NOT NULL,
    failed_attempts integer DEFAULT 0 NOT NULL,
    CONSTRAINT chk_auth_factors_consumed_challenge CHECK ((((status)::text <> ALL ((ARRAY['VERIFIED'::character varying, 'USED'::character varying, 'REVOKED'::character varying, 'LOCKED'::character varying])::text[])) OR (challenge_hash IS NULL))),
    CONSTRAINT chk_auth_factors_failed_attempts CHECK (((failed_attempts >= 0) AND (failed_attempts <= 5))),
    CONSTRAINT chk_auth_factors_pending CHECK ((((status)::text <> 'PENDING'::text) OR ((challenge_hash IS NOT NULL) AND (expires_at IS NOT NULL)))),
    CONSTRAINT chk_auth_factors_status CHECK (((status)::text = ANY ((ARRAY['PENDING'::character varying, 'VERIFIED'::character varying, 'USED'::character varying, 'REVOKED'::character varying, 'LOCKED'::character varying])::text[]))),
    CONSTRAINT chk_auth_factors_type CHECK (((factor_type)::text = ANY ((ARRAY['EMAIL_OTP'::character varying, 'MFA_SETUP'::character varying, 'MFA_LOGIN'::character varying, 'PASSWORD_RESET'::character varying, 'EMAIL_VERIFICATION'::character varying])::text[]))),
    CONSTRAINT chk_auth_factors_verification CHECK ((((status)::text <> ALL ((ARRAY['VERIFIED'::character varying, 'USED'::character varying])::text[])) OR (verified_at IS NOT NULL)))
);


--
-- Name: authFactors_factor_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

ALTER TABLE public."authFactors" ALTER COLUMN factor_id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public."authFactors_factor_id_seq"
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: authSessions; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public."authSessions" (
    session_id bigint NOT NULL,
    user_id bigint NOT NULL,
    token_hash character varying(255) NOT NULL,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    expires_at timestamp with time zone NOT NULL,
    revoked_at timestamp with time zone,
    mfa_verified_at timestamp with time zone,
    CONSTRAINT chk_auth_sessions_expiration CHECK ((expires_at > created_at)),
    CONSTRAINT chk_auth_sessions_revocation CHECK (((revoked_at IS NULL) OR (revoked_at >= created_at)))
);


--
-- Name: authSessions_session_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

ALTER TABLE public."authSessions" ALTER COLUMN session_id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public."authSessions_session_id_seq"
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: clinicalNotes; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public."clinicalNotes" (
    note_id bigint NOT NULL,
    consultation_id bigint NOT NULL,
    doctor_id bigint NOT NULL,
    previous_note_id bigint,
    notes text NOT NULL,
    status character varying(20) DEFAULT 'DRAFT'::character varying NOT NULL,
    finalized_at timestamp with time zone,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT chk_clinical_note_content CHECK ((length(TRIM(BOTH FROM notes)) > 0)),
    CONSTRAINT chk_clinical_note_finalized CHECK (((((status)::text = 'DRAFT'::text) AND (finalized_at IS NULL)) OR (((status)::text = 'FINALIZED'::text) AND (finalized_at IS NOT NULL)))),
    CONSTRAINT chk_clinical_note_previous CHECK (((previous_note_id IS NULL) OR (previous_note_id <> note_id))),
    CONSTRAINT chk_clinical_note_status CHECK (((status)::text = ANY ((ARRAY['DRAFT'::character varying, 'FINALIZED'::character varying])::text[]))),
    CONSTRAINT chk_clinical_note_time CHECK (((finalized_at IS NULL) OR (finalized_at >= created_at)))
);


--
-- Name: clinicalNotes_note_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

ALTER TABLE public."clinicalNotes" ALTER COLUMN note_id ADD GENERATED BY DEFAULT AS IDENTITY (
    SEQUENCE NAME public."clinicalNotes_note_id_seq"
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: complaints; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.complaints (
    complaint_id bigint NOT NULL,
    user_id bigint NOT NULL,
    subject character varying(200) NOT NULL,
    description text NOT NULL,
    status character varying(20) NOT NULL,
    resolved_by bigint,
    resolution text,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    resolved_at timestamp with time zone,
    CONSTRAINT complaints_resolution_check CHECK (((((status)::text = ANY ((ARRAY['OPEN'::character varying, 'IN_PROGRESS'::character varying])::text[])) AND (resolved_by IS NULL) AND (resolution IS NULL) AND (resolved_at IS NULL)) OR (((status)::text = 'RESOLVED'::text) AND (resolved_by IS NOT NULL) AND (resolution IS NOT NULL) AND (resolved_at IS NOT NULL) AND (resolved_at >= created_at)))),
    CONSTRAINT complaints_status_check CHECK (((status)::text = ANY ((ARRAY['OPEN'::character varying, 'IN_PROGRESS'::character varying, 'RESOLVED'::character varying])::text[])))
);


--
-- Name: complaints_complaint_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

ALTER TABLE public.complaints ALTER COLUMN complaint_id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.complaints_complaint_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: consentEvents; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public."consentEvents" (
    consent_event_id bigint NOT NULL,
    consent_id bigint NOT NULL,
    actor_id bigint NOT NULL,
    action character varying(30) NOT NULL,
    reason text,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT chk_consent_events_action CHECK (((action)::text = ANY ((ARRAY['GRANTED'::character varying, 'REVOKED'::character varying])::text[])))
);


--
-- Name: consentEvents_consent_event_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

ALTER TABLE public."consentEvents" ALTER COLUMN consent_event_id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public."consentEvents_consent_event_id_seq"
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: consents; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.consents (
    consent_id bigint NOT NULL,
    patient_id bigint NOT NULL,
    record_id bigint NOT NULL,
    recipient_id bigint NOT NULL,
    granted_by bigint NOT NULL,
    purpose character varying(300) NOT NULL,
    permissions jsonb NOT NULL,
    status character varying(20) DEFAULT 'ACTIVE'::character varying NOT NULL,
    granted_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    expires_at timestamp with time zone NOT NULL,
    revoked_at timestamp with time zone,
    revoked_reason text,
    CONSTRAINT chk_consents_expiration CHECK ((expires_at > granted_at)),
    CONSTRAINT chk_consents_permissions CHECK (((jsonb_typeof(permissions) = 'array'::text) AND (permissions <> '[]'::jsonb) AND (permissions <@ '["VIEW_RECORD", "DOWNLOAD_RECORD"]'::jsonb))),
    CONSTRAINT chk_consents_record_id CHECK ((record_id > 0)),
    CONSTRAINT chk_consents_revocation CHECK (((((status)::text = 'ACTIVE'::text) AND (revoked_at IS NULL) AND (revoked_reason IS NULL)) OR (((status)::text = 'REVOKED'::text) AND (revoked_at IS NOT NULL)))),
    CONSTRAINT chk_consents_revocation_time CHECK (((revoked_at IS NULL) OR (revoked_at >= granted_at))),
    CONSTRAINT chk_consents_status CHECK (((status)::text = ANY ((ARRAY['ACTIVE'::character varying, 'REVOKED'::character varying])::text[])))
);


--
-- Name: consents_consent_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

ALTER TABLE public.consents ALTER COLUMN consent_id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.consents_consent_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: consultationMessages; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public."consultationMessages" (
    message_id bigint NOT NULL,
    consultation_id bigint NOT NULL,
    sender_id bigint NOT NULL,
    message text NOT NULL,
    sent_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT chk_consultation_message CHECK ((length(TRIM(BOTH FROM message)) > 0))
);


--
-- Name: consultationMessages_message_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

ALTER TABLE public."consultationMessages" ALTER COLUMN message_id ADD GENERATED BY DEFAULT AS IDENTITY (
    SEQUENCE NAME public."consultationMessages_message_id_seq"
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: consultations; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.consultations (
    consultation_id bigint NOT NULL,
    appointment_id bigint NOT NULL,
    status character varying(20) DEFAULT 'OPEN'::character varying NOT NULL,
    started_at timestamp with time zone,
    completed_at timestamp with time zone,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT chk_consultation_completion CHECK ((((status)::text <> 'COMPLETED'::text) OR (completed_at IS NOT NULL))),
    CONSTRAINT chk_consultation_status CHECK (((status)::text = ANY ((ARRAY['OPEN'::character varying, 'COMPLETED'::character varying, 'CANCELLED'::character varying])::text[]))),
    CONSTRAINT chk_consultation_time CHECK (((completed_at IS NULL) OR ((started_at IS NOT NULL) AND (completed_at >= started_at))))
);


--
-- Name: consultations_consultation_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

ALTER TABLE public.consultations ALTER COLUMN consultation_id ADD GENERATED BY DEFAULT AS IDENTITY (
    SEQUENCE NAME public.consultations_consultation_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: delegations; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.delegations (
    delegation_id bigint NOT NULL,
    patient_id bigint NOT NULL,
    delegate_id bigint NOT NULL,
    permissions jsonb NOT NULL,
    valid_from timestamp with time zone NOT NULL,
    expires_at timestamp with time zone NOT NULL,
    revoked_at timestamp with time zone,
    created_by bigint NOT NULL,
    status character varying(20) DEFAULT 'ACTIVE'::character varying NOT NULL,
    CONSTRAINT chk_delegations_permissions CHECK (((jsonb_typeof(permissions) = 'array'::text) AND (permissions <> '[]'::jsonb) AND (permissions <@ '["VIEW_PROFILE", "VIEW_HISTORY", "ADD_HISTORY", "VIEW_EMERGENCY_CONTACTS", "MANAGE_EMERGENCY_CONTACTS"]'::jsonb))),
    CONSTRAINT chk_delegations_revocation CHECK (((((status)::text = 'ACTIVE'::text) AND (revoked_at IS NULL)) OR (((status)::text = 'REVOKED'::text) AND (revoked_at IS NOT NULL)))),
    CONSTRAINT chk_delegations_status CHECK (((status)::text = ANY ((ARRAY['ACTIVE'::character varying, 'REVOKED'::character varying])::text[]))),
    CONSTRAINT chk_delegations_validity CHECK ((expires_at > valid_from))
);


--
-- Name: delegations_delegation_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

ALTER TABLE public.delegations ALTER COLUMN delegation_id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.delegations_delegation_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: doctorAvailability; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public."doctorAvailability" (
    availability_id bigint NOT NULL,
    doctor_id bigint NOT NULL,
    start_time timestamp with time zone NOT NULL,
    end_time timestamp with time zone NOT NULL,
    consultation_mode character varying(30) NOT NULL,
    status character varying(20) DEFAULT 'AVAILABLE'::character varying NOT NULL,
    CONSTRAINT chk_availability_status CHECK (((status)::text = ANY ((ARRAY['AVAILABLE'::character varying, 'BOOKED'::character varying, 'CANCELLED'::character varying])::text[]))),
    CONSTRAINT chk_availability_time CHECK ((end_time > start_time)),
    CONSTRAINT chk_consultation_mode CHECK (((consultation_mode)::text = ANY ((ARRAY['ONLINE'::character varying, 'IN_PERSON'::character varying])::text[])))
);


--
-- Name: doctorAvailability_availability_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

ALTER TABLE public."doctorAvailability" ALTER COLUMN availability_id ADD GENERATED BY DEFAULT AS IDENTITY (
    SEQUENCE NAME public."doctorAvailability_availability_id_seq"
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: doctorProfiles; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public."doctorProfiles" (
    doctor_id bigint NOT NULL,
    user_id bigint NOT NULL,
    specialization character varying(100) NOT NULL,
    qualification character varying(200) NOT NULL,
    registration_number character varying(100) NOT NULL,
    experience_years integer DEFAULT 0 NOT NULL,
    consultation_fee numeric(12,2) DEFAULT 0.00 NOT NULL,
    verification_status character varying(20) DEFAULT 'PENDING'::character varying NOT NULL,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT chk_doctor_consultation_fee CHECK ((consultation_fee >= (0)::numeric)),
    CONSTRAINT chk_doctor_experience CHECK ((experience_years >= 0)),
    CONSTRAINT chk_doctor_verification_status CHECK (((verification_status)::text = ANY ((ARRAY['PENDING'::character varying, 'APPROVED'::character varying, 'REJECTED'::character varying])::text[])))
);


--
-- Name: doctorProfiles_doctor_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

ALTER TABLE public."doctorProfiles" ALTER COLUMN doctor_id ADD GENERATED BY DEFAULT AS IDENTITY (
    SEQUENCE NAME public."doctorProfiles_doctor_id_seq"
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: doseReports; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public."doseReports" (
    dose_report_id bigint NOT NULL,
    schedule_id bigint NOT NULL,
    scheduled_at timestamp with time zone NOT NULL,
    reported_by bigint NOT NULL,
    dose_status character varying(20) NOT NULL,
    reported_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    notes text,
    CONSTRAINT chk_dose_report_status CHECK (((dose_status)::text = ANY ((ARRAY['TAKEN'::character varying, 'MISSED'::character varying, 'SKIPPED'::character varying])::text[])))
);


--
-- Name: doseReports_dose_report_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

ALTER TABLE public."doseReports" ALTER COLUMN dose_report_id ADD GENERATED BY DEFAULT AS IDENTITY (
    SEQUENCE NAME public."doseReports_dose_report_id_seq"
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: emergencyAccessGrants; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public."emergencyAccessGrants" (
    grant_id bigint NOT NULL,
    request_id bigint NOT NULL,
    valid_from timestamp with time zone NOT NULL,
    expires_at timestamp with time zone NOT NULL,
    revoked_at timestamp with time zone,
    reviewed_by bigint,
    reviewed_at timestamp with time zone,
    review_outcome character varying(30),
    CONSTRAINT emergency_grant_expiry_check CHECK ((expires_at > valid_from)),
    CONSTRAINT emergency_grant_review_check CHECK ((((reviewed_by IS NULL) AND (reviewed_at IS NULL) AND (review_outcome IS NULL)) OR ((reviewed_by IS NOT NULL) AND (reviewed_at IS NOT NULL) AND (review_outcome IS NOT NULL) AND (reviewed_at >= valid_from) AND (btrim((review_outcome)::text) <> ''::text)))),
    CONSTRAINT emergency_grant_revocation_check CHECK (((revoked_at IS NULL) OR (revoked_at >= valid_from)))
);


--
-- Name: emergencyAccessGrants_grant_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

ALTER TABLE public."emergencyAccessGrants" ALTER COLUMN grant_id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public."emergencyAccessGrants_grant_id_seq"
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: emergencyAccessRequests; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public."emergencyAccessRequests" (
    request_id bigint NOT NULL,
    qr_id bigint NOT NULL,
    professional_id bigint NOT NULL,
    justification text NOT NULL,
    status character varying(20) NOT NULL,
    requested_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    decided_by bigint,
    decided_at timestamp with time zone,
    CONSTRAINT "emergencyAccessRequests_status_check" CHECK (((status)::text = ANY ((ARRAY['PENDING'::character varying, 'APPROVED'::character varying, 'REJECTED'::character varying])::text[]))),
    CONSTRAINT emergency_request_decision_check CHECK (((((status)::text = 'PENDING'::text) AND (decided_by IS NULL) AND (decided_at IS NULL)) OR (((status)::text = ANY ((ARRAY['APPROVED'::character varying, 'REJECTED'::character varying])::text[])) AND (decided_by IS NOT NULL) AND (decided_at IS NOT NULL) AND (decided_by <> professional_id) AND (decided_at >= requested_at))))
);


--
-- Name: emergencyAccessRequests_request_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

ALTER TABLE public."emergencyAccessRequests" ALTER COLUMN request_id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public."emergencyAccessRequests_request_id_seq"
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: emergencyContacts; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public."emergencyContacts" (
    contact_id bigint NOT NULL,
    patient_id bigint NOT NULL,
    contact_name character varying(150) NOT NULL,
    relationship character varying(50) NOT NULL,
    phone_number character varying(20) NOT NULL,
    priority integer NOT NULL,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT chk_emergency_contacts_priority CHECK ((priority >= 1))
);


--
-- Name: emergencyContacts_contact_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

ALTER TABLE public."emergencyContacts" ALTER COLUMN contact_id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public."emergencyContacts_contact_id_seq"
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: emergencyProfiles; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public."emergencyProfiles" (
    emergency_profile_id bigint NOT NULL,
    patient_id bigint NOT NULL,
    blood_group character varying(10),
    allergies text,
    medical_conditions text,
    essential_medications text,
    emergency_notes text,
    version integer DEFAULT 0 NOT NULL,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT "emergencyProfiles_version_check" CHECK ((version >= 0))
);


--
-- Name: emergencyProfiles_emergency_profile_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

ALTER TABLE public."emergencyProfiles" ALTER COLUMN emergency_profile_id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public."emergencyProfiles_emergency_profile_id_seq"
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: emergencyQrTokens; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public."emergencyQrTokens" (
    qr_id bigint NOT NULL,
    emergency_profile_id bigint NOT NULL,
    token_hash character varying(255) NOT NULL,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    expires_at timestamp with time zone NOT NULL,
    revoked_at timestamp with time zone,
    status character varying(20) NOT NULL,
    CONSTRAINT "emergencyQrTokens_status_check" CHECK (((status)::text = ANY ((ARRAY['ACTIVE'::character varying, 'EXPIRED'::character varying, 'REVOKED'::character varying])::text[]))),
    CONSTRAINT emergency_qr_expiry_check CHECK ((expires_at > created_at)),
    CONSTRAINT emergency_qr_revocation_check CHECK (((((status)::text = 'REVOKED'::text) AND (revoked_at IS NOT NULL) AND (revoked_at >= created_at)) OR (((status)::text = ANY ((ARRAY['ACTIVE'::character varying, 'EXPIRED'::character varying])::text[])) AND (revoked_at IS NULL))))
);


--
-- Name: emergencyQrTokens_qr_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

ALTER TABLE public."emergencyQrTokens" ALTER COLUMN qr_id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public."emergencyQrTokens_qr_id_seq"
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: labBookings; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public."labBookings" (
    booking_id bigint NOT NULL,
    patient_id bigint NOT NULL,
    test_id bigint NOT NULL,
    booking_time timestamp with time zone NOT NULL,
    status character varying(20) DEFAULT 'BOOKED'::character varying NOT NULL,
    price_at_booking numeric(12,2) NOT NULL,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT chk_lab_booking_price CHECK ((price_at_booking >= (0)::numeric)),
    CONSTRAINT chk_lab_booking_status CHECK (((status)::text = ANY ((ARRAY['BOOKED'::character varying, 'COLLECTED'::character varying, 'PROCESSING'::character varying, 'COMPLETED'::character varying, 'CANCELLED'::character varying])::text[])))
);


--
-- Name: labBookings_booking_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

ALTER TABLE public."labBookings" ALTER COLUMN booking_id ADD GENERATED BY DEFAULT AS IDENTITY (
    SEQUENCE NAME public."labBookings_booking_id_seq"
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: labResults; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public."labResults" (
    result_id bigint NOT NULL,
    booking_id bigint NOT NULL,
    record_version_id bigint,
    previous_result_id bigint,
    result_data jsonb NOT NULL,
    status character varying(20) DEFAULT 'DRAFT'::character varying NOT NULL,
    created_by bigint NOT NULL,
    validated_by bigint,
    validated_at timestamp with time zone,
    published_at timestamp with time zone,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT chk_lab_result_data CHECK (((jsonb_typeof(result_data) = 'object'::text) AND (result_data <> '{}'::jsonb))),
    CONSTRAINT chk_lab_result_previous CHECK (((previous_result_id IS NULL) OR (previous_result_id <> result_id))),
    CONSTRAINT chk_lab_result_publication CHECK (((((status)::text = ANY ((ARRAY['DRAFT'::character varying, 'VALIDATED'::character varying])::text[])) AND (published_at IS NULL)) OR (((status)::text = ANY ((ARRAY['PUBLISHED'::character varying, 'AMENDED'::character varying])::text[])) AND (published_at IS NOT NULL) AND (record_version_id IS NOT NULL)))),
    CONSTRAINT chk_lab_result_publication_time CHECK (((published_at IS NULL) OR ((validated_at IS NOT NULL) AND (published_at >= validated_at)))),
    CONSTRAINT chk_lab_result_status CHECK (((status)::text = ANY ((ARRAY['DRAFT'::character varying, 'VALIDATED'::character varying, 'PUBLISHED'::character varying, 'AMENDED'::character varying])::text[]))),
    CONSTRAINT chk_lab_result_validation_fields CHECK (((((status)::text = 'DRAFT'::text) AND (validated_by IS NULL) AND (validated_at IS NULL) AND (published_at IS NULL)) OR (((status)::text = ANY ((ARRAY['VALIDATED'::character varying, 'PUBLISHED'::character varying, 'AMENDED'::character varying])::text[])) AND (validated_by IS NOT NULL) AND (validated_at IS NOT NULL)))),
    CONSTRAINT chk_lab_result_validation_time CHECK (((validated_at IS NULL) OR (validated_at >= created_at))),
    CONSTRAINT chk_lab_result_validator CHECK (((validated_by IS NULL) OR (validated_by <> created_by)))
);


--
-- Name: labResults_result_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

ALTER TABLE public."labResults" ALTER COLUMN result_id ADD GENERATED BY DEFAULT AS IDENTITY (
    SEQUENCE NAME public."labResults_result_id_seq"
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: labStaff; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public."labStaff" (
    staff_id bigint NOT NULL,
    lab_id bigint NOT NULL,
    user_id bigint NOT NULL,
    staff_role character varying(30) NOT NULL,
    status character varying(20) DEFAULT 'ACTIVE'::character varying NOT NULL,
    CONSTRAINT chk_lab_staff_role CHECK (((staff_role)::text = ANY ((ARRAY['MANAGER'::character varying, 'TECHNICIAN'::character varying, 'VALIDATOR'::character varying])::text[]))),
    CONSTRAINT chk_lab_staff_status CHECK (((status)::text = ANY ((ARRAY['ACTIVE'::character varying, 'INACTIVE'::character varying])::text[])))
);


--
-- Name: labStaff_staff_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

ALTER TABLE public."labStaff" ALTER COLUMN staff_id ADD GENERATED BY DEFAULT AS IDENTITY (
    SEQUENCE NAME public."labStaff_staff_id_seq"
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: labTests; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public."labTests" (
    test_id bigint NOT NULL,
    lab_id bigint NOT NULL,
    test_name character varying(200) NOT NULL,
    description text,
    price numeric(12,2) NOT NULL,
    status character varying(20) DEFAULT 'ACTIVE'::character varying NOT NULL,
    CONSTRAINT chk_lab_test_name CHECK ((length(TRIM(BOTH FROM test_name)) > 0)),
    CONSTRAINT chk_lab_test_price CHECK ((price >= (0)::numeric)),
    CONSTRAINT chk_lab_test_status CHECK (((status)::text = ANY ((ARRAY['ACTIVE'::character varying, 'INACTIVE'::character varying, 'ARCHIVED'::character varying])::text[])))
);


--
-- Name: labTests_test_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

ALTER TABLE public."labTests" ALTER COLUMN test_id ADD GENERATED BY DEFAULT AS IDENTITY (
    SEQUENCE NAME public."labTests_test_id_seq"
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: laboratories; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.laboratories (
    lab_id bigint NOT NULL,
    owner_id bigint NOT NULL,
    lab_name character varying(200) NOT NULL,
    registration_number character varying(100) NOT NULL,
    address text NOT NULL,
    contact_number character varying(20) NOT NULL,
    verification_status character varying(20) DEFAULT 'PENDING'::character varying NOT NULL,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT chk_lab_name CHECK ((length(TRIM(BOTH FROM lab_name)) > 0)),
    CONSTRAINT chk_lab_verification_status CHECK (((verification_status)::text = ANY ((ARRAY['PENDING'::character varying, 'APPROVED'::character varying, 'REJECTED'::character varying])::text[])))
);


--
-- Name: laboratories_lab_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

ALTER TABLE public.laboratories ALTER COLUMN lab_id ADD GENERATED BY DEFAULT AS IDENTITY (
    SEQUENCE NAME public.laboratories_lab_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: medicalRecords; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public."medicalRecords" (
    record_id bigint NOT NULL,
    patient_id bigint NOT NULL,
    uploaded_by bigint NOT NULL,
    title character varying(200) NOT NULL,
    record_type character varying(50) NOT NULL,
    description text,
    record_date date NOT NULL,
    source character varying(30) NOT NULL,
    status character varying(20) NOT NULL,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT "medicalRecords_status_check" CHECK (((status)::text = ANY ((ARRAY['ACTIVE'::character varying, 'ARCHIVED'::character varying])::text[])))
);


--
-- Name: medicalRecords_record_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

ALTER TABLE public."medicalRecords" ALTER COLUMN record_id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public."medicalRecords_record_id_seq"
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: medicalTimeline; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public."medicalTimeline" (
    timeline_id bigint NOT NULL,
    patient_id bigint NOT NULL,
    record_id bigint,
    event_type character varying(50) NOT NULL,
    title character varying(200) NOT NULL,
    description text,
    event_date timestamp with time zone NOT NULL,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


--
-- Name: medicalTimeline_timeline_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

ALTER TABLE public."medicalTimeline" ALTER COLUMN timeline_id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public."medicalTimeline_timeline_id_seq"
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: medicationReminders; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public."medicationReminders" (
    reminder_id bigint NOT NULL,
    schedule_id bigint NOT NULL,
    reminder_time timestamp with time zone NOT NULL,
    status character varying(20) DEFAULT 'PENDING'::character varying NOT NULL,
    sent_at timestamp with time zone,
    CONSTRAINT chk_reminder_sent_status CHECK (((((status)::text = 'SENT'::text) AND (sent_at IS NOT NULL)) OR (((status)::text = ANY ((ARRAY['PENDING'::character varying, 'FAILED'::character varying])::text[])) AND (sent_at IS NULL)))),
    CONSTRAINT chk_reminder_status CHECK (((status)::text = ANY ((ARRAY['PENDING'::character varying, 'SENT'::character varying, 'FAILED'::character varying])::text[])))
);


--
-- Name: medicationReminders_reminder_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

ALTER TABLE public."medicationReminders" ALTER COLUMN reminder_id ADD GENERATED BY DEFAULT AS IDENTITY (
    SEQUENCE NAME public."medicationReminders_reminder_id_seq"
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: medicationSchedules; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public."medicationSchedules" (
    schedule_id bigint NOT NULL,
    medication_id bigint NOT NULL,
    previous_schedule_id bigint,
    dose_time time without time zone NOT NULL,
    timezone character varying(50) NOT NULL,
    frequency character varying(50) NOT NULL,
    effective_from date NOT NULL,
    effective_until date,
    status character varying(20) DEFAULT 'ACTIVE'::character varying NOT NULL,
    CONSTRAINT chk_schedule_dates CHECK (((effective_until IS NULL) OR (effective_until >= effective_from))),
    CONSTRAINT chk_schedule_frequency CHECK ((length(TRIM(BOTH FROM frequency)) > 0)),
    CONSTRAINT chk_schedule_previous CHECK (((previous_schedule_id IS NULL) OR (previous_schedule_id <> schedule_id))),
    CONSTRAINT chk_schedule_status CHECK (((status)::text = ANY ((ARRAY['ACTIVE'::character varying, 'INACTIVE'::character varying])::text[]))),
    CONSTRAINT chk_schedule_timezone CHECK ((length(TRIM(BOTH FROM timezone)) > 0))
);


--
-- Name: medicationSchedules_schedule_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

ALTER TABLE public."medicationSchedules" ALTER COLUMN schedule_id ADD GENERATED BY DEFAULT AS IDENTITY (
    SEQUENCE NAME public."medicationSchedules_schedule_id_seq"
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: medications; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.medications (
    medication_id bigint NOT NULL,
    patient_id bigint NOT NULL,
    prescription_item_id bigint,
    medicine_name character varying(200) NOT NULL,
    dosage character varying(100) NOT NULL,
    source character varying(30) NOT NULL,
    start_date date NOT NULL,
    end_date date,
    status character varying(20) DEFAULT 'ACTIVE'::character varying NOT NULL,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT chk_medication_dates CHECK (((end_date IS NULL) OR (end_date >= start_date))),
    CONSTRAINT chk_medication_dosage CHECK ((length(TRIM(BOTH FROM dosage)) > 0)),
    CONSTRAINT chk_medication_name CHECK ((length(TRIM(BOTH FROM medicine_name)) > 0)),
    CONSTRAINT chk_medication_source CHECK (((source)::text = ANY ((ARRAY['PATIENT_REPORTED'::character varying, 'PRESCRIPTION'::character varying])::text[]))),
    CONSTRAINT chk_medication_source_reference CHECK (((((source)::text = 'PATIENT_REPORTED'::text) AND (prescription_item_id IS NULL)) OR (((source)::text = 'PRESCRIPTION'::text) AND (prescription_item_id IS NOT NULL)))),
    CONSTRAINT chk_medication_status CHECK (((status)::text = ANY ((ARRAY['ACTIVE'::character varying, 'COMPLETED'::character varying, 'DISCONTINUED'::character varying])::text[])))
);


--
-- Name: medications_medication_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

ALTER TABLE public.medications ALTER COLUMN medication_id ADD GENERATED BY DEFAULT AS IDENTITY (
    SEQUENCE NAME public.medications_medication_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: notification_outbox; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.notification_outbox (
    event_id uuid NOT NULL,
    recipient_id bigint NOT NULL,
    title character varying(200) NOT NULL,
    message character varying(2000) NOT NULL,
    notification_type character varying(30) NOT NULL,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    retry_after timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    attempt_count integer DEFAULT 0 NOT NULL,
    CONSTRAINT notification_outbox_attempt_count_check CHECK ((attempt_count >= 0)),
    CONSTRAINT notification_outbox_notification_type_check CHECK (((notification_type)::text = ANY ((ARRAY['APPOINTMENT'::character varying, 'CONSULTATION'::character varying, 'PRESCRIPTION'::character varying, 'LAB_BOOKING'::character varying, 'LAB_RESULT'::character varying, 'MEDICATION_REMINDER'::character varying, 'GENERAL'::character varying])::text[]))),
    CONSTRAINT notification_outbox_recipient_id_check CHECK ((recipient_id > 0))
);


--
-- Name: notifications; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.notifications (
    notification_id bigint NOT NULL,
    user_id bigint NOT NULL,
    title character varying(200) NOT NULL,
    message text NOT NULL,
    notification_type character varying(30) NOT NULL,
    is_read boolean DEFAULT false NOT NULL,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    read_at timestamp with time zone,
    CONSTRAINT chk_notification_message CHECK ((length(TRIM(BOTH FROM message)) > 0)),
    CONSTRAINT chk_notification_read_status CHECK ((((is_read = false) AND (read_at IS NULL)) OR ((is_read = true) AND (read_at IS NOT NULL)))),
    CONSTRAINT chk_notification_read_time CHECK (((read_at IS NULL) OR (read_at >= created_at))),
    CONSTRAINT chk_notification_title CHECK ((length(TRIM(BOTH FROM title)) > 0)),
    CONSTRAINT chk_notification_type CHECK (((notification_type)::text = ANY ((ARRAY['APPOINTMENT'::character varying, 'CONSULTATION'::character varying, 'PRESCRIPTION'::character varying, 'LAB_BOOKING'::character varying, 'LAB_RESULT'::character varying, 'MEDICATION_REMINDER'::character varying, 'GENERAL'::character varying])::text[])))
);


--
-- Name: notifications_notification_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

ALTER TABLE public.notifications ALTER COLUMN notification_id ADD GENERATED BY DEFAULT AS IDENTITY (
    SEQUENCE NAME public.notifications_notification_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: patientHistory; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public."patientHistory" (
    history_id bigint NOT NULL,
    patient_id bigint NOT NULL,
    previous_history_id bigint,
    history_type character varying(30) NOT NULL,
    title character varying(200) NOT NULL,
    description text,
    event_date date,
    created_by bigint NOT NULL,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT chk_patient_history_self_reference CHECK (((previous_history_id IS NULL) OR (previous_history_id <> history_id)))
);


--
-- Name: patientHistory_history_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

ALTER TABLE public."patientHistory" ALTER COLUMN history_id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public."patientHistory_history_id_seq"
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: patientProfiles; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public."patientProfiles" (
    patient_id bigint NOT NULL,
    user_id bigint,
    full_name character varying(150) NOT NULL,
    date_of_birth date NOT NULL,
    gender character varying(30),
    blood_group character varying(10),
    address text,
    preferred_language character varying(10) DEFAULT 'en'::character varying NOT NULL,
    status character varying(20) DEFAULT 'ACTIVE'::character varying NOT NULL,
    version integer DEFAULT 0 NOT NULL,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT chk_patient_profiles_language CHECK (((preferred_language)::text = ANY ((ARRAY['en'::character varying, 'hi'::character varying, 'mr'::character varying])::text[]))),
    CONSTRAINT chk_patient_profiles_version CHECK ((version >= 0))
);


--
-- Name: patientProfiles_patient_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

ALTER TABLE public."patientProfiles" ALTER COLUMN patient_id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public."patientProfiles_patient_id_seq"
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: patientRelationships; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public."patientRelationships" (
    relationship_id bigint NOT NULL,
    patient_id bigint NOT NULL,
    guardian_id bigint NOT NULL,
    relationship_type character varying(30) NOT NULL,
    status character varying(20) DEFAULT 'PENDING'::character varying NOT NULL,
    verified_by bigint,
    verified_at timestamp with time zone,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT chk_patient_relationships_independent_verification CHECK (((verified_by IS NULL) OR (verified_by <> guardian_id))),
    CONSTRAINT chk_patient_relationships_verification CHECK ((((status)::text <> 'VERIFIED'::text) OR ((verified_by IS NOT NULL) AND (verified_at IS NOT NULL)))),
    CONSTRAINT chk_patient_relationships_verification_fields CHECK ((((verified_by IS NULL) AND (verified_at IS NULL)) OR ((verified_by IS NOT NULL) AND (verified_at IS NOT NULL))))
);


--
-- Name: patientRelationships_relationship_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

ALTER TABLE public."patientRelationships" ALTER COLUMN relationship_id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public."patientRelationships_relationship_id_seq"
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: payment_events; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.payment_events (
    payment_event_id bigint NOT NULL,
    payment_id bigint NOT NULL,
    provider character varying(50) NOT NULL,
    provider_event_id character varying(200) NOT NULL,
    event_type character varying(100) NOT NULL,
    provider_order_id character varying(200) NOT NULL,
    provider_payment_id character varying(200),
    amount numeric(12,2),
    currency character(3),
    processing_status character varying(20) NOT NULL,
    received_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    processed_at timestamp with time zone,
    failure_reason character varying(500),
    CONSTRAINT chk_payment_event_amount CHECK (((amount IS NULL) OR (amount >= (0)::numeric))),
    CONSTRAINT chk_payment_event_completion CHECK (((((processing_status)::text = 'RECEIVED'::text) AND (processed_at IS NULL)) OR (((processing_status)::text = ANY ((ARRAY['PROCESSED'::character varying, 'FAILED'::character varying, 'IGNORED'::character varying])::text[])) AND (processed_at IS NOT NULL)))),
    CONSTRAINT chk_payment_event_currency CHECK (((currency IS NULL) OR (currency = 'INR'::bpchar))),
    CONSTRAINT chk_payment_event_identifier CHECK ((length(TRIM(BOTH FROM provider_event_id)) > 0)),
    CONSTRAINT chk_payment_event_order CHECK ((length(TRIM(BOTH FROM provider_order_id)) > 0)),
    CONSTRAINT chk_payment_event_provider CHECK ((length(TRIM(BOTH FROM provider)) > 0)),
    CONSTRAINT chk_payment_event_reference CHECK (((provider_payment_id IS NULL) OR (length(TRIM(BOTH FROM provider_payment_id)) > 0))),
    CONSTRAINT chk_payment_event_status CHECK (((processing_status)::text = ANY ((ARRAY['RECEIVED'::character varying, 'PROCESSED'::character varying, 'FAILED'::character varying, 'IGNORED'::character varying])::text[]))),
    CONSTRAINT chk_payment_event_timestamps CHECK (((processed_at IS NULL) OR (processed_at >= received_at))),
    CONSTRAINT chk_payment_event_type CHECK ((length(TRIM(BOTH FROM event_type)) > 0))
);


--
-- Name: payment_events_payment_event_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

ALTER TABLE public.payment_events ALTER COLUMN payment_event_id ADD GENERATED BY DEFAULT AS IDENTITY (
    SEQUENCE NAME public.payment_events_payment_event_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: payments; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.payments (
    payment_id bigint NOT NULL,
    payer_id bigint NOT NULL,
    appointment_id bigint,
    booking_id bigint,
    amount numeric(12,2) NOT NULL,
    currency character(3) DEFAULT 'INR'::bpchar NOT NULL,
    provider_reference character varying(200),
    idempotency_key character varying(200) NOT NULL,
    status character varying(20) DEFAULT 'PENDING'::character varying NOT NULL,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    provider character varying(50),
    provider_order_id character varying(200),
    CONSTRAINT chk_payment_amount CHECK ((amount > (0)::numeric)),
    CONSTRAINT chk_payment_booking_reference CHECK ((((appointment_id IS NOT NULL) AND (booking_id IS NULL)) OR ((appointment_id IS NULL) AND (booking_id IS NOT NULL)))),
    CONSTRAINT chk_payment_currency CHECK ((currency = 'INR'::bpchar)),
    CONSTRAINT chk_payment_idempotency_key CHECK ((length(TRIM(BOTH FROM idempotency_key)) > 0)),
    CONSTRAINT chk_payment_payer CHECK ((payer_id > 0)),
    CONSTRAINT chk_payment_provider CHECK (((provider IS NULL) OR (length(TRIM(BOTH FROM provider)) > 0))),
    CONSTRAINT chk_payment_provider_order CHECK (((provider_order_id IS NULL) OR ((provider IS NOT NULL) AND (length(TRIM(BOTH FROM provider_order_id)) > 0)))),
    CONSTRAINT chk_payment_provider_reference CHECK (((provider_reference IS NULL) OR (length(TRIM(BOTH FROM provider_reference)) > 0))),
    CONSTRAINT chk_payment_status CHECK (((status)::text = ANY ((ARRAY['PENDING'::character varying, 'SUCCESS'::character varying, 'FAILED'::character varying, 'CANCELLED'::character varying, 'REFUNDED'::character varying])::text[]))),
    CONSTRAINT chk_payment_timestamps CHECK ((updated_at >= created_at)),
    CONSTRAINT chk_payment_verified_reference CHECK ((((status)::text <> ALL ((ARRAY['SUCCESS'::character varying, 'REFUNDED'::character varying])::text[])) OR (provider_reference IS NOT NULL)))
);


--
-- Name: payments_payment_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

ALTER TABLE public.payments ALTER COLUMN payment_id ADD GENERATED BY DEFAULT AS IDENTITY (
    SEQUENCE NAME public.payments_payment_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: prescriptionItems; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public."prescriptionItems" (
    item_id bigint NOT NULL,
    prescription_id bigint NOT NULL,
    medicine_name character varying(200) NOT NULL,
    dosage character varying(100) NOT NULL,
    frequency character varying(100) NOT NULL,
    duration character varying(100) NOT NULL,
    instructions text,
    CONSTRAINT chk_prescription_dosage CHECK ((length(TRIM(BOTH FROM dosage)) > 0)),
    CONSTRAINT chk_prescription_duration CHECK ((length(TRIM(BOTH FROM duration)) > 0)),
    CONSTRAINT chk_prescription_frequency CHECK ((length(TRIM(BOTH FROM frequency)) > 0)),
    CONSTRAINT chk_prescription_medicine CHECK ((length(TRIM(BOTH FROM medicine_name)) > 0))
);


--
-- Name: prescriptionItems_item_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

ALTER TABLE public."prescriptionItems" ALTER COLUMN item_id ADD GENERATED BY DEFAULT AS IDENTITY (
    SEQUENCE NAME public."prescriptionItems_item_id_seq"
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: prescriptions; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.prescriptions (
    prescription_id bigint NOT NULL,
    consultation_id bigint NOT NULL,
    doctor_id bigint NOT NULL,
    previous_prescription_id bigint,
    instructions text,
    status character varying(20) DEFAULT 'DRAFT'::character varying NOT NULL,
    issued_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT chk_prescription_previous CHECK (((previous_prescription_id IS NULL) OR (previous_prescription_id <> prescription_id))),
    CONSTRAINT chk_prescription_status CHECK (((status)::text = ANY ((ARRAY['DRAFT'::character varying, 'ISSUED'::character varying])::text[])))
);


--
-- Name: prescriptions_prescription_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

ALTER TABLE public.prescriptions ALTER COLUMN prescription_id ADD GENERATED BY DEFAULT AS IDENTITY (
    SEQUENCE NAME public.prescriptions_prescription_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: recordVersions; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public."recordVersions" (
    record_version_id bigint NOT NULL,
    record_id bigint NOT NULL,
    version_number integer NOT NULL,
    file_name character varying(255) NOT NULL,
    storage_key text NOT NULL,
    file_type character varying(100) NOT NULL,
    file_size bigint NOT NULL,
    checksum character varying(64) NOT NULL,
    authenticity_status character varying(20) NOT NULL,
    created_by bigint NOT NULL,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT "recordVersions_authenticity_status_check" CHECK (((authenticity_status)::text = ANY ((ARRAY['UNVERIFIED'::character varying, 'VERIFIED'::character varying, 'REJECTED'::character varying])::text[]))),
    CONSTRAINT "recordVersions_checksum_check" CHECK (((checksum)::text ~ '^[0-9a-f]{64}$'::text)),
    CONSTRAINT "recordVersions_file_size_check" CHECK ((file_size > 0)),
    CONSTRAINT "recordVersions_version_number_check" CHECK ((version_number > 0)),
    CONSTRAINT record_versions_file_limit_check CHECK ((file_size <= 20971520)),
    CONSTRAINT record_versions_file_type_check CHECK (((file_type)::text = ANY ((ARRAY['application/pdf'::character varying, 'image/png'::character varying, 'image/jpeg'::character varying])::text[])))
);


--
-- Name: recordVersions_record_version_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

ALTER TABLE public."recordVersions" ALTER COLUMN record_version_id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public."recordVersions_record_version_id_seq"
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: roles; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.roles (
    role_id bigint NOT NULL,
    role_name character varying(30) NOT NULL,
    description text NOT NULL
);


--
-- Name: roles_role_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

ALTER TABLE public.roles ALTER COLUMN role_id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.roles_role_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: specimens; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.specimens (
    specimen_id bigint NOT NULL,
    booking_id bigint NOT NULL,
    specimen_code character varying(100) NOT NULL,
    specimen_type character varying(50) NOT NULL,
    collected_by bigint NOT NULL,
    collected_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    status character varying(20) DEFAULT 'COLLECTED'::character varying NOT NULL,
    CONSTRAINT chk_specimen_code CHECK ((length(TRIM(BOTH FROM specimen_code)) > 0)),
    CONSTRAINT chk_specimen_status CHECK (((status)::text = ANY ((ARRAY['COLLECTED'::character varying, 'PROCESSING'::character varying, 'PROCESSED'::character varying, 'REJECTED'::character varying])::text[]))),
    CONSTRAINT chk_specimen_type CHECK ((length(TRIM(BOTH FROM specimen_type)) > 0))
);


--
-- Name: specimens_specimen_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

ALTER TABLE public.specimens ALTER COLUMN specimen_id ADD GENERATED BY DEFAULT AS IDENTITY (
    SEQUENCE NAME public.specimens_specimen_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: userRoles; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public."userRoles" (
    user_role_id bigint NOT NULL,
    user_id bigint NOT NULL,
    role_id bigint NOT NULL,
    assigned_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


--
-- Name: userRoles_user_role_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

ALTER TABLE public."userRoles" ALTER COLUMN user_role_id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public."userRoles_user_role_id_seq"
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: users; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.users (
    user_id bigint NOT NULL,
    full_name character varying(150) NOT NULL,
    email character varying(255) NOT NULL,
    phone_number character varying(20),
    password_hash character varying(255) NOT NULL,
    status character varying(20) DEFAULT 'ACTIVE'::character varying NOT NULL,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


--
-- Name: users_user_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

ALTER TABLE public.users ALTER COLUMN user_id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.users_user_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: verifications; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.verifications (
    verification_id bigint NOT NULL,
    doctor_id bigint,
    lab_id bigint,
    document_storage_key text NOT NULL,
    status character varying(20) NOT NULL,
    reviewed_by bigint,
    remarks text,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    reviewed_at timestamp with time zone,
    CONSTRAINT verification_exactly_one_target CHECK (((doctor_id IS NOT NULL) <> (lab_id IS NOT NULL))),
    CONSTRAINT verification_review_check CHECK (((((status)::text = 'PENDING'::text) AND (reviewed_by IS NULL) AND (reviewed_at IS NULL) AND (remarks IS NULL)) OR (((status)::text = ANY ((ARRAY['APPROVED'::character varying, 'REJECTED'::character varying])::text[])) AND (reviewed_by IS NOT NULL) AND (reviewed_at IS NOT NULL) AND (reviewed_at >= created_at) AND (remarks IS NOT NULL)))),
    CONSTRAINT verifications_status_check CHECK (((status)::text = ANY ((ARRAY['PENDING'::character varying, 'APPROVED'::character varying, 'REJECTED'::character varying])::text[])))
);


--
-- Name: verifications_verification_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

ALTER TABLE public.verifications ALTER COLUMN verification_id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.verifications_verification_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: aiConversations aiConversations_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."aiConversations"
    ADD CONSTRAINT "aiConversations_pkey" PRIMARY KEY (conversation_id);


--
-- Name: aiJobs aiJobs_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."aiJobs"
    ADD CONSTRAINT "aiJobs_pkey" PRIMARY KEY (job_id);


--
-- Name: auditLogs auditLogs_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."auditLogs"
    ADD CONSTRAINT "auditLogs_pkey" PRIMARY KEY (audit_id);


--
-- Name: authFactors authFactors_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."authFactors"
    ADD CONSTRAINT "authFactors_pkey" PRIMARY KEY (factor_id);


--
-- Name: authSessions authSessions_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."authSessions"
    ADD CONSTRAINT "authSessions_pkey" PRIMARY KEY (session_id);


--
-- Name: authSessions authSessions_token_hash_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."authSessions"
    ADD CONSTRAINT "authSessions_token_hash_key" UNIQUE (token_hash);


--
-- Name: complaints complaints_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.complaints
    ADD CONSTRAINT complaints_pkey PRIMARY KEY (complaint_id);


--
-- Name: consentEvents consentEvents_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."consentEvents"
    ADD CONSTRAINT "consentEvents_pkey" PRIMARY KEY (consent_event_id);


--
-- Name: consents consents_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.consents
    ADD CONSTRAINT consents_pkey PRIMARY KEY (consent_id);


--
-- Name: delegations delegations_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.delegations
    ADD CONSTRAINT delegations_pkey PRIMARY KEY (delegation_id);


--
-- Name: emergencyAccessGrants emergencyAccessGrants_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."emergencyAccessGrants"
    ADD CONSTRAINT "emergencyAccessGrants_pkey" PRIMARY KEY (grant_id);


--
-- Name: emergencyAccessGrants emergencyAccessGrants_request_id_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."emergencyAccessGrants"
    ADD CONSTRAINT "emergencyAccessGrants_request_id_key" UNIQUE (request_id);


--
-- Name: emergencyAccessRequests emergencyAccessRequests_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."emergencyAccessRequests"
    ADD CONSTRAINT "emergencyAccessRequests_pkey" PRIMARY KEY (request_id);


--
-- Name: emergencyContacts emergencyContacts_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."emergencyContacts"
    ADD CONSTRAINT "emergencyContacts_pkey" PRIMARY KEY (contact_id);


--
-- Name: emergencyProfiles emergencyProfiles_patient_id_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."emergencyProfiles"
    ADD CONSTRAINT "emergencyProfiles_patient_id_key" UNIQUE (patient_id);


--
-- Name: emergencyProfiles emergencyProfiles_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."emergencyProfiles"
    ADD CONSTRAINT "emergencyProfiles_pkey" PRIMARY KEY (emergency_profile_id);


--
-- Name: emergencyQrTokens emergencyQrTokens_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."emergencyQrTokens"
    ADD CONSTRAINT "emergencyQrTokens_pkey" PRIMARY KEY (qr_id);


--
-- Name: emergencyQrTokens emergencyQrTokens_token_hash_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."emergencyQrTokens"
    ADD CONSTRAINT "emergencyQrTokens_token_hash_key" UNIQUE (token_hash);


--
-- Name: doctorAvailability ex_doctor_availability_overlap; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."doctorAvailability"
    ADD CONSTRAINT ex_doctor_availability_overlap EXCLUDE USING gist (doctor_id WITH =, tstzrange(start_time, end_time, '[)'::text) WITH &&) WHERE (((status)::text = ANY ((ARRAY['AVAILABLE'::character varying, 'BOOKED'::character varying])::text[])));


--
-- Name: medicalRecords medicalRecords_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."medicalRecords"
    ADD CONSTRAINT "medicalRecords_pkey" PRIMARY KEY (record_id);


--
-- Name: medicalTimeline medicalTimeline_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."medicalTimeline"
    ADD CONSTRAINT "medicalTimeline_pkey" PRIMARY KEY (timeline_id);


--
-- Name: medicalRecords medical_records_record_patient_unique; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."medicalRecords"
    ADD CONSTRAINT medical_records_record_patient_unique UNIQUE (record_id, patient_id);


--
-- Name: notification_outbox notification_outbox_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.notification_outbox
    ADD CONSTRAINT notification_outbox_pkey PRIMARY KEY (event_id);


--
-- Name: patientHistory patientHistory_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."patientHistory"
    ADD CONSTRAINT "patientHistory_pkey" PRIMARY KEY (history_id);


--
-- Name: patientProfiles patientProfiles_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."patientProfiles"
    ADD CONSTRAINT "patientProfiles_pkey" PRIMARY KEY (patient_id);


--
-- Name: patientProfiles patientProfiles_user_id_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."patientProfiles"
    ADD CONSTRAINT "patientProfiles_user_id_key" UNIQUE (user_id);


--
-- Name: patientRelationships patientRelationships_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."patientRelationships"
    ADD CONSTRAINT "patientRelationships_pkey" PRIMARY KEY (relationship_id);


--
-- Name: payment_events payment_events_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.payment_events
    ADD CONSTRAINT payment_events_pkey PRIMARY KEY (payment_event_id);


--
-- Name: appointments pk_appointments; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.appointments
    ADD CONSTRAINT pk_appointments PRIMARY KEY (appointment_id);


--
-- Name: clinicalNotes pk_clinical_notes; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."clinicalNotes"
    ADD CONSTRAINT pk_clinical_notes PRIMARY KEY (note_id);


--
-- Name: consultationMessages pk_consultation_messages; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."consultationMessages"
    ADD CONSTRAINT pk_consultation_messages PRIMARY KEY (message_id);


--
-- Name: consultations pk_consultations; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.consultations
    ADD CONSTRAINT pk_consultations PRIMARY KEY (consultation_id);


--
-- Name: doctorAvailability pk_doctor_availability; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."doctorAvailability"
    ADD CONSTRAINT pk_doctor_availability PRIMARY KEY (availability_id);


--
-- Name: doctorProfiles pk_doctor_profiles; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."doctorProfiles"
    ADD CONSTRAINT pk_doctor_profiles PRIMARY KEY (doctor_id);


--
-- Name: doseReports pk_dose_reports; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."doseReports"
    ADD CONSTRAINT pk_dose_reports PRIMARY KEY (dose_report_id);


--
-- Name: labBookings pk_lab_bookings; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."labBookings"
    ADD CONSTRAINT pk_lab_bookings PRIMARY KEY (booking_id);


--
-- Name: labResults pk_lab_results; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."labResults"
    ADD CONSTRAINT pk_lab_results PRIMARY KEY (result_id);


--
-- Name: labStaff pk_lab_staff; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."labStaff"
    ADD CONSTRAINT pk_lab_staff PRIMARY KEY (staff_id);


--
-- Name: labTests pk_lab_tests; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."labTests"
    ADD CONSTRAINT pk_lab_tests PRIMARY KEY (test_id);


--
-- Name: laboratories pk_laboratories; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.laboratories
    ADD CONSTRAINT pk_laboratories PRIMARY KEY (lab_id);


--
-- Name: medicationReminders pk_medication_reminders; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."medicationReminders"
    ADD CONSTRAINT pk_medication_reminders PRIMARY KEY (reminder_id);


--
-- Name: medicationSchedules pk_medication_schedules; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."medicationSchedules"
    ADD CONSTRAINT pk_medication_schedules PRIMARY KEY (schedule_id);


--
-- Name: medications pk_medications; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.medications
    ADD CONSTRAINT pk_medications PRIMARY KEY (medication_id);


--
-- Name: notifications pk_notifications; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.notifications
    ADD CONSTRAINT pk_notifications PRIMARY KEY (notification_id);


--
-- Name: payments pk_payments; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.payments
    ADD CONSTRAINT pk_payments PRIMARY KEY (payment_id);


--
-- Name: prescriptionItems pk_prescription_items; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."prescriptionItems"
    ADD CONSTRAINT pk_prescription_items PRIMARY KEY (item_id);


--
-- Name: prescriptions pk_prescriptions; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.prescriptions
    ADD CONSTRAINT pk_prescriptions PRIMARY KEY (prescription_id);


--
-- Name: specimens pk_specimens; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.specimens
    ADD CONSTRAINT pk_specimens PRIMARY KEY (specimen_id);


--
-- Name: recordVersions recordVersions_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."recordVersions"
    ADD CONSTRAINT "recordVersions_pkey" PRIMARY KEY (record_version_id);


--
-- Name: recordVersions recordVersions_storage_key_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."recordVersions"
    ADD CONSTRAINT "recordVersions_storage_key_key" UNIQUE (storage_key);


--
-- Name: recordVersions record_versions_record_number_unique; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."recordVersions"
    ADD CONSTRAINT record_versions_record_number_unique UNIQUE (record_id, version_number);


--
-- Name: roles roles_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.roles
    ADD CONSTRAINT roles_pkey PRIMARY KEY (role_id);


--
-- Name: roles roles_role_name_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.roles
    ADD CONSTRAINT roles_role_name_key UNIQUE (role_name);


--
-- Name: clinicalNotes uk_clinical_note_consultation; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."clinicalNotes"
    ADD CONSTRAINT uk_clinical_note_consultation UNIQUE (note_id, consultation_id);


--
-- Name: consultations uk_consultation_appointment; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.consultations
    ADD CONSTRAINT uk_consultation_appointment UNIQUE (appointment_id);


--
-- Name: doctorProfiles uk_doctor_profiles_user; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."doctorProfiles"
    ADD CONSTRAINT uk_doctor_profiles_user UNIQUE (user_id);


--
-- Name: doctorProfiles uk_doctor_registration_number; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."doctorProfiles"
    ADD CONSTRAINT uk_doctor_registration_number UNIQUE (registration_number);


--
-- Name: doseReports uk_dose_report_schedule_time; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."doseReports"
    ADD CONSTRAINT uk_dose_report_schedule_time UNIQUE (schedule_id, scheduled_at);


--
-- Name: laboratories uk_lab_registration_number; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.laboratories
    ADD CONSTRAINT uk_lab_registration_number UNIQUE (registration_number);


--
-- Name: labResults uk_lab_result_booking; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."labResults"
    ADD CONSTRAINT uk_lab_result_booking UNIQUE (result_id, booking_id);


--
-- Name: labStaff uk_lab_staff_user; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."labStaff"
    ADD CONSTRAINT uk_lab_staff_user UNIQUE (lab_id, user_id);


--
-- Name: payments uk_payment_idempotency_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.payments
    ADD CONSTRAINT uk_payment_idempotency_key UNIQUE (idempotency_key);


--
-- Name: payments uk_payment_provider_reference; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.payments
    ADD CONSTRAINT uk_payment_provider_reference UNIQUE (provider_reference);


--
-- Name: prescriptions uk_prescription_consultation; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.prescriptions
    ADD CONSTRAINT uk_prescription_consultation UNIQUE (prescription_id, consultation_id);


--
-- Name: medicationReminders uk_reminder_schedule_time; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."medicationReminders"
    ADD CONSTRAINT uk_reminder_schedule_time UNIQUE (schedule_id, reminder_time);


--
-- Name: medicationSchedules uk_schedule_medication; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."medicationSchedules"
    ADD CONSTRAINT uk_schedule_medication UNIQUE (schedule_id, medication_id);


--
-- Name: specimens uk_specimen_code; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.specimens
    ADD CONSTRAINT uk_specimen_code UNIQUE (specimen_code);


--
-- Name: patientHistory uq_patient_history_patient; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."patientHistory"
    ADD CONSTRAINT uq_patient_history_patient UNIQUE (history_id, patient_id);


--
-- Name: patientHistory uq_patient_history_previous; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."patientHistory"
    ADD CONSTRAINT uq_patient_history_previous UNIQUE (previous_history_id);


--
-- Name: payment_events uq_payment_provider_event; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.payment_events
    ADD CONSTRAINT uq_payment_provider_event UNIQUE (provider, provider_event_id);


--
-- Name: userRoles uq_user_roles; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."userRoles"
    ADD CONSTRAINT uq_user_roles UNIQUE (user_id, role_id);


--
-- Name: userRoles userRoles_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."userRoles"
    ADD CONSTRAINT "userRoles_pkey" PRIMARY KEY (user_role_id);


--
-- Name: users users_email_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_email_key UNIQUE (email);


--
-- Name: users users_phone_number_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_phone_number_key UNIQUE (phone_number);


--
-- Name: users users_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_pkey PRIMARY KEY (user_id);


--
-- Name: verifications verifications_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.verifications
    ADD CONSTRAINT verifications_pkey PRIMARY KEY (verification_id);


--
-- Name: ai_conversations_owner_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX ai_conversations_owner_idx ON public."aiConversations" USING btree (created_by);


--
-- Name: ai_conversations_patient_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX ai_conversations_patient_idx ON public."aiConversations" USING btree (patient_id);


--
-- Name: ai_jobs_active_unique; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX ai_jobs_active_unique ON public."aiJobs" USING btree (record_version_id, requested_by, task_type) WHERE ((status)::text = ANY ((ARRAY['QUEUED'::character varying, 'RUNNING'::character varying])::text[]));


--
-- Name: ai_jobs_requester_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX ai_jobs_requester_idx ON public."aiJobs" USING btree (requested_by);


--
-- Name: ai_jobs_source_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX ai_jobs_source_idx ON public."aiJobs" USING btree (record_version_id);


--
-- Name: ai_jobs_status_date_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX ai_jobs_status_date_idx ON public."aiJobs" USING btree (status, created_at, job_id);


--
-- Name: complaints_resolver_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX complaints_resolver_idx ON public.complaints USING btree (resolved_by);


--
-- Name: complaints_status_date_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX complaints_status_date_idx ON public.complaints USING btree (status, created_at DESC, complaint_id DESC);


--
-- Name: complaints_user_date_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX complaints_user_date_idx ON public.complaints USING btree (user_id, created_at DESC, complaint_id DESC);


--
-- Name: emergency_access_grants_reviewer_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX emergency_access_grants_reviewer_idx ON public."emergencyAccessGrants" USING btree (reviewed_by);


--
-- Name: emergency_access_requests_professional_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX emergency_access_requests_professional_idx ON public."emergencyAccessRequests" USING btree (professional_id);


--
-- Name: emergency_access_requests_qr_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX emergency_access_requests_qr_idx ON public."emergencyAccessRequests" USING btree (qr_id);


--
-- Name: emergency_access_requests_reviewer_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX emergency_access_requests_reviewer_idx ON public."emergencyAccessRequests" USING btree (decided_by);


--
-- Name: emergency_qr_one_active_per_profile_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX emergency_qr_one_active_per_profile_idx ON public."emergencyQrTokens" USING btree (emergency_profile_id) WHERE ((status)::text = 'ACTIVE'::text);


--
-- Name: emergency_qr_profile_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX emergency_qr_profile_idx ON public."emergencyQrTokens" USING btree (emergency_profile_id);


--
-- Name: idx_appointment_availability; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_appointment_availability ON public.appointments USING btree (availability_id);


--
-- Name: idx_appointment_created_at; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_appointment_created_at ON public.appointments USING btree (created_at);


--
-- Name: idx_appointment_patient; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_appointment_patient ON public.appointments USING btree (patient_id);


--
-- Name: idx_appointment_patient_status; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_appointment_patient_status ON public.appointments USING btree (patient_id, status);


--
-- Name: idx_appointment_status; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_appointment_status ON public.appointments USING btree (status);


--
-- Name: idx_audit_logs_actor; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_audit_logs_actor ON public."auditLogs" USING btree (actor_id);


--
-- Name: idx_audit_logs_created_at; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_audit_logs_created_at ON public."auditLogs" USING btree (created_at DESC);


--
-- Name: idx_audit_logs_outcome_created; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_audit_logs_outcome_created ON public."auditLogs" USING btree (outcome, created_at DESC);


--
-- Name: idx_audit_logs_patient_created; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_audit_logs_patient_created ON public."auditLogs" USING btree (patient_id, created_at DESC, audit_id DESC);


--
-- Name: idx_audit_logs_request_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_audit_logs_request_id ON public."auditLogs" USING btree (request_id);


--
-- Name: idx_audit_logs_resource; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_audit_logs_resource ON public."auditLogs" USING btree (resource_type, resource_id);


--
-- Name: idx_auth_factors_user_type_status; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_auth_factors_user_type_status ON public."authFactors" USING btree (user_id, factor_type, status);


--
-- Name: idx_auth_sessions_active; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_auth_sessions_active ON public."authSessions" USING btree (user_id, expires_at) WHERE (revoked_at IS NULL);


--
-- Name: idx_auth_sessions_user; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_auth_sessions_user ON public."authSessions" USING btree (user_id);


--
-- Name: idx_availability_doctor; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_availability_doctor ON public."doctorAvailability" USING btree (doctor_id);


--
-- Name: idx_availability_doctor_status; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_availability_doctor_status ON public."doctorAvailability" USING btree (doctor_id, status);


--
-- Name: idx_availability_start_time; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_availability_start_time ON public."doctorAvailability" USING btree (start_time);


--
-- Name: idx_clinical_note_consultation; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_clinical_note_consultation ON public."clinicalNotes" USING btree (consultation_id);


--
-- Name: idx_clinical_note_doctor; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_clinical_note_doctor ON public."clinicalNotes" USING btree (doctor_id);


--
-- Name: idx_clinical_note_previous; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_clinical_note_previous ON public."clinicalNotes" USING btree (previous_note_id);


--
-- Name: idx_clinical_note_status; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_clinical_note_status ON public."clinicalNotes" USING btree (status);


--
-- Name: idx_consent_events_actor; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_consent_events_actor ON public."consentEvents" USING btree (actor_id);


--
-- Name: idx_consent_events_consent_created; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_consent_events_consent_created ON public."consentEvents" USING btree (consent_id, created_at DESC, consent_event_id DESC);


--
-- Name: idx_consents_active; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_consents_active ON public.consents USING btree (patient_id, record_id, recipient_id, expires_at) WHERE (((status)::text = 'ACTIVE'::text) AND (revoked_at IS NULL));


--
-- Name: idx_consents_grantor; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_consents_grantor ON public.consents USING btree (granted_by);


--
-- Name: idx_consents_patient; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_consents_patient ON public.consents USING btree (patient_id);


--
-- Name: idx_consents_recipient; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_consents_recipient ON public.consents USING btree (recipient_id);


--
-- Name: idx_consents_record; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_consents_record ON public.consents USING btree (record_id);


--
-- Name: idx_consultation_created_at; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_consultation_created_at ON public.consultations USING btree (created_at);


--
-- Name: idx_consultation_status; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_consultation_status ON public.consultations USING btree (status);


--
-- Name: idx_delegations_active; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_delegations_active ON public.delegations USING btree (patient_id, delegate_id, valid_from, expires_at) WHERE (((status)::text = 'ACTIVE'::text) AND (revoked_at IS NULL));


--
-- Name: idx_delegations_creator; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_delegations_creator ON public.delegations USING btree (created_by);


--
-- Name: idx_delegations_delegate; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_delegations_delegate ON public.delegations USING btree (delegate_id);


--
-- Name: idx_delegations_patient; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_delegations_patient ON public.delegations USING btree (patient_id);


--
-- Name: idx_doctor_specialization; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_doctor_specialization ON public."doctorProfiles" USING btree (specialization);


--
-- Name: idx_doctor_verification_status; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_doctor_verification_status ON public."doctorProfiles" USING btree (verification_status);


--
-- Name: idx_dose_report_reported_at; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_dose_report_reported_at ON public."doseReports" USING btree (reported_at);


--
-- Name: idx_dose_report_reported_by; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_dose_report_reported_by ON public."doseReports" USING btree (reported_by);


--
-- Name: idx_dose_report_scheduled_at; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_dose_report_scheduled_at ON public."doseReports" USING btree (scheduled_at);


--
-- Name: idx_dose_report_status; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_dose_report_status ON public."doseReports" USING btree (dose_status);


--
-- Name: idx_emergency_contacts_patient_priority; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_emergency_contacts_patient_priority ON public."emergencyContacts" USING btree (patient_id, priority, contact_id);


--
-- Name: idx_item_prescription; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_item_prescription ON public."prescriptionItems" USING btree (prescription_id);


--
-- Name: idx_lab_booking_patient; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_lab_booking_patient ON public."labBookings" USING btree (patient_id);


--
-- Name: idx_lab_booking_patient_status; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_lab_booking_patient_status ON public."labBookings" USING btree (patient_id, status);


--
-- Name: idx_lab_booking_status; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_lab_booking_status ON public."labBookings" USING btree (status);


--
-- Name: idx_lab_booking_test; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_lab_booking_test ON public."labBookings" USING btree (test_id);


--
-- Name: idx_lab_booking_time; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_lab_booking_time ON public."labBookings" USING btree (booking_time);


--
-- Name: idx_lab_name; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_lab_name ON public.laboratories USING btree (lab_name);


--
-- Name: idx_lab_owner; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_lab_owner ON public.laboratories USING btree (owner_id);


--
-- Name: idx_lab_result_booking; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_lab_result_booking ON public."labResults" USING btree (booking_id);


--
-- Name: idx_lab_result_created_by; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_lab_result_created_by ON public."labResults" USING btree (created_by);


--
-- Name: idx_lab_result_previous; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_lab_result_previous ON public."labResults" USING btree (previous_result_id);


--
-- Name: idx_lab_result_record_version; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_lab_result_record_version ON public."labResults" USING btree (record_version_id);


--
-- Name: idx_lab_result_status; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_lab_result_status ON public."labResults" USING btree (status);


--
-- Name: idx_lab_result_validated_by; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_lab_result_validated_by ON public."labResults" USING btree (validated_by);


--
-- Name: idx_lab_staff_lab; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_lab_staff_lab ON public."labStaff" USING btree (lab_id);


--
-- Name: idx_lab_staff_role; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_lab_staff_role ON public."labStaff" USING btree (staff_role);


--
-- Name: idx_lab_staff_user; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_lab_staff_user ON public."labStaff" USING btree (user_id);


--
-- Name: idx_lab_test_lab; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_lab_test_lab ON public."labTests" USING btree (lab_id);


--
-- Name: idx_lab_test_name; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_lab_test_name ON public."labTests" USING btree (test_name);


--
-- Name: idx_lab_test_status; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_lab_test_status ON public."labTests" USING btree (status);


--
-- Name: idx_lab_verification_status; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_lab_verification_status ON public.laboratories USING btree (verification_status);


--
-- Name: idx_medication_patient; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_medication_patient ON public.medications USING btree (patient_id);


--
-- Name: idx_medication_patient_status; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_medication_patient_status ON public.medications USING btree (patient_id, status);


--
-- Name: idx_medication_prescription_item; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_medication_prescription_item ON public.medications USING btree (prescription_item_id);


--
-- Name: idx_medication_status; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_medication_status ON public.medications USING btree (status);


--
-- Name: idx_message_consultation; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_message_consultation ON public."consultationMessages" USING btree (consultation_id);


--
-- Name: idx_message_consultation_sent_at; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_message_consultation_sent_at ON public."consultationMessages" USING btree (consultation_id, sent_at);


--
-- Name: idx_message_sender; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_message_sender ON public."consultationMessages" USING btree (sender_id);


--
-- Name: idx_notification_created_at; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_notification_created_at ON public.notifications USING btree (created_at DESC);


--
-- Name: idx_notification_outbox_retry; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_notification_outbox_retry ON public.notification_outbox USING btree (retry_after, created_at, event_id);


--
-- Name: idx_notification_type; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_notification_type ON public.notifications USING btree (notification_type);


--
-- Name: idx_notification_user; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_notification_user ON public.notifications USING btree (user_id);


--
-- Name: idx_notification_user_created_at; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_notification_user_created_at ON public.notifications USING btree (user_id, created_at DESC);


--
-- Name: idx_notification_user_unread; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_notification_user_unread ON public.notifications USING btree (user_id, created_at DESC) WHERE (is_read = false);


--
-- Name: idx_patient_history_creator; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_patient_history_creator ON public."patientHistory" USING btree (created_by);


--
-- Name: idx_patient_history_patient_created; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_patient_history_patient_created ON public."patientHistory" USING btree (patient_id, created_at DESC, history_id DESC);


--
-- Name: idx_patient_relationships_guardian; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_patient_relationships_guardian ON public."patientRelationships" USING btree (guardian_id);


--
-- Name: idx_patient_relationships_guardian_status; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_patient_relationships_guardian_status ON public."patientRelationships" USING btree (patient_id, guardian_id, status);


--
-- Name: idx_patient_relationships_patient; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_patient_relationships_patient ON public."patientRelationships" USING btree (patient_id);


--
-- Name: idx_payment_appointment; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_payment_appointment ON public.payments USING btree (appointment_id);


--
-- Name: idx_payment_created_at; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_payment_created_at ON public.payments USING btree (created_at DESC);


--
-- Name: idx_payment_events_payment_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_payment_events_payment_id ON public.payment_events USING btree (payment_id);


--
-- Name: idx_payment_events_processing_status; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_payment_events_processing_status ON public.payment_events USING btree (processing_status);


--
-- Name: idx_payment_events_received_at; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_payment_events_received_at ON public.payment_events USING btree (received_at);


--
-- Name: idx_payment_lab_booking; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_payment_lab_booking ON public.payments USING btree (booking_id);


--
-- Name: idx_payment_payer; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_payment_payer ON public.payments USING btree (payer_id);


--
-- Name: idx_payment_payer_created_at; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_payment_payer_created_at ON public.payments USING btree (payer_id, created_at DESC);


--
-- Name: idx_payment_status; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_payment_status ON public.payments USING btree (status);


--
-- Name: idx_prescription_consultation; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_prescription_consultation ON public.prescriptions USING btree (consultation_id);


--
-- Name: idx_prescription_doctor; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_prescription_doctor ON public.prescriptions USING btree (doctor_id);


--
-- Name: idx_prescription_issued_at; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_prescription_issued_at ON public.prescriptions USING btree (issued_at);


--
-- Name: idx_prescription_previous; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_prescription_previous ON public.prescriptions USING btree (previous_prescription_id);


--
-- Name: idx_prescription_status; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_prescription_status ON public.prescriptions USING btree (status);


--
-- Name: idx_reminder_pending_time; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_reminder_pending_time ON public."medicationReminders" USING btree (reminder_time) WHERE ((status)::text = 'PENDING'::text);


--
-- Name: idx_reminder_status; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_reminder_status ON public."medicationReminders" USING btree (status);


--
-- Name: idx_reminder_time; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_reminder_time ON public."medicationReminders" USING btree (reminder_time);


--
-- Name: idx_schedule_dose_time; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_schedule_dose_time ON public."medicationSchedules" USING btree (dose_time);


--
-- Name: idx_schedule_medication; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_schedule_medication ON public."medicationSchedules" USING btree (medication_id);


--
-- Name: idx_schedule_medication_status; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_schedule_medication_status ON public."medicationSchedules" USING btree (medication_id, status);


--
-- Name: idx_schedule_previous; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_schedule_previous ON public."medicationSchedules" USING btree (previous_schedule_id);


--
-- Name: idx_schedule_status; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_schedule_status ON public."medicationSchedules" USING btree (status);


--
-- Name: idx_specimen_booking; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_specimen_booking ON public.specimens USING btree (booking_id);


--
-- Name: idx_specimen_collected_by; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_specimen_collected_by ON public.specimens USING btree (collected_by);


--
-- Name: idx_specimen_status; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_specimen_status ON public.specimens USING btree (status);


--
-- Name: idx_user_roles_role_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_user_roles_role_id ON public."userRoles" USING btree (role_id);


--
-- Name: medical_records_patient_date_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX medical_records_patient_date_idx ON public."medicalRecords" USING btree (patient_id, record_date DESC, record_id DESC);


--
-- Name: medical_records_uploader_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX medical_records_uploader_idx ON public."medicalRecords" USING btree (uploaded_by);


--
-- Name: medical_timeline_patient_date_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX medical_timeline_patient_date_idx ON public."medicalTimeline" USING btree (patient_id, event_date DESC, timeline_id DESC);


--
-- Name: medical_timeline_record_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX medical_timeline_record_idx ON public."medicalTimeline" USING btree (record_id);


--
-- Name: record_versions_creator_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX record_versions_creator_idx ON public."recordVersions" USING btree (created_by);


--
-- Name: uk_appointment_active_availability; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX uk_appointment_active_availability ON public.appointments USING btree (availability_id) WHERE ((status)::text = ANY ((ARRAY['REQUESTED'::character varying, 'CONFIRMED'::character varying])::text[]));


--
-- Name: uk_payment_active_appointment; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX uk_payment_active_appointment ON public.payments USING btree (appointment_id) WHERE ((appointment_id IS NOT NULL) AND ((status)::text = ANY ((ARRAY['PENDING'::character varying, 'SUCCESS'::character varying])::text[])));


--
-- Name: uk_payment_active_lab_booking; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX uk_payment_active_lab_booking ON public.payments USING btree (booking_id) WHERE ((booking_id IS NOT NULL) AND ((status)::text = ANY ((ARRAY['PENDING'::character varying, 'SUCCESS'::character varying])::text[])));


--
-- Name: uq_auth_factors_pending; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX uq_auth_factors_pending ON public."authFactors" USING btree (user_id, factor_type) WHERE ((status)::text = 'PENDING'::text);


--
-- Name: uq_auth_factors_token_challenge; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX uq_auth_factors_token_challenge ON public."authFactors" USING btree (factor_type, challenge_hash) WHERE ((challenge_hash IS NOT NULL) AND ((factor_type)::text = ANY ((ARRAY['PASSWORD_RESET'::character varying, 'EMAIL_VERIFICATION'::character varying])::text[])));


--
-- Name: uq_auth_factors_verified; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX uq_auth_factors_verified ON public."authFactors" USING btree (user_id, factor_type) WHERE ((status)::text = 'VERIFIED'::text);


--
-- Name: uq_payment_provider_order; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX uq_payment_provider_order ON public.payments USING btree (provider, provider_order_id) WHERE (provider_order_id IS NOT NULL);


--
-- Name: uq_users_email_lower; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX uq_users_email_lower ON public.users USING btree (lower((email)::text));


--
-- Name: verifications_doctor_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX verifications_doctor_idx ON public.verifications USING btree (doctor_id);


--
-- Name: verifications_lab_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX verifications_lab_idx ON public.verifications USING btree (lab_id);


--
-- Name: verifications_one_pending_doctor_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX verifications_one_pending_doctor_idx ON public.verifications USING btree (doctor_id) WHERE (((status)::text = 'PENDING'::text) AND (doctor_id IS NOT NULL));


--
-- Name: verifications_one_pending_lab_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX verifications_one_pending_lab_idx ON public.verifications USING btree (lab_id) WHERE (((status)::text = 'PENDING'::text) AND (lab_id IS NOT NULL));


--
-- Name: verifications_reviewer_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX verifications_reviewer_idx ON public.verifications USING btree (reviewed_by);


--
-- Name: verifications_status_date_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX verifications_status_date_idx ON public.verifications USING btree (status, created_at DESC, verification_id DESC);


--
-- Name: recordVersions immutable_record_version_content; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER immutable_record_version_content BEFORE UPDATE ON public."recordVersions" FOR EACH ROW EXECUTE FUNCTION public.prevent_record_version_content_update();


--
-- Name: appointments trg_appointment_price_immutable; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER trg_appointment_price_immutable BEFORE UPDATE ON public.appointments FOR EACH ROW EXECUTE FUNCTION public.prevent_appointment_price_change();


--
-- Name: auditLogs trg_audit_logs_append_only; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER trg_audit_logs_append_only BEFORE DELETE OR UPDATE ON public."auditLogs" FOR EACH ROW EXECUTE FUNCTION public.prevent_audit_log_modification();


--
-- Name: auditLogs trg_audit_logs_prevent_truncate; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER trg_audit_logs_prevent_truncate BEFORE TRUNCATE ON public."auditLogs" FOR EACH STATEMENT EXECUTE FUNCTION public.prevent_audit_log_modification();


--
-- Name: consentEvents trg_consent_events_append_only; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER trg_consent_events_append_only BEFORE DELETE OR UPDATE ON public."consentEvents" FOR EACH ROW EXECUTE FUNCTION public.prevent_consent_event_modification();


--
-- Name: consentEvents trg_consent_events_prevent_truncate; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER trg_consent_events_prevent_truncate BEFORE TRUNCATE ON public."consentEvents" FOR EACH STATEMENT EXECUTE FUNCTION public.prevent_consent_event_modification();


--
-- Name: patientHistory trg_patient_history_append_only; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER trg_patient_history_append_only BEFORE DELETE OR UPDATE ON public."patientHistory" FOR EACH ROW EXECUTE FUNCTION public.prevent_patient_history_modification();


--
-- Name: patientHistory trg_patient_history_prevent_truncate; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER trg_patient_history_prevent_truncate BEFORE TRUNCATE ON public."patientHistory" FOR EACH STATEMENT EXECUTE FUNCTION public.prevent_patient_history_modification();


--
-- Name: payments trg_prevent_payment_deletion; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER trg_prevent_payment_deletion BEFORE DELETE ON public.payments FOR EACH ROW EXECUTE FUNCTION public.prevent_payment_deletion();


--
-- Name: clinicalNotes trg_protect_finalized_clinical_note; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER trg_protect_finalized_clinical_note BEFORE DELETE OR UPDATE ON public."clinicalNotes" FOR EACH ROW EXECUTE FUNCTION public.protect_finalized_clinical_note();


--
-- Name: prescriptions trg_protect_issued_prescription; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER trg_protect_issued_prescription BEFORE DELETE OR UPDATE ON public.prescriptions FOR EACH ROW EXECUTE FUNCTION public.protect_issued_prescription();


--
-- Name: prescriptionItems trg_protect_issued_prescription_item; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER trg_protect_issued_prescription_item BEFORE INSERT OR DELETE OR UPDATE ON public."prescriptionItems" FOR EACH ROW EXECUTE FUNCTION public.protect_issued_prescription_item();


--
-- Name: labBookings trg_protect_lab_booking_price; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER trg_protect_lab_booking_price BEFORE UPDATE ON public."labBookings" FOR EACH ROW EXECUTE FUNCTION public.protect_lab_booking_price();


--
-- Name: labResults trg_protect_lab_result; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER trg_protect_lab_result BEFORE INSERT OR DELETE OR UPDATE ON public."labResults" FOR EACH ROW EXECUTE FUNCTION public.protect_lab_result();


--
-- Name: payments trg_protect_payment_data; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER trg_protect_payment_data BEFORE UPDATE ON public.payments FOR EACH ROW EXECUTE FUNCTION public.protect_payment_data();


--
-- Name: payments trg_protect_payment_gateway_identifiers; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER trg_protect_payment_gateway_identifiers BEFORE UPDATE ON public.payments FOR EACH ROW EXECUTE FUNCTION public.protect_payment_gateway_identifiers();


--
-- Name: prescriptions trg_validate_prescription_issuance; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER trg_validate_prescription_issuance BEFORE INSERT OR UPDATE ON public.prescriptions FOR EACH ROW EXECUTE FUNCTION public.validate_prescription_issuance();


--
-- Name: aiConversations aiConversations_created_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."aiConversations"
    ADD CONSTRAINT "aiConversations_created_by_fkey" FOREIGN KEY (created_by) REFERENCES public.users(user_id);


--
-- Name: aiConversations aiConversations_patient_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."aiConversations"
    ADD CONSTRAINT "aiConversations_patient_id_fkey" FOREIGN KEY (patient_id) REFERENCES public."patientProfiles"(patient_id);


--
-- Name: aiJobs aiJobs_record_version_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."aiJobs"
    ADD CONSTRAINT "aiJobs_record_version_id_fkey" FOREIGN KEY (record_version_id) REFERENCES public."recordVersions"(record_version_id);


--
-- Name: aiJobs aiJobs_requested_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."aiJobs"
    ADD CONSTRAINT "aiJobs_requested_by_fkey" FOREIGN KEY (requested_by) REFERENCES public.users(user_id);


--
-- Name: complaints complaints_resolved_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.complaints
    ADD CONSTRAINT complaints_resolved_by_fkey FOREIGN KEY (resolved_by) REFERENCES public.users(user_id);


--
-- Name: complaints complaints_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.complaints
    ADD CONSTRAINT complaints_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(user_id);


--
-- Name: emergencyAccessGrants emergencyAccessGrants_request_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."emergencyAccessGrants"
    ADD CONSTRAINT "emergencyAccessGrants_request_id_fkey" FOREIGN KEY (request_id) REFERENCES public."emergencyAccessRequests"(request_id);


--
-- Name: emergencyAccessGrants emergencyAccessGrants_reviewed_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."emergencyAccessGrants"
    ADD CONSTRAINT "emergencyAccessGrants_reviewed_by_fkey" FOREIGN KEY (reviewed_by) REFERENCES public.users(user_id);


--
-- Name: emergencyAccessRequests emergencyAccessRequests_decided_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."emergencyAccessRequests"
    ADD CONSTRAINT "emergencyAccessRequests_decided_by_fkey" FOREIGN KEY (decided_by) REFERENCES public.users(user_id);


--
-- Name: emergencyAccessRequests emergencyAccessRequests_professional_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."emergencyAccessRequests"
    ADD CONSTRAINT "emergencyAccessRequests_professional_id_fkey" FOREIGN KEY (professional_id) REFERENCES public.users(user_id);


--
-- Name: emergencyAccessRequests emergencyAccessRequests_qr_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."emergencyAccessRequests"
    ADD CONSTRAINT "emergencyAccessRequests_qr_id_fkey" FOREIGN KEY (qr_id) REFERENCES public."emergencyQrTokens"(qr_id);


--
-- Name: emergencyProfiles emergencyProfiles_patient_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."emergencyProfiles"
    ADD CONSTRAINT "emergencyProfiles_patient_id_fkey" FOREIGN KEY (patient_id) REFERENCES public."patientProfiles"(patient_id);


--
-- Name: emergencyQrTokens emergencyQrTokens_emergency_profile_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."emergencyQrTokens"
    ADD CONSTRAINT "emergencyQrTokens_emergency_profile_id_fkey" FOREIGN KEY (emergency_profile_id) REFERENCES public."emergencyProfiles"(emergency_profile_id);


--
-- Name: appointments fk_appointment_availability; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.appointments
    ADD CONSTRAINT fk_appointment_availability FOREIGN KEY (availability_id) REFERENCES public."doctorAvailability"(availability_id) ON DELETE RESTRICT;


--
-- Name: appointments fk_appointment_patient; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.appointments
    ADD CONSTRAINT fk_appointment_patient FOREIGN KEY (patient_id) REFERENCES public."patientProfiles"(patient_id);


--
-- Name: auditLogs fk_audit_logs_actor; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."auditLogs"
    ADD CONSTRAINT fk_audit_logs_actor FOREIGN KEY (actor_id) REFERENCES public.users(user_id);


--
-- Name: auditLogs fk_audit_logs_patient; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."auditLogs"
    ADD CONSTRAINT fk_audit_logs_patient FOREIGN KEY (patient_id) REFERENCES public."patientProfiles"(patient_id);


--
-- Name: authFactors fk_auth_factors_user; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."authFactors"
    ADD CONSTRAINT fk_auth_factors_user FOREIGN KEY (user_id) REFERENCES public.users(user_id);


--
-- Name: authSessions fk_auth_sessions_user; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."authSessions"
    ADD CONSTRAINT fk_auth_sessions_user FOREIGN KEY (user_id) REFERENCES public.users(user_id);


--
-- Name: doctorAvailability fk_availability_doctor; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."doctorAvailability"
    ADD CONSTRAINT fk_availability_doctor FOREIGN KEY (doctor_id) REFERENCES public."doctorProfiles"(doctor_id) ON DELETE RESTRICT;


--
-- Name: labBookings fk_booking_lab_test; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."labBookings"
    ADD CONSTRAINT fk_booking_lab_test FOREIGN KEY (test_id) REFERENCES public."labTests"(test_id) ON DELETE RESTRICT;


--
-- Name: clinicalNotes fk_clinical_note_consultation; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."clinicalNotes"
    ADD CONSTRAINT fk_clinical_note_consultation FOREIGN KEY (consultation_id) REFERENCES public.consultations(consultation_id) ON DELETE RESTRICT;


--
-- Name: clinicalNotes fk_clinical_note_doctor; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."clinicalNotes"
    ADD CONSTRAINT fk_clinical_note_doctor FOREIGN KEY (doctor_id) REFERENCES public."doctorProfiles"(doctor_id) ON DELETE RESTRICT;


--
-- Name: clinicalNotes fk_clinical_note_previous; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."clinicalNotes"
    ADD CONSTRAINT fk_clinical_note_previous FOREIGN KEY (previous_note_id, consultation_id) REFERENCES public."clinicalNotes"(note_id, consultation_id) ON DELETE RESTRICT;


--
-- Name: consentEvents fk_consent_events_actor; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."consentEvents"
    ADD CONSTRAINT fk_consent_events_actor FOREIGN KEY (actor_id) REFERENCES public.users(user_id);


--
-- Name: consentEvents fk_consent_events_consent; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."consentEvents"
    ADD CONSTRAINT fk_consent_events_consent FOREIGN KEY (consent_id) REFERENCES public.consents(consent_id);


--
-- Name: consents fk_consents_grantor; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.consents
    ADD CONSTRAINT fk_consents_grantor FOREIGN KEY (granted_by) REFERENCES public.users(user_id);


--
-- Name: consents fk_consents_medical_record_patient; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.consents
    ADD CONSTRAINT fk_consents_medical_record_patient FOREIGN KEY (record_id, patient_id) REFERENCES public."medicalRecords"(record_id, patient_id) ON UPDATE RESTRICT ON DELETE RESTRICT;


--
-- Name: consents fk_consents_patient; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.consents
    ADD CONSTRAINT fk_consents_patient FOREIGN KEY (patient_id) REFERENCES public."patientProfiles"(patient_id);


--
-- Name: consents fk_consents_recipient; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.consents
    ADD CONSTRAINT fk_consents_recipient FOREIGN KEY (recipient_id) REFERENCES public.users(user_id);


--
-- Name: consultations fk_consultation_appointment; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.consultations
    ADD CONSTRAINT fk_consultation_appointment FOREIGN KEY (appointment_id) REFERENCES public.appointments(appointment_id) ON DELETE RESTRICT;


--
-- Name: consultationMessages fk_consultation_sender; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."consultationMessages"
    ADD CONSTRAINT fk_consultation_sender FOREIGN KEY (sender_id) REFERENCES public.users(user_id);


--
-- Name: delegations fk_delegations_creator; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.delegations
    ADD CONSTRAINT fk_delegations_creator FOREIGN KEY (created_by) REFERENCES public.users(user_id);


--
-- Name: delegations fk_delegations_delegate; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.delegations
    ADD CONSTRAINT fk_delegations_delegate FOREIGN KEY (delegate_id) REFERENCES public.users(user_id);


--
-- Name: delegations fk_delegations_patient; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.delegations
    ADD CONSTRAINT fk_delegations_patient FOREIGN KEY (patient_id) REFERENCES public."patientProfiles"(patient_id);


--
-- Name: doctorProfiles fk_doctor_owner; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."doctorProfiles"
    ADD CONSTRAINT fk_doctor_owner FOREIGN KEY (user_id) REFERENCES public.users(user_id);


--
-- Name: doseReports fk_dose_report_actor; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."doseReports"
    ADD CONSTRAINT fk_dose_report_actor FOREIGN KEY (reported_by) REFERENCES public.users(user_id);


--
-- Name: doseReports fk_dose_report_schedule; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."doseReports"
    ADD CONSTRAINT fk_dose_report_schedule FOREIGN KEY (schedule_id) REFERENCES public."medicationSchedules"(schedule_id) ON DELETE RESTRICT;


--
-- Name: emergencyContacts fk_emergency_contacts_patient; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."emergencyContacts"
    ADD CONSTRAINT fk_emergency_contacts_patient FOREIGN KEY (patient_id) REFERENCES public."patientProfiles"(patient_id);


--
-- Name: prescriptionItems fk_item_prescription; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."prescriptionItems"
    ADD CONSTRAINT fk_item_prescription FOREIGN KEY (prescription_id) REFERENCES public.prescriptions(prescription_id) ON DELETE RESTRICT;


--
-- Name: labBookings fk_lab_booking_patient; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."labBookings"
    ADD CONSTRAINT fk_lab_booking_patient FOREIGN KEY (patient_id) REFERENCES public."patientProfiles"(patient_id);


--
-- Name: labResults fk_lab_result_creator; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."labResults"
    ADD CONSTRAINT fk_lab_result_creator FOREIGN KEY (created_by) REFERENCES public.users(user_id);


--
-- Name: labResults fk_lab_result_record_version; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."labResults"
    ADD CONSTRAINT fk_lab_result_record_version FOREIGN KEY (record_version_id) REFERENCES public."recordVersions"(record_version_id);


--
-- Name: labResults fk_lab_result_validator; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."labResults"
    ADD CONSTRAINT fk_lab_result_validator FOREIGN KEY (validated_by) REFERENCES public.users(user_id);


--
-- Name: labStaff fk_lab_staff_user; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."labStaff"
    ADD CONSTRAINT fk_lab_staff_user FOREIGN KEY (user_id) REFERENCES public.users(user_id);


--
-- Name: laboratories fk_laboratory_owner; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.laboratories
    ADD CONSTRAINT fk_laboratory_owner FOREIGN KEY (owner_id) REFERENCES public.users(user_id);


--
-- Name: medications fk_medication_patient; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.medications
    ADD CONSTRAINT fk_medication_patient FOREIGN KEY (patient_id) REFERENCES public."patientProfiles"(patient_id);


--
-- Name: medications fk_medication_prescription_item; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.medications
    ADD CONSTRAINT fk_medication_prescription_item FOREIGN KEY (prescription_item_id) REFERENCES public."prescriptionItems"(item_id) ON DELETE RESTRICT;


--
-- Name: consultationMessages fk_message_consultation; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."consultationMessages"
    ADD CONSTRAINT fk_message_consultation FOREIGN KEY (consultation_id) REFERENCES public.consultations(consultation_id) ON DELETE RESTRICT;


--
-- Name: notifications fk_notification_user; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.notifications
    ADD CONSTRAINT fk_notification_user FOREIGN KEY (user_id) REFERENCES public.users(user_id);


--
-- Name: notification_outbox fk_outbox_recipient; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.notification_outbox
    ADD CONSTRAINT fk_outbox_recipient FOREIGN KEY (recipient_id) REFERENCES public.users(user_id);


--
-- Name: patientHistory fk_patient_history_creator; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."patientHistory"
    ADD CONSTRAINT fk_patient_history_creator FOREIGN KEY (created_by) REFERENCES public.users(user_id);


--
-- Name: patientHistory fk_patient_history_patient; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."patientHistory"
    ADD CONSTRAINT fk_patient_history_patient FOREIGN KEY (patient_id) REFERENCES public."patientProfiles"(patient_id);


--
-- Name: patientHistory fk_patient_history_previous; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."patientHistory"
    ADD CONSTRAINT fk_patient_history_previous FOREIGN KEY (previous_history_id, patient_id) REFERENCES public."patientHistory"(history_id, patient_id);


--
-- Name: patientProfiles fk_patient_profiles_user; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."patientProfiles"
    ADD CONSTRAINT fk_patient_profiles_user FOREIGN KEY (user_id) REFERENCES public.users(user_id);


--
-- Name: patientRelationships fk_patient_relationships_guardian; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."patientRelationships"
    ADD CONSTRAINT fk_patient_relationships_guardian FOREIGN KEY (guardian_id) REFERENCES public.users(user_id);


--
-- Name: patientRelationships fk_patient_relationships_patient; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."patientRelationships"
    ADD CONSTRAINT fk_patient_relationships_patient FOREIGN KEY (patient_id) REFERENCES public."patientProfiles"(patient_id);


--
-- Name: patientRelationships fk_patient_relationships_verifier; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."patientRelationships"
    ADD CONSTRAINT fk_patient_relationships_verifier FOREIGN KEY (verified_by) REFERENCES public.users(user_id);


--
-- Name: payments fk_payment_appointment; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.payments
    ADD CONSTRAINT fk_payment_appointment FOREIGN KEY (appointment_id) REFERENCES public.appointments(appointment_id) ON DELETE RESTRICT;


--
-- Name: payment_events fk_payment_event_payment; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.payment_events
    ADD CONSTRAINT fk_payment_event_payment FOREIGN KEY (payment_id) REFERENCES public.payments(payment_id) ON DELETE RESTRICT;


--
-- Name: payments fk_payment_lab_booking; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.payments
    ADD CONSTRAINT fk_payment_lab_booking FOREIGN KEY (booking_id) REFERENCES public."labBookings"(booking_id) ON DELETE RESTRICT;


--
-- Name: payments fk_payment_payer; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.payments
    ADD CONSTRAINT fk_payment_payer FOREIGN KEY (payer_id) REFERENCES public.users(user_id);


--
-- Name: prescriptions fk_prescription_consultation; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.prescriptions
    ADD CONSTRAINT fk_prescription_consultation FOREIGN KEY (consultation_id) REFERENCES public.consultations(consultation_id) ON DELETE RESTRICT;


--
-- Name: prescriptions fk_prescription_doctor; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.prescriptions
    ADD CONSTRAINT fk_prescription_doctor FOREIGN KEY (doctor_id) REFERENCES public."doctorProfiles"(doctor_id) ON DELETE RESTRICT;


--
-- Name: prescriptions fk_prescription_previous; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.prescriptions
    ADD CONSTRAINT fk_prescription_previous FOREIGN KEY (previous_prescription_id, consultation_id) REFERENCES public.prescriptions(prescription_id, consultation_id) ON DELETE RESTRICT;


--
-- Name: medicationReminders fk_reminder_schedule; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."medicationReminders"
    ADD CONSTRAINT fk_reminder_schedule FOREIGN KEY (schedule_id) REFERENCES public."medicationSchedules"(schedule_id) ON DELETE RESTRICT;


--
-- Name: labResults fk_result_booking; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."labResults"
    ADD CONSTRAINT fk_result_booking FOREIGN KEY (booking_id) REFERENCES public."labBookings"(booking_id) ON DELETE RESTRICT;


--
-- Name: labResults fk_result_previous; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."labResults"
    ADD CONSTRAINT fk_result_previous FOREIGN KEY (previous_result_id, booking_id) REFERENCES public."labResults"(result_id, booking_id) ON DELETE RESTRICT;


--
-- Name: medicationSchedules fk_schedule_medication; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."medicationSchedules"
    ADD CONSTRAINT fk_schedule_medication FOREIGN KEY (medication_id) REFERENCES public.medications(medication_id) ON DELETE RESTRICT;


--
-- Name: medicationSchedules fk_schedule_previous; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."medicationSchedules"
    ADD CONSTRAINT fk_schedule_previous FOREIGN KEY (previous_schedule_id, medication_id) REFERENCES public."medicationSchedules"(schedule_id, medication_id) ON DELETE RESTRICT;


--
-- Name: specimens fk_specimen_booking; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.specimens
    ADD CONSTRAINT fk_specimen_booking FOREIGN KEY (booking_id) REFERENCES public."labBookings"(booking_id) ON DELETE RESTRICT;


--
-- Name: specimens fk_specimen_collector; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.specimens
    ADD CONSTRAINT fk_specimen_collector FOREIGN KEY (collected_by) REFERENCES public.users(user_id);


--
-- Name: labStaff fk_staff_laboratory; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."labStaff"
    ADD CONSTRAINT fk_staff_laboratory FOREIGN KEY (lab_id) REFERENCES public.laboratories(lab_id) ON DELETE RESTRICT;


--
-- Name: labTests fk_test_laboratory; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."labTests"
    ADD CONSTRAINT fk_test_laboratory FOREIGN KEY (lab_id) REFERENCES public.laboratories(lab_id) ON DELETE RESTRICT;


--
-- Name: userRoles fk_user_roles_role; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."userRoles"
    ADD CONSTRAINT fk_user_roles_role FOREIGN KEY (role_id) REFERENCES public.roles(role_id);


--
-- Name: userRoles fk_user_roles_user; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."userRoles"
    ADD CONSTRAINT fk_user_roles_user FOREIGN KEY (user_id) REFERENCES public.users(user_id);


--
-- Name: medicalRecords medicalRecords_patient_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."medicalRecords"
    ADD CONSTRAINT "medicalRecords_patient_id_fkey" FOREIGN KEY (patient_id) REFERENCES public."patientProfiles"(patient_id);


--
-- Name: medicalRecords medicalRecords_uploaded_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."medicalRecords"
    ADD CONSTRAINT "medicalRecords_uploaded_by_fkey" FOREIGN KEY (uploaded_by) REFERENCES public.users(user_id);


--
-- Name: medicalTimeline medicalTimeline_patient_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."medicalTimeline"
    ADD CONSTRAINT "medicalTimeline_patient_id_fkey" FOREIGN KEY (patient_id) REFERENCES public."patientProfiles"(patient_id);


--
-- Name: medicalTimeline medical_timeline_record_patient_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."medicalTimeline"
    ADD CONSTRAINT medical_timeline_record_patient_fk FOREIGN KEY (record_id, patient_id) REFERENCES public."medicalRecords"(record_id, patient_id);


--
-- Name: recordVersions recordVersions_created_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."recordVersions"
    ADD CONSTRAINT "recordVersions_created_by_fkey" FOREIGN KEY (created_by) REFERENCES public.users(user_id);


--
-- Name: recordVersions recordVersions_record_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."recordVersions"
    ADD CONSTRAINT "recordVersions_record_id_fkey" FOREIGN KEY (record_id) REFERENCES public."medicalRecords"(record_id);


--
-- Name: verifications verifications_doctor_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.verifications
    ADD CONSTRAINT verifications_doctor_id_fkey FOREIGN KEY (doctor_id) REFERENCES public."doctorProfiles"(doctor_id);


--
-- Name: verifications verifications_lab_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.verifications
    ADD CONSTRAINT verifications_lab_id_fkey FOREIGN KEY (lab_id) REFERENCES public.laboratories(lab_id);


--
-- Name: verifications verifications_reviewed_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.verifications
    ADD CONSTRAINT verifications_reviewed_by_fkey FOREIGN KEY (reviewed_by) REFERENCES public.users(user_id);


--
-- PostgreSQL database dump complete
--

\unrestrict WLDXuLmOa4kH3ETJ7FDvWzGpxqJqws6mun30pfNg6IOYJyUqVI2l5Pm1GznNa7u

