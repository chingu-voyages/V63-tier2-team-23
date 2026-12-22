begin;

do $$
declare
  demo_user_id constant uuid := '00000000-0000-4000-8000-000000000100';
begin
  insert into auth.users (
    instance_id,
    id,
    aud,
    role,
    email,
    encrypted_password,
    email_confirmed_at,
    raw_app_meta_data,
    raw_user_meta_data,
    created_at,
    updated_at,
    is_sso_user,
    is_anonymous,
    confirmation_token,
    recovery_token,
    email_change_token_new,
    email_change,
    phone_change,
    phone_change_token,
    email_change_token_current,
    reauthentication_token
  ) values (
    '00000000-0000-0000-0000-000000000000',
    demo_user_id,
    'authenticated',
    'authenticated',
    'demo@example.com',
    extensions.crypt('password', extensions.gen_salt('bf')),
    now(),
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{"display_name":"Demo User"}'::jsonb,
    now(),
    now(),
    false,
    false,
    '',
    '',
    '',
    '',
    '',
    '',
    '',
    ''
  )
  on conflict (id) do update set
    email = excluded.email,
    encrypted_password = excluded.encrypted_password,
    email_confirmed_at = excluded.email_confirmed_at,
    raw_app_meta_data = excluded.raw_app_meta_data,
    raw_user_meta_data = excluded.raw_user_meta_data,
    updated_at = now(),
    is_sso_user = false,
    is_anonymous = false,
    confirmation_token = '',
    recovery_token = '',
    email_change_token_new = '',
    email_change = '',
    phone_change = '',
    phone_change_token = '',
    email_change_token_current = '',
    reauthentication_token = '';

  insert into auth.identities (
    provider_id,
    user_id,
    identity_data,
    provider,
    last_sign_in_at,
    created_at,
    updated_at
  ) values (
    demo_user_id::text,
    demo_user_id,
    jsonb_build_object(
      'sub', demo_user_id::text,
      'email', 'demo@example.com',
      'email_verified', true,
      'phone_verified', false
    ),
    'email',
    now(),
    now(),
    now()
  )
  on conflict (provider_id, provider) do update set
    user_id = excluded.user_id,
    identity_data = excluded.identity_data,
    updated_at = now();
end;
$$;

insert into public.events (
  id,
  user_id,
  title,
  description,
  event_date,
  start_time,
  end_time,
  event_type,
  location,
  meeting_link,
  capacity
)
select
  ('00000000-0000-4000-8000-' || lpad(event_number::text, 12, '0'))::uuid,
  '00000000-0000-4000-8000-000000000100'::uuid,
  format('Demo Event %s: %s', event_number, event_name),
  format('A sample event for the demo account featuring %s.', lower(event_name)),
  case
    when event_number <= 5 then current_date - event_number
    else current_date + (event_number - 5)
  end,
  time '09:00',
  time '17:00',
  case when event_number % 2 = 0 then 'online'::public.event_type
       else 'in_person'::public.event_type end,
    case when event_number % 2 = 0 then null
      else (array['North Hall', 'Riverside Center', 'Civic Auditorium', 'The Workshop'])[1 + ((event_number - 1) % 4)] end,
  case when event_number % 2 = 0
       then format('https://example.com/events/demo-%s', event_number)
       else null end,
  100
from generate_series(1, 20) as event_numbers(event_number)
cross join lateral (
  values ((array[
    'Community Meetup', 'Design Forum', 'Product Workshop', 'Tech Roundtable',
    'Creative Exchange', 'Founders Breakfast', 'Data Summit', 'Learning Lab',
    'Local Impact Night', 'Ideas Conference', 'Open Source Social', 'Career Fair',
    'Marketing Clinic', 'Innovation Day', 'Customer Gathering', 'Arts Showcase',
    'Wellness Session', 'Startup Demo Day', 'Research Symposium', 'Volunteer Day'
  ])[event_number])
) as event_names(event_name)
on conflict (id) do update set
  user_id = excluded.user_id,
  title = excluded.title,
  description = excluded.description,
  event_date = excluded.event_date,
  start_time = excluded.start_time,
  end_time = excluded.end_time,
  event_type = excluded.event_type,
  location = excluded.location,
  meeting_link = excluded.meeting_link,
  capacity = excluded.capacity;

insert into public.attendees (
  event_id,
  name,
  email,
  status,
  referral_source,
  age_range,
  industry,
  location,
  checked_in_at,
  first_time_attendee
)
select
  e.id,
  format('%s %s %s',
    (array['Alex', 'Jordan', 'Taylor', 'Morgan', 'Casey', 'Riley', 'Avery', 'Jamie', 'Cameron', 'Drew'])[1 + floor(random() * 10)::int],
    (array['Bennett', 'Carter', 'Diaz', 'Ellis', 'Foster', 'Gray', 'Hayes', 'James', 'Kim', 'Lopez'])[1 + floor(random() * 10)::int],
    attendee_number
  ),
  format('demo+%s-%s@example.com', e.id, attendee_number),
  'registered'::public.attendee_status,
  (array['email', 'social_media', 'referral', 'website', 'other']::public.attendee_referral_source[])[1 + floor(random() * 5)::int],
  (array['18_24', '25_34', '35_44', '45_54', '55_plus']::public.attendee_age_range[])[1 + floor(random() * 5)::int],
  (array['technology', 'finance', 'healthcare', 'education', 'media_marketing', 'retail', 'public_nonprofit', 'other']::public.attendee_industry[])[1 + floor(random() * 8)::int],
  (array['New York', 'Chicago', 'Austin', 'Seattle', 'Denver', 'Boston'])[1 + floor(random() * 6)::int],
  case when attendee_number <= 35 then now() - random() * interval '2 hours' else null end,
  random() < 0.5
from public.events as e
cross join generate_series(1, 50) as attendee_numbers(attendee_number)
where e.user_id = '00000000-0000-4000-8000-000000000100'::uuid
  and e.id between '00000000-0000-4000-8000-000000000001'::uuid
               and '00000000-0000-4000-8000-000000000020'::uuid
on conflict do nothing;

insert into public.promos (event_id, subject, body, caption, request_message)
select
  e.id,
  format('Join us: %s', e.title),
  format('Save your spot for %s. Meet the community, share ideas, and take part in an engaging program.', e.title),
  format('Be part of %s. Register today!', e.title),
  'Create a welcoming promotional message for this demo event.'
from public.events as e
where e.user_id = '00000000-0000-4000-8000-000000000100'::uuid
  and e.id between '00000000-0000-4000-8000-000000000001'::uuid
               and '00000000-0000-4000-8000-000000000020'::uuid
on conflict (event_id) do update set
  subject = excluded.subject,
  body = excluded.body,
  caption = excluded.caption,
  request_message = excluded.request_message;

with event_stats as (
  select
    e.id,
    e.title,
    e.capacity,
    count(*) filter (where a.status = 'registered') as registered,
    count(*) filter (where a.status = 'registered' and a.checked_in_at is not null) as checked_in,
    count(*) filter (where a.status = 'registered' and a.first_time_attendee is true) as first_time_attendees,
    count(*) filter (where a.status = 'registered' and a.first_time_attendee is not null) as first_time_status_known
  from public.events as e
  left join public.attendees as a on a.event_id = e.id
  where e.user_id = '00000000-0000-4000-8000-000000000100'::uuid
    and e.id between '00000000-0000-4000-8000-000000000001'::uuid
                 and '00000000-0000-4000-8000-000000000020'::uuid
    and (e.event_date + e.end_time) < localtimestamp
  group by e.id
), summary_data as (
  select
    stats.*,
    stats.registered - stats.checked_in as no_shows,
    case when stats.registered > 0
      then round(100.0 * stats.checked_in / stats.registered)::integer
      else 0
    end as attendance_rate_percent,
    case when stats.registered > 0
      then round(100.0 * (stats.registered - stats.checked_in) / stats.registered)::integer
      else 0
    end as no_show_rate_percent,
    case when stats.capacity > 0
      then round(100.0 * stats.registered / stats.capacity)::integer
      else null
    end as capacity_fill_rate_percent,
    age_segment.label as top_age_range,
    coalesce(age_segment.attendee_count, 0) as top_age_range_count,
    industry_segment.label as top_industry,
    coalesce(industry_segment.attendee_count, 0) as top_industry_count,
    referral_segment.label as top_referral_source,
    coalesce(referral_segment.attendee_count, 0) as top_referral_source_count
  from event_stats as stats
  left join lateral (
    select replace(a.age_range::text, '_', '-') as label, count(*) as attendee_count
    from public.attendees as a
    where a.event_id = stats.id and a.status = 'registered' and a.age_range is not null
    group by a.age_range
    order by count(*) desc, a.age_range
    limit 1
  ) as age_segment on true
  left join lateral (
    select replace(a.industry::text, '_', ' ') as label, count(*) as attendee_count
    from public.attendees as a
    where a.event_id = stats.id and a.status = 'registered' and a.industry is not null
    group by a.industry
    order by count(*) desc, a.industry
    limit 1
  ) as industry_segment on true
  left join lateral (
    select replace(a.referral_source::text, '_', ' ') as label, count(*) as attendee_count
    from public.attendees as a
    where a.event_id = stats.id and a.status = 'registered' and a.referral_source is not null
    group by a.referral_source
    order by count(*) desc, a.referral_source
    limit 1
  ) as referral_segment on true
)
insert into public.event_summaries (event_id, summary, metrics_snapshot)
select
  stats.id,
  format(
    'Turnout<br/>%s: %s of %s registered attendees checked in (%s percent); %s attendees did not check in (%s percent). Capacity usage was %s.<br/>Audience<br/>The most represented age range was %s (%s attendees), the leading industry was %s (%s attendees), and the leading referral source was %s (%s attendees). %s.<br/>Planning<br/>%s',
    stats.title,
    stats.checked_in,
    stats.registered,
    stats.attendance_rate_percent,
    stats.no_shows,
    stats.no_show_rate_percent,
    case when stats.capacity is not null
      then format('%s percent (%s of %s places)', stats.capacity_fill_rate_percent, stats.registered, stats.capacity)
      else 'not recorded'
    end,
    coalesce(stats.top_age_range, 'not reported'),
    stats.top_age_range_count,
    coalesce(stats.top_industry, 'not reported'),
    stats.top_industry_count,
    coalesce(stats.top_referral_source, 'not reported'),
    stats.top_referral_source_count,
    case when stats.first_time_status_known > 0
      then format('%s of %s attendees with known status were first-time attendees', stats.first_time_attendees, stats.first_time_status_known)
      else 'first-time attendee status was unavailable'
    end,
    case
      when stats.registered = 0 then 'There were no registered attendees to evaluate; improve registration tracking before drawing conclusions.'
      when stats.capacity_fill_rate_percent is not null and stats.capacity_fill_rate_percent < 60
        then format('Capacity usage was %s percent; compare venue costs and registration targets when planning the next event.', stats.capacity_fill_rate_percent)
      when stats.attendance_rate_percent < 70
        then format('Attendance was %s percent; compare reminder and follow-up practices against future events.', stats.attendance_rate_percent)
      when stats.capacity_fill_rate_percent is not null and stats.capacity_fill_rate_percent >= 90
        then 'Capacity usage was high; assess whether the venue size met demand before setting the next capacity.'
      else 'Compare these turnout and audience figures with future events to see which patterns persist.'
    end
  ),
  jsonb_build_object(
    'registered', stats.registered,
    'checkedIn', stats.checked_in,
    'noShows', stats.no_shows,
    'attendanceRatePercent', stats.attendance_rate_percent,
    'noShowRatePercent', stats.no_show_rate_percent,
    'capacity', stats.capacity,
    'capacityFillRatePercent', stats.capacity_fill_rate_percent
  )
from summary_data as stats
on conflict (event_id) do update set
  summary = excluded.summary,
  metrics_snapshot = excluded.metrics_snapshot;

commit;