ALTER TABLE full_mocks DROP CONSTRAINT full_mocks_kind_check;
ALTER TABLE full_mocks ADD CONSTRAINT full_mocks_kind_check CHECK(kind IN ('full','skill','diagnostic','part','custom'));
