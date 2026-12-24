-- Retour arrière de 20261224210000_contester.sql. Les textes des contestations sont perdus : les
-- demandes rouvertes restent dans la file.
drop function public.resume_relecture();
drop function public.contestations();
drop function public.mes_recours();
drop function public.contester(text, uuid, text);
alter table public.reports drop column appeal, drop column appealed_at;
alter table public.proposals drop column appeal, drop column appealed_at;
