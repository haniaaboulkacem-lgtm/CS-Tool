-- Rename the update policy to reflect that all editable fields are allowed
alter policy "authenticated update notes" on accounts rename to "authenticated update";
