CREATE TABLE patron (
    patron_id        INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    first_name       VARCHAR(80)  NOT NULL,
    last_name        VARCHAR(80)  NOT NULL,
    email            VARCHAR(254) NOT NULL UNIQUE,
    password_hash    VARCHAR(255) NOT NULL,
    account_status   VARCHAR(12)  NOT NULL DEFAULT 'active'
                     CHECK (account_status IN ('active', 'suspended', 'closed')),
    membership_date  DATE         NOT NULL,
    phone            VARCHAR(25)
);

CREATE TABLE librarian (
    admin_id       INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    first_name     VARCHAR(80)  NOT NULL,
    last_name      VARCHAR(80)  NOT NULL,
    email          VARCHAR(254) NOT NULL UNIQUE,
    password_hash  VARCHAR(255) NOT NULL,
    role           VARCHAR(15)  NOT NULL DEFAULT 'librarian'
                   CHECK (role IN ('librarian', 'administrator')),
    hire_date      DATE         NOT NULL
);

CREATE TABLE media_item (
    media_id          INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    title             VARCHAR(255) NOT NULL,
    author            VARCHAR(160),
    publisher         VARCHAR(160),
    publication_date  DATE,
    media_type        VARCHAR(8)   NOT NULL
                      CHECK (media_type IN ('book', 'magazine', 'movie')),
    status            VARCHAR(12)  NOT NULL DEFAULT 'circulating'
                      CHECK (status IN ('circulating', 'repair', 'lost', 'withdrawn')),
    date_added        DATE         NOT NULL
);

CREATE TABLE book (
    isbn      CHAR(13) PRIMARY KEY,
    media_id  INT NOT NULL UNIQUE REFERENCES media_item (media_id)
);

CREATE TABLE magazine (
    media_id      INT PRIMARY KEY REFERENCES media_item (media_id),
    issue_number  INT NOT NULL CHECK (issue_number >= 1),
    volume        INT NOT NULL CHECK (volume >= 1),
    frequency     VARCHAR(16) NOT NULL
                  CHECK (frequency IN ('daily', 'weekly', 'biweekly', 'monthly', 'bimonthly',
                                       'quarterly', 'semiannual', 'annual', 'irregular'))
);

CREATE TABLE movie (
    media_id  INT PRIMARY KEY REFERENCES media_item (media_id)
);

CREATE TABLE checkout (
    checkout_id    INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    patron_id      INT       NOT NULL REFERENCES patron (patron_id),
    media_id       INT       NOT NULL REFERENCES media_item (media_id),
    checkout_date  TIMESTAMP NOT NULL,
    due_date       TIMESTAMP NOT NULL,
    return_date    TIMESTAMP,
    CHECK (due_date > checkout_date),
    CHECK (return_date IS NULL OR return_date >= checkout_date)
);

CREATE TABLE reservation (
    reservation_id    INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    patron_id         INT         NOT NULL REFERENCES patron (patron_id),
    media_id          INT         NOT NULL REFERENCES media_item (media_id),
    reservation_date  TIMESTAMP   NOT NULL,
    status            VARCHAR(12) NOT NULL DEFAULT 'pending'
                      CHECK (status IN ('pending', 'fulfilled', 'cancelled', 'expired'))
);

CREATE TABLE manages (
    admin_id  INT NOT NULL REFERENCES librarian (admin_id),
    media_id  INT NOT NULL REFERENCES media_item (media_id),
    PRIMARY KEY (admin_id, media_id)
);

CREATE UNIQUE INDEX one_active_checkout_per_item
    ON checkout (media_id) WHERE return_date IS NULL;
