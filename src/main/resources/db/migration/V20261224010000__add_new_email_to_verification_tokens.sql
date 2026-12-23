-- Users change their own email address with a link sent to the NEW address. Until they open it, the wished address is
-- kept here and the account keeps the old one. Empty for the ordinary links that confirm the address an account has.
ALTER TABLE email_verification_tokens ADD COLUMN new_email VARCHAR(254);
