create policy "Users can update their own plans"
on "public"."backlink_plans"
as permissive
for update
to public
using ((auth.uid() = user_id))
with check ((auth.uid() = user_id));
