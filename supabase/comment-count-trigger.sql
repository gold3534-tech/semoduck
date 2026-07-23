drop function if exists public.increment_post_comment_count(uuid);

create or replace function public.sync_post_comment_count()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  if tg_op = 'INSERT' and not new.is_deleted then
    update public.posts set comment_count = comment_count + 1, updated_at = now() where id = new.post_id;
  elsif tg_op = 'DELETE' and not old.is_deleted then
    update public.posts set comment_count = greatest(0, comment_count - 1), updated_at = now() where id = old.post_id;
  elsif tg_op = 'UPDATE' and not old.is_deleted and new.is_deleted then
    update public.posts
    set comment_count = greatest(0, comment_count - 1), updated_at = now()
    where id = new.post_id;
  elsif tg_op = 'UPDATE' and old.is_deleted and not new.is_deleted then
    raise exception 'Comment restoration is not supported';
  end if;
  return null;
end;
$$;

drop trigger if exists sync_post_comment_count_after_change on public.comments;
create trigger sync_post_comment_count_after_change
  after insert or delete or update of is_deleted on public.comments
  for each row execute function public.sync_post_comment_count();

create index if not exists idx_comments_post_created_at on public.comments(post_id, created_at) where not is_deleted;

update public.posts as post
set comment_count = (
  select count(*)::integer
  from public.comments as comment
  where comment.post_id = post.id and not comment.is_deleted
);
