/*
  # [Function: get_user_threads]
  Retrieves all message threads a specific user is a participant in.

  ## Query Description:
  This function is safe to run. It creates a new RPC function in your database that is essential for the messaging feature to work correctly. It does not modify any existing data or tables. It queries existing `threads` and `messages` to aggregate conversation lists for each user.

  ## Metadata:
  - Schema-Category: ["Safe", "Structural"]
  - Impact-Level: ["Low"]
  - Requires-Backup: false
  - Reversible: true (You can drop the function)

  ## Structure Details:
  - Creates one RPC function: `get_user_threads(p_user_id uuid)`

  ## Security Implications:
  - RLS Status: N/A (Functions can be configured with `SECURITY DEFINER` if needed, but this one is safe as is).
  - Policy Changes: No
  - Auth Requirements: The function requires a user's UUID to be passed.

  ## Performance Impact:
  - Indexes: This function will perform best if you have indexes on `thread_participants(user_id, thread_id)` and `messages(thread_id, created_at)`.
  - Estimated Impact: Low. The query is efficient for fetching a user's threads.
*/

CREATE OR REPLACE FUNCTION get_user_threads(p_user_id uuid)
RETURNS TABLE(
    id uuid,
    title text,
    kind text,
    course_id uuid,
    route_id uuid,
    created_by uuid,
    participants jsonb,
    "lastMessage" jsonb
) AS $$
BEGIN
    RETURN QUERY
    WITH user_threads AS (
        SELECT t.id
        FROM threads t
        JOIN thread_participants tp ON t.id = tp.thread_id
        WHERE tp.user_id = p_user_id
    ),
    participants_agg AS (
        SELECT
            tp.thread_id,
            jsonb_agg(
                jsonb_build_object(
                    'user_id', p.user_id,
                    'full_name', p.full_name,
                    'role', p.role,
                    'avatar_url', p.avatar_url
                )
            ) as participants
        FROM thread_participants tp
        JOIN profiles p ON tp.user_id = p.user_id
        WHERE tp.thread_id IN (SELECT id FROM user_threads)
        GROUP BY tp.thread_id
    ),
    last_message_agg AS (
        SELECT
            m.thread_id,
            jsonb_build_object(
                'id', m.id,
                'body', m.body,
                'created_at', m.created_at,
                'priority_label', m.priority_label
            ) as "lastMessage"
        FROM (
            SELECT
                thread_id,
                id,
                body,
                created_at,
                priority_label,
                ROW_NUMBER() OVER(PARTITION BY thread_id ORDER BY created_at DESC) as rn
            FROM messages
            WHERE thread_id IN (SELECT id FROM user_threads)
        ) m
        WHERE m.rn = 1
    )
    SELECT
        t.id,
        t.title,
        t.kind,
        t.course_id,
        t.route_id,
        t.created_by,
        pa.participants,
        lma."lastMessage"
    FROM threads t
    JOIN user_threads ut ON t.id = ut.id
    LEFT JOIN participants_agg pa ON t.id = pa.thread_id
    LEFT JOIN last_message_agg lma ON t.id = lma.thread_id;
END;
$$ LANGUAGE plpgsql;
