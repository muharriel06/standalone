-- Patch 6: pengirim boleh menghapus pesannya sendiri.
--
-- Tanpa ini, pesan tidak bisa dihapus siapa pun (403), bahkan oleh pengirimnya.
-- Berguna untuk membatalkan pesan salah kirim dan untuk membersihkan data uji.
--
-- Aman dijalankan berulang kali.

grant delete on public.messages to authenticated;

drop policy if exists messages_delete_own on public.messages;
create policy messages_delete_own on public.messages
  for delete using (auth.uid() = sender_id);
