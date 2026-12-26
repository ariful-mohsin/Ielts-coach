-- The day the current plan began. It moves when the learner starts a new plan, while roadmap_started_on keeps the first one for the calendar.
ALTER TABLE profiles ADD COLUMN plan_started_on DATE;
