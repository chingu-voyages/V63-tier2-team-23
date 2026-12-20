alter table public.attendees
add column first_time_attendee boolean;

create unique index attendees_event_email_unique
on public.attendees (event_id, lower(btrim(email)))
where email is not null;