-- MIGRATE: 21_policy_deployment_state_machine.sql
-- ENFORCE DEPLOYMENT STATE MACHINE IN BACKEND

CREATE OR REPLACE FUNCTION fn_validate_policy_deployment_transition()
RETURNS TRIGGER AS $$
DECLARE
    prev_status TEXT;
    allowed_next TEXT[];
BEGIN
    -- Fallback to 'pending' if OLD is null (on INSERT)
    IF OLD IS NULL THEN
        prev_status := 'pending';
    ELSE
        prev_status := OLD.deployment_status;
    END IF;
    
    -- Define allowed transitions
    CASE prev_status
        WHEN 'pending' THEN allowed_next := ARRAY['simulated', 'pilot', 'cancelled'];
        WHEN 'simulated' THEN allowed_next := ARRAY['pilot', 'rolling_out', 'active', 'failed', 'cancelled'];
        WHEN 'pilot' THEN allowed_next := ARRAY['rolling_out', 'active', 'failed', 'paused', 'cancelled'];
        WHEN 'rolling_out' THEN allowed_next := ARRAY['active', 'failed', 'paused', 'cancelled'];
        WHEN 'active' THEN allowed_next := ARRAY['rollback_pending'];
        WHEN 'paused' THEN allowed_next := ARRAY['rolling_out', 'active', 'failed', 'cancelled'];
        WHEN 'failed' THEN allowed_next := ARRAY['rollback_pending', 'cancelled'];
        WHEN 'rollback_pending' THEN allowed_next := ARRAY['rolled_back'];
        WHEN 'rolled_back' THEN allowed_next := ARRAY[]::TEXT[];
        WHEN 'cancelled' THEN allowed_next := ARRAY[]::TEXT[];
        ELSE allowed_next := ARRAY[]::TEXT[];
    END CASE;

    -- Validate transition
    IF NEW.deployment_status IS DISTINCT FROM prev_status THEN
        IF NOT (NEW.deployment_status = ANY(allowed_next)) THEN
            RAISE EXCEPTION 'Invalid policy deployment transition from % to %', prev_status, NEW.deployment_status;
        END IF;
    END IF;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS tr_validate_policy_deployment_transition ON brain_policy_deployments;
CREATE TRIGGER tr_validate_policy_deployment_transition
BEFORE UPDATE OR INSERT ON brain_policy_deployments
FOR EACH ROW
EXECUTE FUNCTION fn_validate_policy_deployment_transition();
