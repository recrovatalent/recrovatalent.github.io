# Schema notes — read before touching the database

## profiles is readable only through its column grants

The `profiles` table has no table-level read grant for `anon` or `authenticated`. Its reads are allowed column by column, and the sensitive fields (email settings, birth date, contact email, show-email, username, suspension state, admin flag) are deliberately not granted to either role. The public set is the profile fields a visitor is meant to see.

The read policy on `profiles` (`p_read`, permissive, `using (true)`) is load-bearing: without a permissive read policy, Postgres returns no rows at all even though the column grants exist, and every profile screen goes blank. Do not drop it and do not replace it with a narrower rule without testing a signed-in profile screen and the signed-out profile view afterwards.

Consequences for schema changes:

- Adding a column to `profiles` does not publish it. Granting it does.
- Before granting any column on `profiles` to `anon` or `authenticated`, decide explicitly whether it belongs in the public set. If the answer is "only in some contexts", put it behind a function instead.
- `public.public_profile(uuid)` is the fixed-shape reader used by the signed-out profile and job views. It returns only the public fields and cannot list, batch or enumerate. New public fields belong there first, not in a table grant.
- Check the current state with:

```sql
select grantee, column_name
from information_schema.column_privileges
where table_name = 'profiles' and privilege_type = 'SELECT';
```

`has_table_privilege` reports false for this table and will mislead you: it does not see column grants.

## Other closed surfaces

`applications`, `messages` and `job_stages` have no anonymous read grant. `contact_messages` allows anonymous insert only (the contact form). Jobs are readable anonymously, limited by the row rule to `is_test = false`.
