create type public.attendee_status as enum ('registered', 'cancelled');

create table public.attendees (
    id bigint generated always as identity primary key ,
    event_id uuid not null references public.events (id) on delete cascade ,
    registration_number integer not null default 0,
    registration_id text generated always as (
        case
            when registration_number < 1000 then lpad(registration_number::text, 3, '0')
            else registration_number::text
        end
    ) stored,
    name text not null check ( char_length(btrim(name)) > 0 ),
    email text check (email is null or char_length(btrim(email)) > 0),
    status public.attendee_status not null default 'registered',
    created_at timestamptz not null default now(),

    constraint attendees_event_number_unique unique (event_id, registration_number)
);

create function public.set_attendee_registration_number()
    returns trigger
    language plpgsql
set search_path = ''
as $$
begin
    -- Serialize inserts for the same event so two people adding attendees at once
    -- cannot receive the same number
    perform pg_advisory_xact_lock(hashtextextended(new.event_id::text, 0));

select coalesce(max(registration_number), 0) + 1
into new.registration_number
from public.attendees
where event_id = new.event_id;

return new;
end;
$$;

create trigger attendees_set_registration_number
    before insert on public.attendees
    for each row
    execute function public.set_attendee_registration_number();


create index attendees_event_id_idx on public.attendees (event_id);


alter table public.attendees enable row level security;

create policy "Users can read attendees of their own events"
    on public.attendees for select to authenticated
                                       using (exists (
                                       select 1 from public.events e
                                       where e.id = attendees.event_id
                                       and e.user_id = (select auth.uid())
                                       ));

create policy "Users can add attendees to their own events"
    on public.attendees for insert to authenticated
    with check (exists (
        select 1 from public.events e
        where e.id = attendees.event_id
          and e.user_id = (select auth.uid())
    ));

create policy "Users can update attendees of their own events"
    on public.attendees for update to authenticated
                                              using (exists (
                                              select 1 from public.events e
                                              where e.id = attendees.event_id
                                              and e.user_id = (select auth.uid())
                                              ))
                            with check (exists (
                                              select 1 from public.events e
                                              where e.id = attendees.event_id
                                              and e.user_id = (select auth.uid())
                                              ));

create policy "Users can delete attendees of their own events"
    on public.attendees for delete to authenticated
    using (exists (
        select 1 from public.events e
        where e.id = attendees.event_id
          and e.user_id = (select auth.uid())
    ));

grant select, insert, update, delete on table public.attendees to authenticated, service_role;